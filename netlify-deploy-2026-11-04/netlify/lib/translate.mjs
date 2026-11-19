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

// Machine translation for the website's 繁中 switch: English → Traditional Chinese.
// Provider: DeepL (DEEPL_API_KEY) or Google Cloud Translation (GOOGLE_TRANSLATE_API_KEY), called over plain HTTPS.
// Every result is kept in Supabase (table site_translations) when the database is configured, plus in memory,
// so each English sentence is sent to the provider — and billed — only once, however many visitors see it.
import { createHash } from 'node:crypto';
import { env, translationProvider, backendStatus, supabaseFetch } from './core.mjs';

export const LIMITS = { texts: 50, textLength: 1000, totalLength: 12_000 };
const TARGET = 'zh-Hant';

// Background for the translator (DeepL uses it to pick wording; it is not translated or billed).
const CONTEXT = 'Website of GoldAge HK (Goldage Jewellery Limited), a Hong Kong B2B fine-jewellery manufacturer and wholesaler. '
  + 'The text is website menus, buttons, product names and product descriptions for trade buyers. Use Traditional Chinese as written in Hong Kong.';

// Names, references and amounts that must come back exactly as written.
const KEEP = /Goldage Jewellery Limited|GoldAge(?: HK)?|GA-[A-Z]{2}-[A-Z0-9]+|WhatsApp|\b\d{1,2}K\b|(?:HK|US)\$\s?[\d,]+(?:\.\d+)?/g;

const escapeMarkup = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodeMarkup = (text) => text.replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, (match, code) => {
  if (code[0] === '#') return String.fromCodePoint(code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1)));
  return ENTITIES[code.toLowerCase()] ?? match;
});
/** Escapes the text and wraps protected terms in the provider's "do not translate" markup. */
const protect = (text, open, close) => escapeMarkup(text).replace(KEEP, (term) => `${open}${term}${close}`);
/** Removes our markup again and turns entities back into characters. */
const unprotect = (text) => decodeMarkup(String(text ?? '').replace(/<\/?[a-z][^>]*>/gi, '')).replace(/\s+/g, ' ').trim();

/* ---------------------------------------------------------------- providers */
async function deepl(texts) {
  const key = env('DEEPL_API_KEY');
  const base = env('DEEPL_API_URL') || (key.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com');
  const response = await fetch(`${base.replace(/\/$/, '')}/v2/translate`, {
    method: 'POST',
    headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: texts.map((text) => protect(text, '<keep>', '</keep>')),
      source_lang: 'EN',
      target_lang: 'ZH-HANT',
      context: CONTEXT,
      tag_handling: 'xml',
      ignore_tags: ['keep'],
      preserve_formatting: true
    })
  });
  if (!response.ok) throw new Error(`DeepL ${response.status}: ${(await response.text()).slice(0, 200)}`);
  const data = await response.json();
  return (data.translations || []).map((item) => item?.text);
}

async function google(texts) {
  const url = new URL(env('GOOGLE_TRANSLATE_API_URL') || 'https://translation.googleapis.com/language/translate/v2');
  url.searchParams.set('key', env('GOOGLE_TRANSLATE_API_KEY'));
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      q: texts.map((text) => protect(text, '<span class="notranslate">', '</span>')),
      source: 'en',
      target: 'zh-TW',   // Google's code for Traditional Chinese
      format: 'html'
    })
  });
  if (!response.ok) throw new Error(`Google Translate ${response.status}: ${(await response.text()).slice(0, 200)}`);
  const data = await response.json();
  return (data?.data?.translations || []).map((item) => item?.translatedText);
}

/* ---------------------------------------------------------------- shared cache */
const memory = new Map();
const MEMORY_LIMIT = 5000;
const remember = (english, chinese) => { if (memory.size >= MEMORY_LIMIT) memory.clear(); memory.set(english, chinese); };
const cacheId = (english) => createHash('sha256').update(`${TARGET}\n${english}`).digest('hex');

async function readCache(texts) {
  const ids = new Map(texts.map((text) => [cacheId(text), text]));
  const response = await supabaseFetch(`/rest/v1/site_translations?select=id,translated_text&id=in.(${[...ids.keys()].join(',')})`, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`cache read failed (${response.status}): ${(await response.text()).slice(0, 200)}`);
  const rows = await response.json();
  const found = new Map();
  for (const row of Array.isArray(rows) ? rows : []) if (ids.has(row?.id) && typeof row.translated_text === 'string') found.set(ids.get(row.id), row.translated_text);
  return found;
}

async function writeCache(rows) {
  const response = await supabaseFetch('/rest/v1/site_translations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify(rows)
  });
  if (!response.ok) throw new Error(`cache write failed (${response.status}): ${(await response.text()).slice(0, 200)}`);
}

/**
 * Translates English website text to Traditional Chinese. Returns { english: chinese } for every text that
 * could be translated. Throws only if the provider itself fails.
 */
export async function translateTexts(texts) {
  const result = {};
  let missing = [];
  for (const text of texts) {
    if (memory.has(text)) result[text] = memory.get(text);
    else missing.push(text);
  }
  const useDatabase = backendStatus().storage;

  if (missing.length && useDatabase) {
    try {
      const cached = await readCache(missing);
      cached.forEach((chinese, english) => { result[english] = chinese; remember(english, chinese); });
      missing = missing.filter((text) => !cached.has(text));
    } catch (error) {
      console.error('[goldage] translation cache:', error.message);
    }
  }
  if (!missing.length) return result;

  const provider = translationProvider();
  const outputs = provider === 'deepl' ? await deepl(missing) : await google(missing);
  const fresh = [];
  missing.forEach((english, index) => {
    const chinese = unprotect(outputs[index]);
    if (!chinese || /[<>]/.test(chinese)) return;
    result[english] = chinese;
    remember(english, chinese);
    fresh.push({ id: cacheId(english), target_lang: TARGET, source_text: english, translated_text: chinese, provider });
  });
  if (fresh.length && useDatabase) {
    try { await writeCache(fresh); } catch (error) { console.error('[goldage] translation cache:', error.message); }
  }
  return result;
}
