import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { APP_VERSION } from './version';

describe('app version sync', () => {
  it('matches package.json version', () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'));
    expect(pkg.version).toBe(APP_VERSION);
  });

  it('matches the Service Worker cache version', () => {
    const sw = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf8');
    expect(sw).toContain(`APP_VERSION = '${APP_VERSION}'`);
  });
});
