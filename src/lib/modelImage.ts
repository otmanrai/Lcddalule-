// Real phone photo when available, otherwise the generated local SVG thumbnail.
import type { PhoneModel } from '../data';

/** Real photo (Papay) when available, otherwise the generated local thumbnail. */
export function modelImage(model: PhoneModel): string {
  return model.imageUrl || `/models/${model.id}.svg`;
}
