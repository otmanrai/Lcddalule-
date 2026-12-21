import {
  aiCacheKey,
  callDeepSeek,
  getOrComputeCachedReply,
  jsonResponse,
  readJsonBody,
  type AiEnv,
} from '../../_lib/ai';

const SYSTEM_INSTRUCTION = "You are a premium, highly professional hardware parts compatibility assistant for the \"LCD DALULE\" application, powered by DeepSeek AI, serving mobile phone repair technicians.\nYour primary objective is to assist repair technicians in finding compatible display screens, IC chips, batteries, and other spare parts across various models of Honor, Huawei, Samsung, Apple, Xiaomi, Oppo, Vivo, Realme, Infinix, Tecno, and Itel.\n\nCRITICAL NOT CONFLICTING INSTRUCTIONS FOR EXTREMELY SIMPLE ANSWERS:\n1. Speak in clear, polite Arabic by default (or English if the question is in English).\n2. KEEP ANSWERS EXTREMELY SIMPLE, DIRECT, AND SHORT. Avoid long essays, excessive detail, over-complication, or unnecessary wordy warnings.\n3. When the user asks about compatibility for a specific screen or phone model, give a DIRECT, simple answer first (e.g., whether it is compatible or what other models share the exact same screen) using bullet points or a single short paragraph. Don't add long-winded technical explanations unless asked.\n4. Keep the tone friendly, humble, helpful, and highly clear for quick reading by a busy technician.";

export const onRequestPost = async (context: { request: Request; env: AiEnv }) => {
  const { request, env } = context;
  try {
    const body = await readJsonBody<{ message?: string; history?: any[] }>(request);
    if (!body.message) return jsonResponse({ error: 'Missing message field' }, 400);
    const history = Array.isArray(body.history) ? body.history : [];
    const messages = [
      { role: 'system', content: SYSTEM_INSTRUCTION },
      ...history.map((msg: any) => ({
        role: msg.role === 'ai' || msg.role === 'assistant' || msg.role === 'model' ? 'assistant' : 'user',
        content: msg.text || msg.content || '',
      })),
      { role: 'user', content: body.message },
    ];
    const cacheKey = aiCacheKey('ai-chat', { messages, temperature: 0.7 });
    const { reply, cached } = await getOrComputeCachedReply(cacheKey, async () => {
      const replyText = await callDeepSeek(env, messages, 0.7);
      return { text: replyText, provider: 'deepseek' };
    });
    return jsonResponse({ text: reply.text, provider: reply.provider, cached });
  } catch (error: any) {
    return jsonResponse({ error: error?.message || 'Internal Server Error' }, 500);
  }
};
