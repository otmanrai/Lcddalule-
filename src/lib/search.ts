// Pure model-search logic extracted from GlobalSearchScreen (testable, reused).
import { getCategoryCode, formatDisplayCode, type Brand, type PhoneModel } from '../data';

export interface ModelSearchFilters {
  /** Free text: model name, brand name, codes, alternate names. Multi-word = AND. */
  query: string;
  /** 'ALL' or a brand id (b1..b13). */
  brandId: string;
  /** 'ALL' or LCD | IC | SCREEN_PROTECTOR | BATTERY. */
  category: string;
}

const CATEGORY_KEYS = ['LCD', 'IC', 'BATTERY', 'SCREEN_PROTECTOR'] as const;

/**
 * Filter models by free-text query, brand and category, mirroring the
 * behavior of the Global Search screen. All query words must match at
 * least one searchable field of the model.
 */
export function searchModels(
  models: PhoneModel[],
  brandList: Brand[],
  filters: ModelSearchFilters,
): PhoneModel[] {
  const query = (filters.query || '').trim().toLowerCase();
  const parts = query ? query.split(/\s+/).filter(Boolean) : [];

  return models.filter((model) => {
    if (filters.brandId !== 'ALL' && model.brandId !== filters.brandId) return false;

    if (parts.length > 0) {
      const modelName = (model.modelName || '').toLowerCase();
      const brandObj = brandList.find((b) => b.id === model.brandId);
      const brandName = brandObj ? brandObj.name.toLowerCase() : '';
      const altNames = (model.alternativeNames || '').toLowerCase();

      const rawCodes = CATEGORY_KEYS.map((c) => getCategoryCode(model, c).toLowerCase());
      const displayCodes = CATEGORY_KEYS.map((c) =>
        (
          formatDisplayCode(getCategoryCode(model, c), 'en') +
          ' ' +
          formatDisplayCode(getCategoryCode(model, c), 'ar')
        ).toLowerCase(),
      );

      const haystack = [modelName, brandName, altNames, ...rawCodes, ...displayCodes];

      const matchesAllParts = parts.every((part) => haystack.some((field) => field.includes(part)));
      if (!matchesAllParts) return false;
    }

    if (filters.category !== 'ALL' && !getCategoryCode(model, filters.category)) return false;

    return true;
  });
}
