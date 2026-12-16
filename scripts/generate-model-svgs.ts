// Regenerates light-theme SVG placeholders for models that have no real photo.
import fs from 'node:fs';
import path from 'node:path';
import { phoneModels } from '../src/data';
import { getBrandTheme } from '../src/lib/brandTheme';

const OUT = path.join(process.cwd(), 'public', 'models');
fs.mkdirSync(OUT, { recursive: true });

const brandLabels: Record<string, { label: string; letter: string }> = {
  b1: { label: 'SAMSUNG', letter: 'S' },
  b2: { label: 'APPLE', letter: 'A' },
  b3: { label: 'HUAWEI', letter: 'H' },
  b4: { label: 'XIAOMI', letter: 'X' },
  b5: { label: 'OPPO', letter: 'O' },
  b6: { label: 'VIVO', letter: 'V' },
  b7: { label: 'REALME', letter: 'R' },
  b8: { label: 'INFINIX', letter: 'I' },
  b9: { label: 'TECNO', letter: 'T' },
  b10: { label: 'ITEL', letter: 'i' },
  b11: { label: 'HONOR', letter: 'H' },
  b12: { label: 'ONEPLUS', letter: '1+' },
  b13: { label: 'GOOGLE', letter: 'G' },
  b14: { label: 'ZTE', letter: 'Z' },
};
const fallbackBrand = { label: 'LCD DALULE', letter: 'D' };

const esc = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let regenerated = 0;
for (const model of phoneModels as any[]) {
  if (model.imageUrl) continue;
  const theme = getBrandTheme(model.brandId);
  const brand = brandLabels[model.brandId] || fallbackBrand;
  const letterColor = theme.ink === '#FFFFFF' ? theme.color : theme.ink;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220" role="img" aria-label="${esc(model.modelName)}">
  <rect width="300" height="220" rx="18" fill="#F7FBFA" stroke="#E2EEEC"/>
  <rect x="118" y="18" width="64" height="110" rx="10" fill="${theme.color}"/>
  <rect x="126" y="28" width="48" height="82" rx="5" fill="#FFFFFF" opacity="0.95"/>
  <text x="150" y="78" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="800" fill="${letterColor}" text-anchor="middle">${esc(brand.letter)}</text>
  <text x="150" y="118" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="700" fill="#5C7B80" text-anchor="middle">${esc(brand.label)}</text>
  <text x="150" y="155" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="800" fill="#0C2B31" text-anchor="middle">${esc(model.modelName)}</text>
  <text x="150" y="178" font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#8AA4A8" text-anchor="middle">LCD DALULE</text>
</svg>
`;
  fs.writeFileSync(path.join(OUT, `${model.id}.svg`), svg, 'utf8');
  regenerated++;
}
console.log('regenerated SVG placeholders:', regenerated);
