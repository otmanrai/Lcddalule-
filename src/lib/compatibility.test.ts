import { describe, it, expect } from 'vitest';
import { getCompatibleModels } from './compatibility';
import { phoneModels, type PhoneModel } from '../data';

const model = (id: string, code: string): PhoneModel => ({
  id,
  brandId: 'b1',
  modelName: id,
  lcdScreenCode: code,
});

describe('getCompatibleModels', () => {
  it('returns other models sharing the same code, excluding the selected one', () => {
    const models = [model('a', 'CODE1'), model('b', 'CODE1'), model('c', 'CODE2')];
    const res = getCompatibleModels(models, models[0], 'LCD');
    expect(res.map((m) => m.id)).toEqual(['b']);
  });

  it('returns an empty list when no model is selected', () => {
    expect(getCompatibleModels([model('a', 'CODE1')], null, 'LCD')).toEqual([]);
  });

  it('returns an empty list when the code is unique', () => {
    const models = [model('a', 'CODE1'), model('b', 'CODE2')];
    expect(getCompatibleModels(models, models[0], 'LCD')).toEqual([]);
  });

  it('uses the category-specific code (battery fallback) consistently', () => {
    const models = [model('a', 'SAME-LCD'), model('b', 'SAME-LCD')];
    // Battery codes derive from the LCD code, so both still match
    expect(getCompatibleModels(models, models[0], 'BATTERY').map((m) => m.id)).toEqual(['b']);
  });

  it('finds real-world shared-panel siblings in the bundled database', () => {
    const a56 = phoneModels.find((m) => m.modelName === 'Samsung Galaxy A56 5G');
    expect(a56).toBeTruthy();
    const siblings = getCompatibleModels(phoneModels, a56!, 'LCD');
    expect(siblings.some((m) => m.modelName === 'Samsung Galaxy A36 5G')).toBe(true);
  });
});
