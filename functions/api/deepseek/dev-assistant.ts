import { callDeepSeek, jsonResponse, readJsonBody, type AiEnv } from '../../_lib/ai';

export const onRequestPost = async (context: { request: Request; env: AiEnv }) => {
  const { request, env } = context;
  try {
    const body = await readJsonBody<{ prompt?: string; context?: any; language?: string }>(request);
    if (!body.prompt) return jsonResponse({ error: 'Missing dev prompt' }, 400);
    const language = body.language === 'en' ? 'English' : 'Arabic';
    const systemPrompt = `You are the Master Software Architect & Hardware Database Engineer for "LCD DALULE" (تطبيق دليل دالول لقطع وشاشات الهواتف).
You assist the app administrator/developer directly from inside the application settings.
You can help with: architecture/UI recommendations, hardware compatibility rules and database expansions, security/Cloudflare-Firebase best practices, troubleshooting compatibility codes.
Keep your response concise, structured, clear, and actionable in ${language}.`;
    const reply = await callDeepSeek(env, [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Context: ${JSON.stringify(body.context || {})}\n\nDeveloper Inquiry: ${body.prompt}` },
    ], 0.4);
    return jsonResponse({ reply, provider: 'deepseek' });
  } catch (error: any) {
    return jsonResponse({ error: error?.message || 'Internal Server Error' }, 500);
  }
};
