import {
  aiCacheKey,
  callDeepSeek,
  getOrComputeCachedReply,
  jsonResponse,
  readJsonBody,
  type AiEnv,
} from '../../_lib/ai';

export const onRequestPost = async (context: { request: Request; env: AiEnv }) => {
  const { request, env } = context;
  try {
    const body = await readJsonBody<{ query?: string; language?: string }>(request);
    if (!body.query || typeof body.query !== 'string') return jsonResponse({ error: 'Missing or invalid query field' }, 400);
    const language = body.language === 'en' ? 'English' : 'Arabic';
    const prompt = `You are the master hardware technician for smartphone spare parts compatibility, powered by DeepSeek AI.
The user is searching for compatibility details for this smartphone model: "${body.query}".

Please investigate and provide comprehensive hardware compatibility details for this device:
1. Exact Brand & Full Model Name
2. Alternative/Factory Model Numbers (e.g., CPHxxxx, SM-Axxx, X65xx, RMXxxxx, etc.)
3. LCD Screen compatibility (Display type, screen size, refresh rate, and exact other phone models that share the exact same interchangeable display/glass)
4. Charging / Power / Touch IC compatibility (IC chip codes and other devices using the same IC)
5. Battery compatibility (Battery model code, e.g. BN56, BLPxxx, EB-Bxxx, and interchangeable phones)
6. Glass Screen Protector compatibility (phones with identical front panel size/cutout)
7. Important repair tips (Flex cable revisions, frame transfer advice, disassembly warnings).

Respond in clear, structured, professional ${language}. Use clean bullet points and bold headers so it's super easy for a phone repair technician to read at a glance.`;
    const cacheKey = aiCacheKey('ai-search-compatibility', {
      query: body.query,
      language,
      prompt,
    });
    const { reply, cached } = await getOrComputeCachedReply(cacheKey, async () => {
      const resultText = await callDeepSeek(env, [
        { role: 'system', content: 'You are an expert smartphone repair technician assistant specialized in cross-reference hardware compatibility.' },
        { role: 'user', content: prompt },
      ], 0.4);
      return { text: resultText, provider: 'deepseek' };
    });
    return jsonResponse({ result: reply.text, query: body.query, provider: reply.provider, cached });
  } catch (error: any) {
    return jsonResponse({ error: error?.message || 'Internal Server Error' }, 500);
  }
};
