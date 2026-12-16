// Generates a branded SVG placeholder for any model that has no photo and no SVG yet.
import fs from 'node:fs';
import path from 'node:path';
import { phoneModels } from '../src/data';

const OUT = path.join(process.cwd(), 'public', 'models');
fs.mkdirSync(OUT, { recursive: true });

const styles: Record<string, { color: string; label: string; letter: string }> = {
  b1: { color: '#1428A0', label: 'SAMSUNG', letter: 'S' },
  b4: { color: '#FF6700', label: 'XIAOMI', letter: 'X' },
  b7: { color: '#FFC915', label: 'REALME', letter: 'R' },
  b8: { color: '#00B14F', label: 'INFINIX', letter: 'I' },
  b9: { color: '#00AEEF', label: 'TECNO', letter: 'T' },
  b10: { color: '#E31837', label: 'ITEL', letter: 'i' },
  b14: { color: '#0066B3', label: 'ZTE', letter: 'Z' },
};
const fallback = { color: '#00D2D2', label: 'LCD DALULE', letter: 'D' };

const esc = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let created = 0;
for (const model of phoneModels as any[]) {
  if (model.imageUrl) continue;
  if (fs.existsSync(path.join(OUT, `${model.id}.svg`))) continue;
  const st = styles[model.brandId] || fallback;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220" role="img" aria-label="${esc(model.modelName)}">
  <rect width="300" height="220" rx="18" fill="#0A262D"/>
  <rect x="118" y="18" width="64" height="110" rx="10" fill="${st.color}"/>
  <rect x="126" y="28" width="48" height="82" rx="5" fill="#FFFFFF" opacity="0.92"/>
  <text x="150" y="78" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="800" fill="${st.color}" text-anchor="middle">${esc(st.letter)}</text>
  <text x="150" y="118" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="700" fill="#0A262D" text-anchor="middle">${esc(st.label)}</text>
  <text x="150" y="155" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="800" fill="#E2E8F0" text-anchor="middle">${esc(model.modelName)}</text>
  <text x="150" y="178" font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#7C989E" text-anchor="middle">LCD DALULE</text>
</svg>
`;
  fs.writeFileSync(path.join(OUT, `${model.id}.svg`), svg, 'utf8');
  created++;
}
console.log('generated SVG placeholders:', created);
