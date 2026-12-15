import { describe, it, expect } from 'vitest';
import { brands, phoneModels, getCategoryCode, type PhoneModel } from '../data';

describe('phone database integrity', () => {
  it('has at least 700 models across 13 brands', () => {
    expect(phoneModels.length).toBeGreaterThanOrEqual(700);
    expect(brands.length).toBe(13);
  });

  it('every model references a real brand', () => {
    const ids = new Set(brands.map(b => b.id));
    expect(phoneModels.every(m => ids.has(m.brandId))).toBe(true);
  });

  it('every model id is unique', () => {
    const ids = phoneModels.map(m => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every model has a non-empty LCD code', () => {
    expect(phoneModels.every(m => m.lcdScreenCode.trim().length > 0)).toBe(true);
  });

  it('includes the verified 2024-2025 budget additions', () => {
    const names = phoneModels.map(m => m.modelName);
    expect(names).toContain('Samsung Galaxy A56 5G');
    expect(names).toContain('iPhone 16e');
    expect(names).toContain('Infinix Hot 50 4G');
    expect(names).toContain('Honor X7c');
    expect(names).toContain('Realme C53');
  });
});

describe('getCategoryCode', () => {
  const base: PhoneModel = { id: 't1', brandId: 'b1', modelName: 'Test', lcdScreenCode: 'SAM-A50-AMOLED' };

  it('returns the LCD code for the LCD category', () => {
    expect(getCategoryCode(base, 'LCD')).toBe('SAM-A50-AMOLED');
  });

  it('derives IC, glass and battery codes when not set', () => {
    expect(getCategoryCode(base, 'IC')).toContain('-IC');
    expect(getCategoryCode(base, 'SCREEN_PROTECTOR')).toContain('-GLASS');
    expect(getCategoryCode(base, 'BATTERY')).toContain('-BATT');
  });

  it('prefers explicit codes when present', () => {
    const m: PhoneModel = { ...base, icChipCode: 'IC-1', batteryCode: 'BN46' };
    expect(getCategoryCode(m, 'IC')).toBe('IC-1');
    expect(getCategoryCode(m, 'BATTERY')).toBe('BN46');
  });
});
