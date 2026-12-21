# Cloudflare Pages Functions (API)

The site `dalule.app` is hosted as a static Cloudflare Pages deployment, so the
Express `server.ts` (used for local development) does not run there. These
Pages Functions mirror the same `/api/*` endpoints so the AI features work in
production.

## Endpoints

| Route | Function |
|---|---|
| `GET /api/health` | reports whether the deploy has an AI key configured |
| `POST /api/ai/chat` (aliases: `/api/deepseek/chat`, `/api/gemini/chat`) | AI chat assistant |
| `POST /api/ai/search-compatibility` (aliases `/api/deepseek/...`, `/api/gemini/...`) | AI compatibility lookup for unlisted models |
| `POST /api/deepseek/generate-compatibilities` | admin: generate verified model data |
| `POST /api/deepseek/security-audit` | admin: security report |
| `POST /api/deepseek/dev-assistant` | admin: developer assistant |

## Required environment variable

Set the secret in Cloudflare Pages (Settings → Environment variables → **Add
variable**, type **Secret**) for both Production and Preview:

- `DEEPSEEK_API_KEY` — your DeepSeek API key (used server-side only; never
  exposed to the browser).

If the variable is missing, endpoints return a JSON error
`DEEPSEEK_API_KEY is not configured for this deployment` and the UI shows its
normal "AI unavailable" message.

## Deploy notes

- Cloudflare Pages automatically detects this `functions/` directory; no extra
  configuration is needed.
- Local development keeps using `npm run dev` (Express `server.ts`), which has
  the same endpoints.
- `getCompatibleModels`, `searchModels` and `modelImage` helpers live in
  `src/lib/` and are shared with the frontend.

## Workers deployment note (wrangler.jsonc)

The live `dalule.app` deployment is a **Cloudflare Worker with static assets**
(Workers Builds), not classic Pages. In that mode `functions/` is not picked up
automatically, so the build compiles the Pages Functions into a Worker bundle:

```bash
npm run build        # vite build + server bundle + wrangler pages functions build --outdir=.worker-out
npx wrangler deploy  # uses wrangler.jsonc (name: lcddalule, assets: ./dist, main: .worker-out/index.js)
```

`wrangler.jsonc` sets `run_worker_first` for `/api/*` and `/healthz`; all other
requests are served directly from `./dist` with single-page-application fallback.
The `ASSETS` binding is available as `env.ASSETS`.
