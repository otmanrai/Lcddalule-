import { callDeepSeek, extractJson, jsonResponse, readJsonBody, type AiEnv } from '../../_lib/ai';

export const onRequestPost = async (context: { request: Request; env: AiEnv }) => {
  const { request, env } = context;
  try {
    const body = await readJsonBody<{ language?: string }>(request);
    const language = body.language === 'en' ? 'English' : 'Arabic';
    const systemPrompt = 'You are a high-level Lead Cyber Security Auditor specializing in Web Applications, Firestore Rules, and AI Security Guards.\nAnalyze the current security state of LCD DALULE web application and provide an in-depth security hardening report.\nYou MUST output ONLY valid JSON.';
    const userPrompt = `Analyze LCD DALULE (React/Vite/Cloudflare Pages static frontend, DeepSeek server-side proxy via Pages Functions, Firebase Auth + Firestore with RBAC rules).
Return a JSON object with fields: score (0-100), status, summary (in ${language}), checks [{domain,status,score,details}], recommendations [], shieldSettings {antiScrapingEnabled, botProtectionActive, promptInjectionFilter, rateLimitPerMinute, strictInputSanitize}.
Cover: Firestore rules integrity, secret isolation, rate limiting, prompt injection shield, client-side input sanitization. Output ONLY valid JSON.`;
    const raw = await callDeepSeek(env, [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], 0.2);
    const report = extractJson(raw);
    return jsonResponse({ success: true, report, provider: 'deepseek' });
  } catch (error: any) {
    return jsonResponse({ error: error?.message || 'Internal Server Error' }, 500);
  }
};
