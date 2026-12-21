# Monitoring & health checks (Sentry + /api/health)

## 1) Enable Sentry error monitoring

Error reporting is **optional**: if no DSN is configured the app behaves
exactly as before and Sentry is never initialized.

### Browser (React)

Set these **build-time** environment variables (e.g. Cloudflare Pages →
Settings → Environment variables → Production & Preview → Build):

| Variable | Required | Description |
|---|---|---|
| `VITE_SENTRY_DSN` | to enable | Public DSN from your Sentry project (React). Not a secret. |
| `VITE_SENTRY_TRACES_SAMPLE_RATE` | no | e.g. `0.05` = 5% performance traces. Default 0.05. |

The SDK is loaded lazily (`src/lib/sentry.ts`) — without a DSN it costs zero
bundle. React ErrorBoundary errors, uncaught errors and unhandled rejections
are reported. The signed-in user's uid/email is attached (no passwords or
chat text). `dataCollection` disables cookies, headers, bodies, query params,
AI inputs/outputs.

### Express server (`server.ts`)

| Variable | Required | Description |
|---|---|---|
| `SENTRY_DSN` | to enable | Server-side DSN (Node project in Sentry). |
| `SENTRY_TRACES_SAMPLE_RATE` | no | Default `0.05`. |

Caught handler errors in `/api/ai/chat`, `/api/ai/search-compatibility`,
security-audit, dev-assistant and the static fallback also call
`captureServerError()` so they appear in Sentry (not just console logs).

> Note: Cloudflare Pages Functions (`functions/`) are not yet wrapped with a
> Sentry SDK; they currently log retry/failure messages to Cloudflare logs.
> The `/api/health` endpoint reports their AI-key status.

## 2) Health check endpoint

| URL | Where |
|---|---|
| `/api/health` | Express (`server.ts`) and Cloudflare Pages Functions (`functions/api/health.ts`) |
| `/healthz` | alias on both |

Example Express response (200 OK):

```json
{
  "status": "ok",
  "timestamp": "2026-12-21T20:43:49.374Z",
  "uptimeSeconds": 32,
  "version": "1.11.0",
  "environment": "production",
  "aiProvider": "deepseek",
  "checks": {
    "aiProviders": { "status": "ok", "configured": ["deepseek"] },
    "firestore": { "status": "ok", "latencyMs": 120 },
    "memory": { "status": "ok", "heapUsedMB": 103, "rssMB": 380 }
  },
  "responseTimeMs": 130
}
```

Status semantics:

- **`ok`** (HTTP 200): Firestore reachable and at least one AI key configured.
- **`degraded`** (HTTP 200): Firestore reachable but no AI key configured.
- **`unhealthy`** (HTTP 503): Firestore health check failed/timed out (>3s).

No secrets are returned — only booleans/names of configured providers.
Responses set `Cache-Control: no-store`.

### Monitor setup

Create a monitor (UptimeRobot / Better Stack / Cloudflare Health Checks):

- URL: `https://dalule.app/api/health` (or `/healthz`)
- Interval: every 5 minutes
- Alert when: status ≠ 200 **or** response body does not contain `"status":"ok"`
  (so a missing AI key also alerts you, not just downtime).

Cloudflare Pages Functions health response also includes `runtime` and
`version`; it only reports AI-key configuration (no Firestore probe).
