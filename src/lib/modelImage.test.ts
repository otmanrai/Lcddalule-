import { describe, it, expect } from 'vitest';
import { modelImage } from './modelImage';
import type { PhoneModel } from '../data';

const base: PhoneModel = { id: 'test_model', brandId: 'b1', modelName: 'Test', lcdScreenCode: 'TEST-LCD' };

describe('modelImage', () => {
  it('prefers the real photo when imageUrl is set', () => {
    expect(modelImage({ ...base, imageUrl: '/models/test.jpg' })).toBe('/models/test.jpg');
  });

  it('falls back to the generated local SVG thumbnail', () => {
    expect(modelImage(base)).toBe('/models/test_model.svg');
  });
});
