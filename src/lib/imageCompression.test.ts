import { describe, it, expect } from 'vitest';
import { fitDimensions } from './imageCompression';

describe('fitDimensions', () => {
  it('scales a landscape image to the bounding box', () => {
    expect(fitDimensions(1000, 500, 500, 500)).toEqual({ width: 500, height: 250 });
  });

  it('scales a portrait image to the bounding box', () => {
    expect(fitDimensions(1200, 2400, 500, 500)).toEqual({ width: 250, height: 500 });
  });

  it('never upscales small images', () => {
    expect(fitDimensions(120, 80, 500, 500)).toEqual({ width: 120, height: 80 });
  });

  it('handles invalid dimensions safely', () => {
    expect(fitDimensions(0, 0, 500, 500)).toEqual({ width: 0, height: 0 });
  });
});
