import { describe, it, expect } from 'vitest';
import { modelImage, modelCategoryImage } from './modelImage';
import type { PhoneModel } from '../data';

const base: PhoneModel = { id: 'test_model', brandId: 'b1', modelName: 'Test', lcdScreenCode: 'TEST-LCD' };

describe('modelImage', () => {
  it('prefers the real photo when imageUrl is set', () => {
    expect(modelImage({ ...base, imageUrl: '/models/test.jpg' })).toBe('/models/test.jpg');
  });

  it('falls back to the generated local SVG thumbnail', () => {
    expect(modelImage(base)).toBe('/models/test_model.svg');
  });

  it('uses the dedicated battery photo for battery results', () => {
    const model = { ...base, imageUrl: '/models/screen.jpg', batteryImageUrl: '/models/battery.jpg' };
    expect(modelCategoryImage(model, 'BATTERY')).toBe('/models/battery.jpg');
    expect(modelImage(model, 'BATTERY')).toBe('/models/battery.jpg');
    expect(modelCategoryImage(model, 'LCD')).toBe('/models/screen.jpg');
  });

  it('does not fall back to a screen photo when the battery image is missing', () => {
    const model = { ...base, imageUrl: '/models/screen.jpg' };
    expect(modelCategoryImage(model, 'BATTERY')).toBeNull();
  });
});
