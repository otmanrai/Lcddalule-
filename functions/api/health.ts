import { jsonResponse, type AiEnv } from '../_lib/ai';
import { APP_VERSION } from '../../src/lib/version';

/**
 * Health check for the Cloudflare Pages Functions deployment (/api/health).
 * Reports only non-sensitive configuration status; never returns API keys.
 */
export const onRequestGet = async (context: { env: AiEnv }) => {
  const startedAtMs = Date.now();
  const aiConfigured = Boolean(context.env.DEEPSEEK_API_KEY);
  const body = {
    status: aiConfigured ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    runtime: 'cloudflare-pages-functions',
    version: APP_VERSION,
    aiProvider: aiConfigured ? 'deepseek' : 'not-configured',
    checks: {
      aiProviders: {
        status: aiConfigured ? 'ok' : 'degraded',
        configured: aiConfigured ? ['deepseek'] : [],
        message: aiConfigured
          ? 'DeepSeek API key is configured'
          : 'DEEPSEEK_API_KEY is not configured for this deployment',
      },
    },
    responseTimeMs: Date.now() - startedAtMs,
  };

  const response = jsonResponse(body, 200);
  response.headers.set('Cache-Control', 'no-store');
  return response;
};
