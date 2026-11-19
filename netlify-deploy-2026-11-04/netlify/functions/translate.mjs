/*

    ____   ___   _      ____      _      ____  _____
   / ___| / _ \ | |    |  _ \    / \    / ___|| ____|
  | |  _ | | | || |    | | | |  / _ \  | |  _ |  _|
  | |_| || |_| || |___ | |_| | / ___ \ | |_| || |___
   \____| \___/ |_____||____/ /_/   \_\ \____||_____|
                            /\
                            \/
  Goldage Jewellery Limited
  Hong Kong fine jewellery, made for trade

  Developer: Prinseyy

*/

// POST /api/translate — English website text → Traditional Chinese for the 繁中 switch (used by i18n.js).
// Body: { target: "zh-Hant", texts: ["Add to RFQ", …] } → { ok: true, translations: { "Add to RFQ": "加入詢價清單", … } }
// Needs DEEPL_API_KEY or GOOGLE_TRANSLATE_API_KEY (see SETUP-BACKEND.md); without one it answers 503 and the
// site keeps any untranslated text in English.
import { json, sameOrigin, readJson, translationProvider } from '../lib/core.mjs';
import { translateTexts, LIMITS } from '../lib/translate.mjs';

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!sameOrigin(req)) return json(403, { error: 'forbidden' });
  if (!translationProvider()) return json(503, { error: 'not_configured' });

  let body;
  try { body = await readJson(req, 64_000); }
  catch (error) { return json(error.status === 413 ? 413 : 400, { error: 'bad_request' }); }

  if (body.target !== 'zh-Hant') return json(400, { error: 'unsupported_language' });
  const texts = Array.isArray(body.texts)
    ? [...new Set(body.texts.filter((text) => typeof text === 'string').map((text) => text.replace(CONTROL_CHARS, '').trim()).filter(Boolean))]
    : [];
  const total = texts.reduce((sum, text) => sum + text.length, 0);
  if (!texts.length || texts.length > LIMITS.texts || total > LIMITS.totalLength || texts.some((text) => text.length > LIMITS.textLength)) {
    return json(400, { error: 'bad_request' });
  }
  // Only English text with a real word in it is worth a provider call (not prices, codes or text that is already
  // Chinese); emails and links are never website wording.
  const translatable = texts.filter((text) => /\b(?=[A-Za-z]*[a-z])[A-Za-z]{3,}\b/.test(text)
    && !/[　-〿㐀-鿿豈-﫿＀-￯]/.test(text)
    && !/@|https?:|www\./i.test(text));

  try {
    return json(200, { ok: true, translations: translatable.length ? await translateTexts(translatable) : {} });
  } catch (error) {
    console.error('[goldage] translation failed:', error.message);
    return json(502, { error: 'translation_failed' });
  }
};

export const config = { path: '/api/translate' };
