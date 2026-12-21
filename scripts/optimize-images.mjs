#!/usr/bin/env node
/**
 * Optimize static images shipped from public/.
 *
 * - Re-encodes existing model WebP photos at quality 76 (only writes when
 *   the result is visibly smaller, so already-optimal files are untouched).
 * - Compresses PWA icons as palette PNGs (same filenames, same dimensions).
 * - Generates public/social_share.webp (1200px wide) from social_share.png
 *   for Open Graph / Twitter cards.
 *
 * Usage:
 *   npm run images            # dry-run: report potential savings, no writes
 *   npm run images -- --apply # actually write optimized files
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APPLY = process.argv.includes('--apply');
const MODELS_QUALITY = 76;

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const pct = (before, after) => (before > 0 ? `${Math.round((1 - after / before) * 100)}%` : '0%');

async function listFiles(dir, ext) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && e.name.toLowerCase().endsWith(ext))
      .map((e) => path.join(dir, e.name));
  } catch {
    return [];
  }
}

async function optimizeModels() {
  const dir = path.join(ROOT, 'public', 'models');
  const files = await listFiles(dir, '.webp');
  let before = 0;
  let after = 0;
  let changed = 0;

  for (const file of files) {
    const input = await fs.readFile(file);
    before += input.length;
    try {
      const output = await sharp(input)
        .rotate()
        .webp({ quality: MODELS_QUALITY, effort: 6, smartSubsample: true })
        .toBuffer();
      // Keep the original when the saving is negligible.
      if (output.length < input.length * 0.97) {
        after += output.length;
        changed++;
        if (APPLY) await fs.writeFile(file, output);
      } else {
        after += input.length;
      }
    } catch (err) {
      after += input.length;
      console.warn(`  ! skipped ${path.relative(ROOT, file)}: ${err.message}`);
    }
  }

  console.log(`models WebP: ${files.length} files, ${changed} re-encodable`);
  console.log(`  before ${kb(before)} -> after ${kb(after)}  (saved ${kb(before - after)}, ${pct(before, after)})`);
}

async function optimizePngIcons() {
  const dirs = [path.join(ROOT, 'public', 'icons')];
  const extra = [path.join(ROOT, 'public', 'apple-touch-icon.png')];
  const files = [...(await Promise.all(dirs.map((d) => listFiles(d, '.png')))).flat(), ...extra];
  let before = 0;
  let after = 0;
  let changed = 0;

  for (const file of files) {
    if (!(await fs.stat(file).catch(() => null))) continue;
    const input = await fs.readFile(file);
    before += input.length;
    try {
      const output = await sharp(input)
        .png({ compressionLevel: 9, palette: true, quality: 85, effort: 7 })
        .toBuffer();
      if (output.length < input.length) {
        after += output.length;
        changed++;
        if (APPLY) await fs.writeFile(file, output);
      } else {
        after += input.length;
      }
    } catch (err) {
      after += input.length;
      console.warn(`  ! skipped ${path.relative(ROOT, file)}: ${err.message}`);
    }
  }

  console.log(`PNG icons: ${files.length} files, ${changed} smaller`);
  console.log(`  before ${kb(before)} -> after ${kb(after)}  (saved ${kb(before - after)}, ${pct(before, after)})`);
}

async function buildSocialWebp() {
  const source = path.join(ROOT, 'public', 'social_share.png');
  const target = path.join(ROOT, 'public', 'social_share.webp');
  const input = await fs.readFile(source);

  let targetBefore = 0;
  try {
    targetBefore = (await fs.stat(target)).size;
  } catch {
    targetBefore = 0;
  }

  const output = await sharp(input)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 80, effort: 6 })
    .toBuffer();

  console.log(`social_share.webp: ${kb(targetBefore || input.length)} -> ${kb(output.length)}  (saved ${kb((targetBefore || input.length) - output.length)}, ${pct(targetBefore || input.length, output.length)})`);
  if (APPLY) await fs.writeFile(target, output);
}

async function main() {
  console.log(APPLY ? 'Applying image optimizations...' : 'Dry run (pass --apply to write files)...');
  await optimizeModels();
  await optimizePngIcons();
  await buildSocialWebp();
  if (!APPLY) console.log('\nNo files were changed. Re-run with --apply to apply these optimizations.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
