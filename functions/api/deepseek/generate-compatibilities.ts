import { callDeepSeek, extractJson, jsonResponse, readJsonBody, type AiEnv } from '../../_lib/ai';

export const onRequestPost = async (context: { request: Request; env: AiEnv }) => {
  const { request, env } = context;
  try {
    const body = await readJsonBody<{ brand?: string; series?: string; count?: number; language?: string }>(request);
    const brand = body.brand || 'all';
    const series = body.series || '';
    const count = Number(body.count || 4);
    const language = body.language === 'en' ? 'English' : 'Arabic';
    const systemPrompt = 'You are a master smartphone hardware repair engineer and database architect for the "LCD DALULE" application.\nYour goal is to generate 100% verified, accurate smartphone hardware compatibility clusters for mobile repair technicians.\nYou MUST output ONLY valid JSON without any conversational commentary or markdown exterior to the JSON.';
    const userPrompt = `Generate a dataset of ${count} smartphone models for brand "${brand}" ${series ? `focusing on series/models: "${series}"` : ''}.
CRITICAL COMPATIBILITY REQUIREMENT:
When two or more phone models share the EXACT SAME physical LCD screen, connector flex, and touch digitizer, give them the EXACT IDENTICAL 'lcdScreenCode' (e.g. 'UNI-X6515-LCD' or 'UNI-A15-LCD').
Similarly for 'icChipCode', 'batteryCode', and 'screenProtectorCode'.

Return a JSON array of objects with the following exact structure:
[
  {
    "id": "ds-unique-slug",
    "brandId": "${String(brand).toLowerCase()}",
    "modelName": "Full Model Name (e.g. Samsung Galaxy A15 4G)",
    "alternativeNames": "Alternative factory models (e.g. SM-A155F, SM-A155M)",
    "lcdScreenCode": "UNI-A155-LCD",
    "icChipCode": "S2MU106-IC",
    "batteryCode": "WT-S-N28",
    "screenProtectorCode": "A15-GLASS",
    "displayType": "Super AMOLED, 90Hz",
    "screenSize": "6.5 inches",
    "fpcPins": "34 Pins",
    "repairDifficulty": "Medium",
    "compatibleModelsSummary": "List of models sharing same screen",
    "repairTips": "Short practical technician advice in ${language}"
  }
]
Output ONLY valid JSON.`;
    const raw = await callDeepSeek(env, [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ], 0.2);
    const parsed = extractJson(raw);
    return jsonResponse({ success: true, models: Array.isArray(parsed) ? parsed : [parsed], provider: 'deepseek' });
  } catch (error: any) {
    return jsonResponse({ error: error?.message || 'Internal Server Error' }, 500);
  }
};
