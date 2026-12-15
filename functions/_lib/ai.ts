// Shared helpers for Cloudflare Pages Functions (same-origin /api endpoints).
export interface AiEnv {
  DEEPSEEK_API_KEY?: string;
  GEMINI_API_KEY?: string;
  [key: string]: unknown;
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export async function readJsonBody<T = any>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    return {} as T;
  }
}

export async function callDeepSeek(
  env: AiEnv,
  messages: Array<{ role: string; content: string }>,
  temperature = 0.7,
): Promise<string> {
  const apiKey = env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY is not configured for this deployment');
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'deepseek-chat', messages, temperature, stream: false }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`DeepSeek API error (${res.status}): ${text.slice(0, 300)}`);
  }
  const data: any = await res.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) throw new Error('Empty response from DeepSeek');
  return reply as string;
}

export function extractJson(text: string): any {
  let clean = text.trim();
  const match = clean.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (match && match[1]) clean = match[1].trim();
  return JSON.parse(clean);
}
