import type { AiEnv } from '../_lib/ai';
export const onRequestGet = async (context: { env: AiEnv }) => {
  return new Response(JSON.stringify({ status: 'ok', aiProvider: context.env.DEEPSEEK_API_KEY ? 'deepseek' : 'not-configured' }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
