// Category-aware photos with safe generated fallbacks.
import type { PhoneModel } from '../data';

/**
 * Photo for a category. The LCD/screen photo stays the default; battery
 * compatibility gets its own product photo so screen images never appear
 * under the battery tab.
 */
export function modelCategoryImage(model: PhoneModel, category?: string): string | null {
  if (category === 'BATTERY') return model.batteryImageUrl || null;
  return model.imageUrl || null;
}

/** Real photo when available, otherwise the generated local SVG thumbnail. */
export function modelImage(model: PhoneModel, category?: string): string {
  return modelCategoryImage(model, category) || model.imageUrl || `/models/${model.id}.svg`;
}
