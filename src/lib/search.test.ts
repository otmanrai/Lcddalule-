import { describe, it, expect } from 'vitest';
import { searchModels } from './search';
import { brands, phoneModels } from '../data';

const ALL = { query: '', brandId: 'ALL', category: 'ALL' };

describe('searchModels (global search)', () => {
  it('returns every model for an empty query and no filters', () => {
    expect(searchModels(phoneModels, brands, ALL)).toHaveLength(phoneModels.length);
  });

  it('finds a model by partial name', () => {
    const res = searchModels(phoneModels, brands, { ...ALL, query: 'A56' });
    expect(res.some((m) => m.modelName.includes('A56'))).toBe(true);
  });

  it('supports multi-word queries (brand + model, AND semantics)', () => {
    const res = searchModels(phoneModels, brands, { ...ALL, query: 'samsung a56' });
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((m) => m.brandId === 'b1')).toBe(true);
    expect(res.some((m) => m.modelName.includes('A56'))).toBe(true);
  });

  it('matches technical model codes and alternate names', () => {
    const res = searchModels(phoneModels, brands, { ...ALL, query: 'X6880' });
    expect(res.some((m) => m.modelName.includes('Hot 50 Pro+'))).toBe(true);
  });

  it('filters by brand id', () => {
    const res = searchModels(phoneModels, brands, { ...ALL, brandId: 'b4' });
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((m) => m.brandId === 'b4')).toBe(true);
  });

  it('returns nothing when any query word is unmatched', () => {
    expect(searchModels(phoneModels, brands, { ...ALL, query: 'a56 zzzznotfound' })).toHaveLength(0);
  });

  it('returns nothing for an impossible query', () => {
    expect(searchModels(phoneModels, brands, { ...ALL, query: 'zzzznotfound' })).toHaveLength(0);
  });
});
