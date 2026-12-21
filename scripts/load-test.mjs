#!/usr/bin/env node
/**
 * LCD DALULE load test — 1000 virtual users by default.
 *
 * No dependencies: uses node:http / node:https with keep-alive agents.
 * Each virtual user repeatedly requests:
 *   /                      (HTML shell)
 *   main JS + CSS assets   (discovered from the HTML shell)
 *   /models/sa1.webp       (representative static image)
 *
 * Usage:
 *   node scripts/load-test.mjs --url=http://localhost:3000 --users=1000 --duration=30 --ramp-up=5
 *   node scripts/load-test.mjs --url=https://dalule.app --users=1000 --duration=60 --ramp-up=10
 *
 * Options:
 *   --users=1000       virtual users
 *   --duration=30      seconds each user keeps sending requests
 *   --ramp-up=5        seconds to gradually start all users
 *   --timeout=15000    per-request timeout ms
 *   --think=0          pause ms between full page cycles per user
 *   --max-error-rate=0.01
 *   --max-p95=2000     p95 threshold ms
 *   --report=path      write JSON report (default: load-test-report.json)
 *   --no-assets        only request the HTML shell (skip JS/CSS/image)
 *
 * ⚠️ Only run large tests against a staging/local URL or with the owner's
 * permission. Do NOT point 1000 VUs at /api/health (it reads Firestore) or at
 * AI endpoints (they cost money).
 */
import http from 'node:http';
import https from 'node:https';
import { performance } from 'node:perf_hooks';
import { writeFileSync } from 'node:fs';

const argv = process.argv.slice(2);
function arg(name, fallback) {
  const prefix = `--${name}=`;
  const found = argv.find((a) => a.startsWith(prefix));
  if (found) return found.slice(prefix.length);
  return fallback;
}
const hasFlag = (name) => argv.includes(`--${name}`);

const base = arg('url', 'http://localhost:3000').replace(/\/$/, '');
const target = new URL(base);
const USERS = Math.max(1, parseInt(arg('users', '1000'), 10));
const DURATION_SEC = Math.max(1, parseFloat(arg('duration', '30')));
const RAMP_UP_SEC = Math.max(0, parseFloat(arg('ramp-up', '5')));
const TIMEOUT_MS = Math.max(100, parseInt(arg('timeout', '15000'), 10));
const THINK_MS = Math.max(0, parseInt(arg('think', '0'), 10));
const MAX_ERROR_RATE = parseFloat(arg('max-error-rate', '0.01'));
const MAX_P95 = parseFloat(arg('max-p95', '2000'));
const REPORT_PATH = arg('report', 'load-test-report.json');
const NO_ASSETS = hasFlag('no-assets');

const transport = target.protocol === 'https:' ? https : http;
const port = target.port || (target.protocol === 'https:' ? 443 : 80);
const agent = new (transport.Agent || transport.globalAgent)({
  keepAlive: true,
  maxSockets: Math.min(USERS * 1.2 + 16, 4096),
  maxFreeSockets: 256,
});

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function requestOnce(path) {
  return new Promise((resolve) => {
    const started = performance.now();
    const req = transport.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port,
        path,
        method: 'GET',
        agent,
        headers: { Accept: '*/*' },
      },
      (res) => {
        res.resume();
        res.on('end', () => {
          resolve({ path, status: res.statusCode, ms: performance.now() - started });
        });
      }
    );
    req.setTimeout(TIMEOUT_MS, () => req.destroy(new Error('TIMEOUT')));
    req.on('error', (error) => {
      resolve({ path, status: 0, error: error.code || error.message, ms: performance.now() - started });
    });
    req.end();
  });
}

async function discoverPaths() {
  const paths = ['/'];
  if (NO_ASSETS) return paths;

  const response = await fetch(`${base}/`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  const html = await response.text();
  const assets = new Set();
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)) {
    assets.add(match[1]);
  }
  const picked = [...assets];
  // Limit to the entry JS/CSS to keep the path list small.
  const entry = picked.filter((p) => p.includes('/assets/index'));
  paths.push(...(entry.length ? entry.slice(0, 4) : picked.slice(0, 4)));
  paths.push('/models/sa1.webp');
  return paths;
}

const paths = await discoverPaths();

// Stats per path
const stats = new Map();
for (const p of paths) stats.set(p, { count: 0, errors: 0, statuses: {}, latencies: [], bytes: 0 });
let total = 0;
let totalErrors = 0;
let bytes = 0;

function record(result) {
  const s = stats.get(result.path);
  s.count++;
  s.latencies.push(result.ms);
  const code = result.status || result.error || 'ERR';
  s.statuses[code] = (s.statuses[code] || 0) + 1;
  if (result.error || result.status >= 400) {
    s.errors++;
    totalErrors++;
  }
  total++;
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Math.round(sorted[idx] * 10) / 10;
}
function summarizeLatencies(latencies) {
  if (!latencies.length) return { avg: 0, p50: 0, p95: 0, p99: 0, max: 0 };
  const s = [...latencies].sort((a, b) => a - b);
  return {
    avg: Math.round((s.reduce((a, b) => a + b, 0) / s.length) * 10) / 10,
    p50: percentile(s, 50),
    p95: percentile(s, 95),
    p99: percentile(s, 99),
    max: Math.round(s[s.length - 1] * 10) / 10,
  };
}

console.log(`Load test target: ${base}`);
console.log(`Users: ${USERS} | duration: ${DURATION_SEC}s | ramp-up: ${RAMP_UP_SEC}s | timeout: ${TIMEOUT_MS}ms`);
console.log(`Paths: ${paths.join(', ')}`);
console.log('Starting...');

const startedAt = Date.now();
const runUntil = startedAt + RAMP_UP_SEC * 1000 + DURATION_SEC * 1000;
const rampInterval = RAMP_UP_SEC > 0 ? (RAMP_UP_SEC * 1000) / USERS : 0;

let progressTimer = setInterval(() => {
  const sec = ((Date.now() - startedAt) / 1000).toFixed(0);
  console.log(`  t=${sec}s requests=${total} errors=${totalErrors}`);
}, 5000);

const workers = [];
for (let i = 0; i < USERS; i++) {
  const delay = i * rampInterval;
  workers.push(new Promise((resolve) => {
    setTimeout(async () => {
      try {
        while (Date.now() < runUntil) {
          for (const p of paths) {
            if (Date.now() >= runUntil) break;
            record(await requestOnce(p));
          }
          if (THINK_MS > 0) await sleep(THINK_MS);
        }
      } finally {
        resolve();
      }
    }, delay);
  }));
}

await Promise.all(workers);
clearInterval(progressTimer);
const elapsedMs = Date.now() - startedAt;

const pathResults = {};
for (const [p, s] of stats) {
  pathResults[p] = {
    requests: s.count,
    errors: s.errors,
    errorRate: s.count ? +(s.errors / s.count).toFixed(4) : 0,
    statuses: s.statuses,
    latencyMs: summarizeLatencies(s.latencies),
  };
}

const report = {
  startedAt: new Date(startedAt).toISOString(),
  elapsedSec: +(elapsedMs / 1000).toFixed(1),
  target: base,
  config: { users: USERS, durationSec: DURATION_SEC, rampUpSec: RAMP_UP_SEC, timeoutMs: TIMEOUT_MS, thinkMs: THINK_MS },
  totals: {
    requests: total,
    errors: totalErrors,
    errorRate: total ? +(totalErrors / total).toFixed(4) : 0,
    requestsPerSec: +(total / (elapsedMs / 1000)).toFixed(1),
  },
  paths: pathResults,
};

writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));

console.log('\n=== RESULTS ===');
console.log(`Requests: ${total} | throughput: ${report.totals.requestsPerSec} req/s | elapsed: ${report.elapsedSec}s`);
console.log(`Errors: ${totalErrors} (${(report.totals.errorRate * 100).toFixed(2)}%)`);
for (const [p, r] of Object.entries(pathResults)) {
  console.log(`\n${p}`);
  console.log(`  requests=${r.requests} errors=${r.errors} statuses=${JSON.stringify(r.statuses)}`);
  console.log(`  latency ms: avg=${r.latencyMs.avg} p50=${r.latencyMs.p50} p95=${r.latencyMs.p95} p99=${r.latencyMs.p99} max=${r.latencyMs.max}`);
}
console.log(`\nJSON report: ${REPORT_PATH}`);

const failed =
  report.totals.errorRate > MAX_ERROR_RATE ||
  Object.values(pathResults).some((r) => r.latencyMs.p95 > MAX_P95);
console.log(`Thresholds: errorRate<=${MAX_ERROR_RATE} p95<=${MAX_P95}ms -> ${failed ? 'FAIL' : 'PASS'}`);
process.exit(failed ? 1 : 0);
