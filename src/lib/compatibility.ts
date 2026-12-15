// Pure compatibility lookup: models that share the same code for a category.
import { getCategoryCode, type PhoneModel } from '../data';

/**
 * Returns every model (other than the selected one) whose code for the given
 * category equals the selected model's code.
 */
export function getCompatibleModels(
  models: PhoneModel[],
  selectedModel: PhoneModel | null,
  category: string,
): PhoneModel[] {
  if (!selectedModel) return [];
  const selectedCode = getCategoryCode(selectedModel, category);
  return models.filter(
    (m) => m.id !== selectedModel.id && getCategoryCode(m, category) === selectedCode,
  );
}
