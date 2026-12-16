import { describe, it, expect } from 'vitest';
import { brands, phoneModels, getCategoryCode, type PhoneModel } from '../data';

describe('phone database integrity', () => {
  it('has at least 700 models across 14 brands', () => {
    expect(phoneModels.length).toBeGreaterThanOrEqual(700);
    expect(brands.length).toBe(14);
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

  it('includes the newly added model batches and brands', () => {
    const ids = new Set(phoneModels.map(m => m.id));
    for (const id of [
      'itel_a50s', 'itel_a06', 'itel_p65_plus', 'itel_power70',
      'zte_blade_a34_4g', 'zte_blade_v70', 'zte_axon_70_lite',
      'xi_14r_5g', 'xi_14c_s_5g', 'xi_a3_5g', 'xi_a3x', 'xi_pc61', 'xi_a3x_india',
      'sam_m03s', 'sam_m04', 'sam_f04', 'sam_m02', 'rlm_narzo_50i_prime',
    ]) {
      expect(ids.has(id)).toBe(true);
    }
    expect(brands.some(b => b.name === 'ZTE')).toBe(true);
  });

  it('places the new models in the supplied compatibility groups', () => {
    const codeOf = (id: string) => phoneModels.find(m => m.id === id)?.lcdScreenCode;
    expect(codeOf('itel_a50s')).toBe('UNI-X6515-LCD');
    expect(codeOf('zte_blade_a54_4g')).toBe('UNI-X6515-LCD');
    expect(codeOf('itel_p65_plus')).toBe('UNI-X6531-LCD');
    expect(codeOf('zte_axon_70_lite')).toBe('UNI-X6531-LCD');
    expect(codeOf('xi_14c_s_5g')).toBe('XIA-14C-LCD');
    expect(codeOf('xi_a3_pro')).toBe('XIA-14C-LCD');
    expect(codeOf('xi_pc61')).toBe('XIA-RA3-LCD');
    expect(codeOf('sam_m03s')).toBe('SAM-A02S-LCD');
    expect(codeOf('sa5')).toBe('SAM-A02S-LCD');
    expect(codeOf('sam_m02')).toBe('SAM-A12-LCD');
    expect(codeOf('sa3')).toBe('SAM-A12-LCD');
    expect(codeOf('rlm_c33')).toBe('OPPO-C30_C31-LCD');
    expect(codeOf('rlm_narzo_50i_prime')).toBe('OPPO-C30_C31-LCD');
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
