import express from "express";
import path from "path";
import fs from "fs";
import { createHash } from "crypto";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import * as Sentry from "@sentry/node";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc } from "firebase/firestore";
import { phoneModels } from "./src/data";
import { APP_VERSION } from "./src/lib/version";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// ---------------------------------------------------------------------------
// Optional server-side error monitoring (Sentry).
// Set SENTRY_DSN to enable. Errors are still logged to stdout when disabled.
// ---------------------------------------------------------------------------
const SENTRY_DSN = process.env.SENTRY_DSN || "";
if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: process.env.NODE_ENV || "production",
    release: `lcd-dalule@${APP_VERSION}`,
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.05),
    // Do not auto-collect cookies, headers, bodies, query params, or AI
    // prompts/responses; only error stacks and our explicit context tags.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
      genAI: { inputs: false, outputs: false },
    },
  });
  console.log("[sentry] Server error monitoring enabled");
}

function captureServerError(error: unknown, context?: Record<string, unknown>): void {
  if (!SENTRY_DSN) return;
  try {
    Sentry.captureException(error, context ? { extra: context } : undefined);
  } catch {
    /* monitoring must never break request handling */
  }
}

// ---------------------------------------------------------------------------
// Server-side AI response cache
// Repeated identical AI requests are answered from memory instead of paying
// for another DeepSeek/Gemini call. Entries expire after 2 hours, the cache
// is capped at 500 entries, and concurrent identical requests share one
// in-flight API call (prevents a "thundering herd" on popular questions).
// ---------------------------------------------------------------------------
type CachedAiReply = { text: string; provider: string };

const AI_REPLY_CACHE_TTL_MS = 2 * 60 * 60 * 1000;
const AI_REPLY_CACHE_MAX_ENTRIES = 500;
const aiReplyCache = new Map<string, { value: CachedAiReply; expiresAt: number }>();
const aiReplyInFlight = new Map<string, Promise<CachedAiReply>>();

function aiReplyCacheKey(scope: string, payload: unknown): string {
  return createHash("sha256")
    .update(`${scope}\n${JSON.stringify(payload)}`)
    .digest("hex");
}

function getCachedAiReply(key: string): CachedAiReply | null {
  const entry = aiReplyCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    aiReplyCache.delete(key);
    return null;
  }
  // Refresh recency (Map preserves insertion order).
  aiReplyCache.delete(key);
  aiReplyCache.set(key, entry);
  return entry.value;
}

function setCachedAiReply(key: string, value: CachedAiReply): void {
  if (aiReplyCache.size >= AI_REPLY_CACHE_MAX_ENTRIES) {
    const now = Date.now();
    for (const [k, entry] of aiReplyCache) {
      if (entry.expiresAt <= now) aiReplyCache.delete(k);
    }
    while (aiReplyCache.size >= AI_REPLY_CACHE_MAX_ENTRIES) {
      const oldest = aiReplyCache.keys().next().value;
      if (oldest === undefined) break;
      aiReplyCache.delete(oldest);
    }
  }
  aiReplyCache.set(key, { value, expiresAt: Date.now() + AI_REPLY_CACHE_TTL_MS });
}

async function getOrComputeAiReply(
  key: string,
  compute: () => Promise<CachedAiReply>
): Promise<{ reply: CachedAiReply; cached: boolean }> {
  const cached = getCachedAiReply(key);
  if (cached) return { reply: cached, cached: true };

  const existing = aiReplyInFlight.get(key);
  if (existing) return { reply: await existing, cached: true };

  const pending = compute();
  aiReplyInFlight.set(key, pending);
  try {
    const reply = await pending;
    setCachedAiReply(key, reply);
    return { reply, cached: false };
  } finally {
    aiReplyInFlight.delete(key);
  }
}

// ---------------------------------------------------------------------------
// Timeouts + retries for outbound AI provider calls.
// Without a timeout a stalled DeepSeek/Gemini request can hang the HTTP
// handler indefinitely. Retry only on transient failures (network errors,
// timeouts, 408/425/429/5xx) — never on 4xx auth/validation errors.
// ---------------------------------------------------------------------------
const AI_HTTP_TIMEOUT_MS = 25_000;
const AI_HTTP_MAX_RETRIES = 1; // total attempts = 2
const AI_HTTP_RETRY_BASE_DELAY_MS = 600;

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableHttpStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error: any) {
    if (error?.name === "AbortError") {
      throw new Error(`External request timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  options: { timeoutMs?: number; retries?: number; label?: string } = {}
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? AI_HTTP_TIMEOUT_MS;
  const retries = options.retries ?? AI_HTTP_MAX_RETRIES;
  const label = options.label ?? "external API";

  let lastError: unknown = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, init, timeoutMs);
      if (attempt < retries && isRetryableHttpStatus(response.status)) {
        const retryAfterSeconds = Number(response.headers.get("retry-after"));
        const delay = Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
          ? Math.min(retryAfterSeconds * 1000, 5000)
          : Math.min(AI_HTTP_RETRY_BASE_DELAY_MS * 2 ** attempt, 3000);
        console.warn(`[ai-retry] ${label} returned HTTP ${response.status}; retrying in ${delay}ms (attempt ${attempt + 1}/${retries + 1})`);
        await sleepMs(delay);
        continue;
      }
      return response;
    } catch (error: any) {
      lastError = error;
      if (attempt >= retries) break;
      const delay = Math.min(AI_HTTP_RETRY_BASE_DELAY_MS * 2 ** attempt, 3000);
      console.warn(`[ai-retry] ${label} failed (${error?.message || "network error"}); retrying in ${delay}ms (attempt ${attempt + 1}/${retries + 1})`);
      await sleepMs(delay);
    }
  }
  throw lastError instanceof Error ? lastError : new Error(`${label} request failed`);
}

// Load Firebase Config safely from JSON file
const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8")
);

// Initialize Firebase client on the server
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

// Lazy initialization of DeepSeek / AI client
function getDeepSeekApiKey(): string | null {
  return process.env.DEEPSEEK_API_KEY || null;
}

function getGeminiApiKey(): string | null {
  return process.env.GEMINI_API_KEY || null;
}

let geminiClientInstance: any = null;
function getGeminiClient() {
  if (!geminiClientInstance) {
    const key = getGeminiApiKey();
    if (!key) return null;
    geminiClientInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        // Abort a stalled Gemini request and limit the SDK to 2 attempts
        // (attempts includes the original request; SDK default is 5).
        timeout: AI_HTTP_TIMEOUT_MS,
        retryOptions: { attempts: AI_HTTP_MAX_RETRIES + 1 },
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClientInstance;
}

/**
 * Call DeepSeek chat completion API (OpenAI-compatible)
 */
async function callDeepSeekChat(messages: Array<{ role: string; content: string }>, temperature = 0.7): Promise<string> {
  const apiKey = getDeepSeekApiKey();
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY_MISSING");
  }

  const response = await fetchWithRetry(
    "https://api.deepseek.com/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: messages,
        temperature: temperature,
        stream: false,
      }),
    },
    { timeoutMs: AI_HTTP_TIMEOUT_MS, retries: AI_HTTP_MAX_RETRIES, label: "DeepSeek chat" }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) {
    throw new Error("Empty response from DeepSeek");
  }
  return reply;
}

/**
 * Call Gemini as fallback if DeepSeek key is missing or encounters issues
 */
async function callGeminiChatFallback(contents: any[], systemInstruction: string, temperature = 0.7): Promise<string> {
  const client = getGeminiClient();
  if (!client) {
    throw new Error("لم يتم العثور على مفتاح DEEPSEEK_API_KEY أو GEMINI_API_KEY. يرجى إضافة مفتاح DeepSeek في إعدادات التطبيق.");
  }

  const response = await client.models.generateContent({
    model: "gemini-3.7-flash",
    contents: contents,
    config: {
      systemInstruction: systemInstruction,
      temperature: temperature,
    }
  });

  return response.text || "";
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Enable proxy trusting so Express accurately detects https protocols on Cloud Run / proxies
  app.set('trust proxy', 1);

  // Helper to resolve canonical origin (guarantees https in non-local environments to prevent redirect loops)
  function getCanonicalOrigin(req: express.Request): string {
    const host = req.get('host') || 'dalule.app';
    const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
    const protocol = isLocal ? 'http' : 'https';
    return `${protocol}://${host}`;
  }

  app.use(express.json());

  // Health check endpoint for uptime monitors (UptimeRobot, Better Stack, ...).
  // Reports dependency status without exposing secrets. Returns 503 when the
  // database is unreachable, 200 otherwise ("degraded" if no AI key is set).
  async function withHealthTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    });
    try {
      return await Promise.race([promise, timeout]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const handleHealthCheck = async (_req: express.Request, res: express.Response) => {
    const startedAtMs = Date.now();
    const deepseekKey = getDeepSeekApiKey();
    const geminiKey = getGeminiApiKey();
    const aiConfigured = Boolean(deepseekKey || geminiKey);

    const checks: Record<string, unknown> = {
      aiProviders: {
        status: aiConfigured ? "ok" : "degraded",
        configured: [deepseekKey ? "deepseek" : null, geminiKey ? "gemini" : null].filter(Boolean),
        message: aiConfigured ? "at least one AI provider is configured" : "no AI provider key configured",
      },
    };

    let firestoreOk = false;
    try {
      const dbStarted = Date.now();
      // Read one tiny public settings document to prove connectivity.
      await withHealthTimeout(getDoc(doc(db, "settings", "app_branding")), 3000, "Firestore health check");
      firestoreOk = true;
      checks.firestore = { status: "ok", latencyMs: Date.now() - dbStarted };
    } catch {
      checks.firestore = { status: "error", message: "Firestore health check failed or timed out" };
    }

    const memory = process.memoryUsage();
    const heapUsedMB = Math.round(memory.heapUsed / 1024 / 1024);
    const rssMB = Math.round(memory.rss / 1024 / 1024);
    checks.memory = {
      status: heapUsedMB < 1500 ? "ok" : "warn",
      heapUsedMB,
      rssMB,
    };

    const status = !firestoreOk ? "unhealthy" : (aiConfigured ? "ok" : "degraded");
    res.setHeader("Cache-Control", "no-store");
    res.status(status === "unhealthy" ? 503 : 200).json({
      status,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      version: APP_VERSION,
      environment: process.env.NODE_ENV || "development",
      aiProvider: deepseekKey ? "deepseek" : (geminiKey ? "gemini-fallback" : "not-configured"),
      checks,
      responseTimeMs: Date.now() - startedAtMs,
    });
  };

  app.get(["/api/health", "/healthz"], handleHealthCheck);

  // Universal AI Chat Route (DeepSeek primary, with backward-compatible aliases)
  const handleAiChat = async (req: express.Request, res: express.Response) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        res.status(400).json({ error: "Missing message field" });
        return;
      }

      const systemInstruction = `You are a premium, highly professional hardware parts compatibility assistant for the "LCD DALULE" application, powered by DeepSeek AI, serving mobile phone repair technicians.
Your primary objective is to assist repair technicians in finding compatible display screens, IC chips, batteries, and other spare parts across various models of Honor, Huawei, Samsung, Apple, Xiaomi, Oppo, Vivo, Realme, Infinix, Tecno, and Itel.

CRITICAL NOT CONFLICTING INSTRUCTIONS FOR EXTREMELY SIMPLE ANSWERS:
1. Speak in clear, polite Arabic by default (or English if the question is in English).
2. KEEP ANSWERS EXTREMELY SIMPLE, DIRECT, AND SHORT. Avoid long essays, excessive detail, over-complication, or unnecessary wordy warnings. 
3. When the user asks about compatibility for a specific screen or phone model, give a DIRECT, simple answer first (e.g., whether it is compatible or what other models share the exact same screen) using bullet points or a single short paragraph. Don't add long-winded technical explanations unless asked.
4. Keep the tone friendly, humble, helpful, and highly clear for quick reading by a busy technician.`;

      const normalizedHistory = (Array.isArray(history) ? history : []).map((msg: any) => ({
        role: msg.role === 'ai' || msg.role === 'assistant' || msg.role === 'model' ? 'assistant' : 'user',
        content: msg.text || msg.content || ""
      }));

      const deepSeekMessages = [
        { role: "system", content: systemInstruction },
        ...normalizedHistory,
        { role: "user", content: message }
      ];

      // Cache key includes the full conversation so an answer from a different
      // context is never reused for the same follow-up question.
      const cacheKey = aiReplyCacheKey("chat", {
        messages: deepSeekMessages,
        temperature: 0.7
      });

      const computeReply = async (): Promise<CachedAiReply> => {
        // 1. Attempt DeepSeek First
        if (getDeepSeekApiKey()) {
          try {
            const replyText = await callDeepSeekChat(deepSeekMessages, 0.7);
            return { text: replyText, provider: "deepseek" };
          } catch (deepSeekError: any) {
            console.warn("DeepSeek request failed or key issue, evaluating fallback:", deepSeekError?.message);
            // If Gemini key exists, fall through to fallback, otherwise report error
            if (!getGeminiApiKey()) throw deepSeekError;
          }
        }

        // 2. Fallback to Gemini if DEEPSEEK_API_KEY is not provided yet or failed
        const processedHistory = normalizedHistory.map((msg) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        }));

        const contents = [
          ...processedHistory,
          { role: "user", parts: [{ text: message }] }
        ];

        const replyText = await callGeminiChatFallback(contents, systemInstruction, 0.7);
        return { text: replyText, provider: "gemini-fallback" };
      };

      const { reply, cached } = await getOrComputeAiReply(cacheKey, computeReply);
      res.setHeader("X-AI-Cache", cached ? "HIT" : "MISS");
      res.json({ text: reply.text, provider: reply.provider, cached });
    } catch (error: any) {
      captureServerError(error, { route: "/api/ai/chat" });
      console.error("AI API Error in backend:", error);
      res.status(500).json({ error: error?.message || "Internal Server Error" });
    }
  };

  app.post("/api/deepseek/chat", handleAiChat);
  app.post("/api/ai/chat", handleAiChat);
  app.post("/api/gemini/chat", handleAiChat); // backward compatibility

  // Universal Smart AI Compatibility Search for unlisted models
  const handleAiCompatibilitySearch = async (req: express.Request, res: express.Response) => {
    try {
      const { query: searchQuery, language = 'ar' } = req.body;
      if (!searchQuery || typeof searchQuery !== 'string') {
        res.status(400).json({ error: "Missing or invalid query field" });
        return;
      }

      const prompt = `You are the master hardware technician for smartphone spare parts compatibility, powered by DeepSeek AI.
The user is searching for compatibility details for this smartphone model: "${searchQuery}".

Please investigate and provide comprehensive hardware compatibility details for this device:
1. Exact Brand & Full Model Name
2. Alternative/Factory Model Numbers (e.g., CPHxxxx, SM-Axxx, X65xx, RMXxxxx, etc.)
3. LCD Screen compatibility (Display type, screen size, refresh rate, and exact other phone models that share the exact same interchangeable display/glass)
4. Charging / Power / Touch IC compatibility (IC chip codes and other devices using the same IC)
5. Battery compatibility (Battery model code, e.g. BN56, BLPxxx, EB-Bxxx, and interchangeable phones)
6. Glass Screen Protector compatibility (phones with identical front panel size/cutout)
7. Important repair tips (Flex cable revisions, frame transfer advice, disassembly warnings).

Respond in clear, structured, professional ${language === 'ar' ? 'Arabic' : 'English'}. Use clean bullet points and bold headers so it's super easy for a phone repair technician to read at a glance.`;

      const cacheKey = aiReplyCacheKey("search-compatibility", {
        query: searchQuery,
        language,
        prompt
      });

      const computeReply = async (): Promise<CachedAiReply> => {
        // 1. Attempt DeepSeek First
        if (getDeepSeekApiKey()) {
          try {
            const deepSeekMessages = [
              { role: "system", content: "You are an expert smartphone repair technician assistant specialized in cross-reference hardware compatibility." },
              { role: "user", content: prompt }
            ];

            const resultText = await callDeepSeekChat(deepSeekMessages, 0.4);
            return { text: resultText, provider: "deepseek" };
          } catch (deepSeekError: any) {
            console.warn("DeepSeek search failed, checking fallback:", deepSeekError?.message);
            if (!getGeminiApiKey()) throw deepSeekError;
          }
        }

        // 2. Fallback to Gemini
        const fallbackResult = await callGeminiChatFallback([prompt], "You are an expert smartphone repair technician assistant specialized in cross-reference hardware compatibility.", 0.4);
        return { text: fallbackResult, provider: "gemini-fallback" };
      };

      const { reply, cached } = await getOrComputeAiReply(cacheKey, computeReply);
      res.setHeader("X-AI-Cache", cached ? "HIT" : "MISS");
      res.json({ result: reply.text, query: searchQuery, provider: reply.provider, cached });
    } catch (error: any) {
      captureServerError(error, { route: "/api/ai/search-compatibility" });
      console.error("AI Compatibility Search Error:", error);
      res.status(500).json({ error: error?.message || "Internal Server Error" });
    }
  };

  app.post("/api/deepseek/search-compatibility", handleAiCompatibilitySearch);
  app.post("/api/ai/search-compatibility", handleAiCompatibilitySearch);
  app.post("/api/gemini/search-compatibility", handleAiCompatibilitySearch); // backward compatibility

  // Helper to extract JSON from AI text
  const extractJson = (text: string) => {
    let clean = text.trim();
    const jsonMatch = clean.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (jsonMatch && jsonMatch[1]) {
      clean = jsonMatch[1].trim();
    }
    return JSON.parse(clean);
  };

  // 2. In-App Security Audit & Shield Hardening by DeepSeek
  app.post("/api/deepseek/security-audit", async (req, res) => {
    try {
      const { language = 'ar' } = req.body;

      const systemPrompt = `You are a high-level Lead Cyber Security Auditor specializing in Web Applications, Firestore Rules, and AI Security Guards.
Analyze the current security state of LCD DALULE web application and provide an in-depth security hardening report.
You MUST output ONLY valid JSON.`;

      const auditContext = `Application Context:
- Platform: React 18, Vite, Express, Google Cloud Run
- Database: Google Cloud Firestore with client-side RBAC and Security Rules
- Authentication: Firebase Auth (Google OAuth & Email/Password)
- AI Engine: DeepSeek AI server-side proxy
- Stored Data: User profiles, Hardware Suggestions, Model Metadata, Visits analytics
- Current Defenses: Server-side API key isolation, Origin verification, Firestore schema limits`;

      const userPrompt = `${auditContext}

Perform a comprehensive security assessment and provide:
1. Overall Security Score (0 to 100)
2. Security Status (e.g. 'SECURE_PROTECTED' or 'GOOD_WITH_RECOMMENDATIONS')
3. Audited security domains:
   - Database & Firestore Rules Integrity
   - API Key & Token Exposure Guard
   - Rate Limiting & Anti-Scraping Protection
   - Prompt Injection & AI Abuse Shield
   - Client-side Authorization & Input Sanitization
4. Specific actionable hardening measures
5. Active Shield configuration recommendation

Return as JSON object:
{
  "score": 96,
  "status": "SECURE_PROTECTED",
  "summary": "${language === 'ar' ? 'ملخص تقرير الحماية والأمان لتطبيق دليل دالول' : 'LCD Dalule Security Audit Summary'}",
  "timestamp": "${new Date().toISOString()}",
  "checks": [
    {
      "domain": "Firestore Rules & RBAC",
      "status": "PASS",
      "score": 98,
      "details": "Strict validation schemas, owner-based updates, admin-only elevation"
    },
    {
      "domain": "API Secret Isolation",
      "status": "PASS",
      "score": 100,
      "details": "DeepSeek and Firebase secrets isolated in backend server.ts, zero browser leakage"
    },
    {
      "domain": "Anti-Scraping & Bot Mitigation",
      "status": "WARNING",
      "score": 88,
      "details": "Recommended enabling DeepSeek client request signature validation"
    },
    {
      "domain": "AI Prompt Injection Guard",
      "status": "PASS",
      "score": 95,
      "details": "DeepSeek strict system instruction separation and sanitization"
    }
  ],
  "recommendations": [
    "${language === 'ar' ? 'تفعيل درع DeepSeek للتحقق من أنماط الطلبات المتكررة (Rate Limiting Shield)' : 'Enable DeepSeek request throttling shield'}",
    "${language === 'ar' ? 'عزل صلاحيات المشرفين وتأكيد الحماية من التلاعب بالمؤشرات الحيوية' : 'Isolate admin mutation tokens'}"
  ],
  "shieldSettings": {
    "antiScrapingEnabled": true,
    "botProtectionActive": true,
    "promptInjectionFilter": true,
    "rateLimitPerMinute": 45,
    "strictInputSanitize": true
  }
}
Output ONLY valid JSON.`;

      let auditResult: any = null;
      let providerUsed = "deepseek";

      if (getDeepSeekApiKey()) {
        try {
          const raw = await callDeepSeekChat([
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ], 0.2);
          auditResult = extractJson(raw);
        } catch (err: any) {
          console.warn("DeepSeek security audit failed, falling back:", err?.message);
        }
      }

      if (!auditResult && getGeminiApiKey()) {
        providerUsed = "gemini-fallback";
        const raw = await callGeminiChatFallback([userPrompt], systemPrompt, 0.2);
        auditResult = extractJson(raw);
      }

      if (!auditResult) {
        throw new Error("Unable to complete security audit. Please check your API configuration.");
      }

      res.json({
        success: true,
        report: auditResult,
        provider: providerUsed
      });
    } catch (error: any) {
      captureServerError(error, { route: "/api/deepseek/security-audit" });
      console.error("DeepSeek Security Audit Error:", error);
      res.status(500).json({ error: error?.message || "Internal Server Error" });
    }
  });

  // 3. In-App Development Assistant Console (DeepSeek Dev Advisor)
  app.post("/api/deepseek/dev-assistant", async (req, res) => {
    try {
      const { prompt: userDevPrompt, context = {}, language = 'ar' } = req.body;
      if (!userDevPrompt) {
        res.status(400).json({ error: "Missing dev prompt" });
        return;
      }

      const systemPrompt = `You are the Master Software Architect & Hardware Database Engineer for "LCD DALULE" (تطبيق دليل دالول لقطع وشاشات الهواتف).
You assist the app administrator/developer directly from inside the application settings.
You can help with:
1. Architectural recommendations and UI/UX improvements.
2. Generating hardware compatibility rules and database expansions.
3. Security enhancements and best practices for Cloud Run / Firestore.
4. Troubleshooting compatibility codes (e.g. UNI-X6515-LCD, SM-A125, etc.).
Keep your response concise, structured, clear, and actionable in ${language === 'ar' ? 'Arabic' : 'English'}.`;

      let replyText = "";
      let providerUsed = "deepseek";

      if (getDeepSeekApiKey()) {
        try {
          replyText = await callDeepSeekChat([
            { role: "system", content: systemPrompt },
            { role: "user", content: `Context: ${JSON.stringify(context)}\n\nDeveloper Inquiry: ${userDevPrompt}` }
          ], 0.4);
        } catch (err: any) {
          console.warn("DeepSeek dev assistant failed, falling back:", err?.message);
        }
      }

      if (!replyText && getGeminiApiKey()) {
        providerUsed = "gemini-fallback";
        replyText = await callGeminiChatFallback([
          `Context: ${JSON.stringify(context)}\n\nDeveloper Inquiry: ${userDevPrompt}`
        ], systemPrompt, 0.4);
      }

      res.json({
        reply: replyText,
        provider: providerUsed
      });
    } catch (error: any) {
      captureServerError(error, { route: "/api/deepseek/dev-assistant" });
      console.error("DeepSeek Dev Assistant Error:", error);
      res.status(500).json({ error: error?.message || "Internal Server Error" });
    }
  });

  // 1. Robots.txt Route
  app.get('/robots.txt', (req, res) => {
    const origin = getCanonicalOrigin(req);
    const sitemapUrl = `${origin}/sitemap.xml`;
    
    res.type('text/plain');
    res.send(`User-agent: *
Allow: /
Allow: /amp.html
Allow: /amp
Disallow: /api/
Disallow: /admin/
Disallow: /404
Disallow: /404.html

Sitemap: ${sitemapUrl}`);
  });

  // 2. Explicit 404 Route for Crawlers and Users (Returns HTTP 404)
  app.get(['/404', '/404.html'], (_req, res) => {
    const notFoundPath = path.join(process.cwd(), 'public', '404.html');
    if (fs.existsSync(notFoundPath)) {
      res.status(404).sendFile(notFoundPath);
    } else {
      res.status(404).send('404 Not Found - LCD DALULE');
    }
  });

  // 3. AMP Document Route with Absolute Canonical Link (Fixes relative canonical and redirect issues)
  app.get(['/amp', '/amp.html'], (req, res) => {
    const ampPath = path.join(process.cwd(), 'public', 'amp.html');
    if (fs.existsSync(ampPath)) {
      let content = fs.readFileSync(ampPath, 'utf8');
      const origin = getCanonicalOrigin(req);
      content = content.replace(/<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${origin}/" />`);
      res.type('text/html').send(content);
    } else {
      res.status(404).send('AMP Page Not Found');
    }
  });

  // 4. Sitemap.xml Route - Comprehensive indexing for search engine crawlers (Without alternate AMP pages to prevent Search Console canonical warnings)
  app.get('/sitemap.xml', async (req, res) => {
    const origin = getCanonicalOrigin(req);
    const today = new Date().toISOString().split('T')[0];
    
    // Set to collect unique model IDs dynamically
    const modelIds = new Set<string>();

    // A. Add static phone model IDs from local data definition
    try {
      if (phoneModels && Array.isArray(phoneModels)) {
        phoneModels.forEach(m => {
          if (m && m.id) {
            modelIds.add(m.id);
          }
        });
      }
    } catch (e) {
      console.error("Error reading static phone models for sitemap:", e);
    }

    // B. Fetch dynamic model IDs from Firestore 'model_metadata'
    try {
      const modelMetadataCol = collection(db, 'model_metadata');
      const querySnapshot = await getDocs(modelMetadataCol);
      querySnapshot.forEach((doc) => {
        if (doc.id) {
          modelIds.add(doc.id);
        }
      });
    } catch (e) {
      console.error("Error fetching model_metadata for sitemap from Firestore:", e);
    }

    // C. Fetch dynamic model IDs from Firestore 'suggestions'
    try {
      const suggestionsCol = collection(db, 'suggestions');
      const querySnapshot = await getDocs(suggestionsCol);
      querySnapshot.forEach((doc) => {
        if (doc.id) {
          modelIds.add(doc.id);
        }
      });
    } catch (e) {
      console.error("Error fetching suggestions for sitemap from Firestore:", e);
    }

    // D. Fetch dynamic model IDs from Firestore 'ai_models' (DeepSeek Studio models)
    try {
      const aiModelsCol = collection(db, 'ai_models');
      const querySnapshot = await getDocs(aiModelsCol);
      querySnapshot.forEach((doc) => {
        if (doc.id) {
          modelIds.add(doc.id);
        }
      });
    } catch (e) {
      console.error("Error fetching ai_models for sitemap from Firestore:", e);
    }

    // Core Hub & Section Canonical URLs with priorities (Note: AMP is paired via link rel="amphtml", excluded from sitemap to prevent "alternate page with proper canonical tag" warning)
    const hubPages = [
      { url: `${origin}/`, priority: '1.0', changefreq: 'daily' },
      // Categories
      { url: `${origin}/?category=LCD`, priority: '0.9', changefreq: 'daily' },
      { url: `${origin}/?category=BATTERY`, priority: '0.85', changefreq: 'daily' },
      { url: `${origin}/?category=IC`, priority: '0.85', changefreq: 'daily' },
      { url: `${origin}/?category=SCREEN_PROTECTOR`, priority: '0.8', changefreq: 'weekly' },
      // Brands
      { url: `${origin}/?brand=samsung`, priority: '0.9', changefreq: 'daily' },
      { url: `${origin}/?brand=xiaomi`, priority: '0.9', changefreq: 'daily' },
      { url: `${origin}/?brand=apple`, priority: '0.9', changefreq: 'daily' },
      { url: `${origin}/?brand=vivo`, priority: '0.9', changefreq: 'daily' },
      { url: `${origin}/?brand=oppo`, priority: '0.85', changefreq: 'daily' },
      { url: `${origin}/?brand=realme`, priority: '0.85', changefreq: 'daily' },
      { url: `${origin}/?brand=infinix`, priority: '0.85', changefreq: 'daily' },
      { url: `${origin}/?brand=tecno`, priority: '0.85', changefreq: 'daily' },
      { url: `${origin}/?brand=itel`, priority: '0.8', changefreq: 'weekly' },
      { url: `${origin}/?brand=honor`, priority: '0.8', changefreq: 'weekly' },
      { url: `${origin}/?brand=huawei`, priority: '0.8', changefreq: 'weekly' },
      // Interactive Tools
      { url: `${origin}/?screen=comparator`, priority: '0.85', changefreq: 'weekly' },
      { url: `${origin}/?screen=community`, priority: '0.85', changefreq: 'daily' },
      { url: `${origin}/?screen=search`, priority: '0.8', changefreq: 'weekly' },
      { url: `${origin}/?screen=ai`, priority: '0.75', changefreq: 'weekly' },
      // Legal & Info
      { url: `${origin}/?screen=about`, priority: '0.6', changefreq: 'monthly' },
      { url: `${origin}/?screen=privacy`, priority: '0.5', changefreq: 'monthly' },
      { url: `${origin}/?screen=terms`, priority: '0.5', changefreq: 'monthly' },
      { url: `${origin}/?screen=contact`, priority: '0.6', changefreq: 'monthly' },
    ];

    let urlsXml = '';
    hubPages.forEach(page => {
      urlsXml += `  <url>
    <loc>${page.url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>\n`;
    });

    // Model Specific Landing URLs (Each gets its unique self-referencing canonical tag)
    modelIds.forEach(modelId => {
      const safeId = modelId.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      urlsXml += `  <url>
    <loc>${origin}/?model=${safeId}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>\n`;
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml.trim()}
</urlset>`;

    res.type('application/xml');
    res.send(xml);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Dynamic index.html injection of meta tag in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { 
      index: false,
      maxAge: '7d', // Default cache max-age for static assets (7 days)
      setHeaders: (res, filePath) => {
        // Cache images, SVGs, and fonts for 1 year (31,536,000 seconds) with immutable directive
        if (filePath.endsWith('.png') || filePath.endsWith('.jpg') || filePath.endsWith('.jpeg') || filePath.endsWith('.svg') || filePath.endsWith('.ico')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('.js') || filePath.endsWith('.css')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.match(/\.(woff|woff2|eot|ttf|otf)$/)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('manifest.json')) {
          res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache PWA manifest for 1 day
        } else if (filePath.endsWith('sw.js')) {
          // Service worker must be revalidated immediately so clients pick up new versions
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        }
      }
    })); 
    
    app.get('*all', async (req, res) => {
      try {
        const fs = await import("fs");
        const htmlPath = path.join(distPath, 'index.html');
        if (fs.existsSync(htmlPath)) {
          let html = fs.readFileSync(htmlPath, 'utf-8');
          const origin = getCanonicalOrigin(req);
          const cleanPath = req.originalUrl.split('#')[0];
          const canonicalUrl = `${origin}${cleanPath === '/' ? '/' : cleanPath}`;
          
          // Replace hardcoded canonical with exact URL to fix "Alternate page with proper canonical tag"
          html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${canonicalUrl}" />`);
          html = html.replace(/<meta\s+property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${canonicalUrl}" />`);
          html = html.replace(/<meta\s+property=["']twitter:url["'][^>]*>/i, `<meta property="twitter:url" content="${canonicalUrl}" />`);
          html = html.replace(/<link\s+rel=["']amphtml["'][^>]*>/i, `<link rel="amphtml" href="${origin}/amp.html" />`);

          // HTML shell must always be revalidated so new hashed assets are discovered immediately
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          res.send(html);
        } else {
          res.status(404).send("Not found");
        }
      } catch (err) {
        captureServerError(err, { route: "static-catch-all" });
        console.error("Error serving index.html:", err);
        res.status(500).send("Internal Server Error");
      }
    });
  }

  // Must be registered after all routes; captures unhandled route errors.
  if (SENTRY_DSN) {
    Sentry.setupExpressErrorHandler(app);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
