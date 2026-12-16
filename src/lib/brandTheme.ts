// Brand colors for the playful brand-picker tiles.
// Ink is chosen automatically so every tile keeps a readable contrast.
const BRAND_COLORS: Record<string, string> = {
  b1: '#1428A0', // Samsung
  b2: '#1D1D1F', // Apple
  b3: '#D91E36', // Huawei
  b4: '#C94F00', // Xiaomi (includes Redmi & Poco)
  b5: '#037A54', // Oppo (includes Reno)
  b6: '#2F49D1', // Vivo
  b7: '#FFC915', // Realme (bright yellow -> dark ink)
  b8: '#008A43', // Infinix
  b9: '#006BB3', // Tecno
  b10: '#008C7A', // Itel
  b11: '#6D33D9', // HONOR
  b12: '#D61F1F', // OnePlus
  b13: '#1A73E8', // Google
  b14: '#005A9E', // ZTE
};

const FALLBACK = '#0B7C7B';

function channelLuminance(hex: string): number {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  const toLinear = (v: number) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getBrandTheme(brandId: string): { color: string; ink: string; gradient: string } {
  const color = BRAND_COLORS[brandId] || FALLBACK;
  const ink = channelLuminance(color) > 0.58 ? '#0C2B31' : '#FFFFFF';
  return {
    color,
    ink,
    gradient: 'linear-gradient(145deg, rgba(255,255,255,.20), rgba(0,0,0,.16))',
  };
}
