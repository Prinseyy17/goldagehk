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

// GoldAge site-wide language support: English ⇄ Traditional Chinese (繁中).
// Loaded on every page, right after i18n-saved.js. English is the source of truth: write and edit text in
// English only. In 繁中 mode each piece of text is looked up in the saved translations (i18n-saved.js); anything
// not there is translated automatically by the site's /api/translate endpoint (DeepL or Google, set up on the
// server, see SETUP-BACKEND.md) and remembered, so new or changed English text never needs a manual translation.
// Content that scripts add later (dialogs, tables, messages) is handled the same way. The language choice is
// remembered per browser.
(function (root) {
  'use strict';
  const STORAGE_KEY = 'goldage-language';
  const ATTRIBUTES = ['placeholder', 'aria-label', 'title', 'label'];
  const SKIP = 'script, style, textarea, noscript, title, [data-no-translate]';   // <title> is handled via document.title

  // Saved wording first (it wins over the API). A prototype-free object, so text such as "constructor" is safe.
  const dictionary = Object.assign(Object.create(null), root.GoldAgeZhSaved || {});

  /* ---------------------------------------------------------------- state */
  const readLanguage = () => { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } };
  let language = readLanguage() === 'zh-Hant' ? 'zh-Hant' : 'en';
  const originalText = new WeakMap();   // text node -> English source
  const originalAttrs = new WeakMap();  // element -> { attribute: English source }
  const written = new WeakMap();        // node -> value this engine last wrote (to ignore our own mutations)
  const writtenAttrs = new WeakMap();
  const originalTitle = document.title;

  const isZh = () => language === 'zh-Hant';

  /* ---------------------------------------------------------------- automatic translation (API) */
  // Text with no saved translation is sent to /api/translate the first time it is shown in 繁中, in batches.
  // Results are remembered in this browser and on the server, so each sentence is translated (and paid for)
  // once. When the API is unavailable (opened from disk, drag-and-drop deploy, no translation key set up yet)
  // that text simply stays in English.
  const API_URL = '/api/translate';
  const AUTO_STORE = 'goldage-zh-auto-v1';
  const AUTO_MAX_ENTRIES = 4000;
  const BATCH_SIZE = 50;
  const PARALLEL_BATCHES = 3;
  const auto = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(AUTO_STORE) || '{}');
      return Object.assign(Object.create(null), saved && typeof saved === 'object' ? saved : {});
    } catch { return Object.create(null); }
  })();
  for (const english of Object.keys(auto)) {
    if (typeof auto[english] !== 'string') delete auto[english];
    else if (!(english in dictionary)) dictionary[english] = auto[english];
  }
  const pending = new Set();
  const unavailable = new Set();      // text the API could not translate during this page view
  let api = location.protocol === 'file:' ? 'off' : 'unknown';   // 'unknown' → 'on' | 'off'
  let flushTimer = 0;
  let flushing = false;

  // Only the website's own English wording leaves the browser. Never sent: text that is already Chinese, text
  // without a real word in it (prices, codes, references, "0.45 ct × 150", "1 USD = 7.80 HKD"), emails, links,
  // phone numbers, and anything inside [data-no-translate] (visitor-typed values are marked that way).
  const CJK = /[　-〿㐀-鿿豈-﫿＀-￯]/;
  const REAL_WORD = /\b(?=[A-Za-z]*[a-z])[A-Za-z]{3,}\b/;
  function worthTranslating(text) {
    return text.length <= 1000
      && REAL_WORD.test(text)
      && !CJK.test(text)
      && !/@|https?:|www\./i.test(text)
      && !/\d{7,}/.test(text.replace(/[\s()+-]/g, ''));
  }

  /**
   * Queues the untranslated parts of an English text for the API. Text listed in i18n-saved.js is never sent,
   * including entries whose Chinese is the same as the English (that is how text is kept in English on purpose).
   */
  function need(english, element) {
    if (!isZh() || api === 'off' || !english || english in dictionary) return;
    if (element && element.closest('[data-no-api]')) return;
    const parts = english.includes(' · ') ? english.split(' · ') : [english];
    for (const part of parts) {
      const text = part.trim();
      if (text && !(text in dictionary) && !unavailable.has(text) && !pending.has(text) && tr(text) === text && worthTranslating(text)) pending.add(text);
    }
    if (pending.size && !flushing) { clearTimeout(flushTimer); flushTimer = setTimeout(flush, 120); }
  }

  async function apiAvailable() {
    try {
      if (root.GoldAgeBackend) return Boolean((await root.GoldAgeBackend.status()).translate);
      const response = await fetch('/api/health', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok || !(response.headers.get('content-type') || '').includes('json')) return false;
      return Boolean((await response.json()).translate);
    } catch { return false; }
  }

  async function requestBatch(texts) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ target: 'zh-Hant', texts })
      });
      const data = await response.json().catch(() => null);
      if (response.ok && data && data.translations && typeof data.translations === 'object') {
        texts.forEach((text) => { if (typeof data.translations[text] !== 'string') unavailable.add(text); });
        return data.translations;
      }
      if (response.status !== 400) api = 'off';   // missing, not configured, over quota or down: stop for this page view
    } catch { api = 'off'; }
    texts.forEach((text) => unavailable.add(text));
    return {};
  }

  async function flush() {
    if (flushing || !pending.size) return;
    flushing = true;
    try {
      if (api === 'unknown') api = (await apiAvailable()) ? 'on' : 'off';
      while (api === 'on' && pending.size) {
        const batches = [];
        for (let i = 0; i < PARALLEL_BATCHES && pending.size; i += 1) {
          const batch = [...pending].slice(0, BATCH_SIZE);
          batch.forEach((text) => pending.delete(text));
          batches.push(batch);
        }
        learn(Object.assign({}, ...(await Promise.all(batches.map(requestBatch)))));
      }
    } finally {
      flushing = false;
      if (api === 'off') pending.clear();
    }
  }

  /** Adds API results to the dictionary, remembers them in this browser and re-translates the page. */
  function learn(found) {
    let added = 0;
    for (const [english, chinese] of Object.entries(found)) {
      if (typeof chinese !== 'string' || !chinese.trim() || english in dictionary) continue;
      if (/[<>]/.test(chinese) && !/[<>]/.test(english)) continue;   // never accept markup
      dictionary[english] = chinese;
      auto[english] = chinese;
      added += 1;
    }
    if (!added) return;
    try {
      const keys = Object.keys(auto);
      keys.slice(0, Math.max(0, keys.length - AUTO_MAX_ENTRIES)).forEach((key) => { delete auto[key]; });
      localStorage.setItem(AUTO_STORE, JSON.stringify(auto));
    } catch { /* storage full or blocked: the translations still apply for this page view */ }
    cache.clear();
    if (isZh()) apply(document);
    document.dispatchEvent(new CustomEvent('goldage:translations-added', { detail: { count: added } }));
  }

  /* ---------------------------------------------------------------- patterns for repeating text */
  // Text that repeats with a changing name or number (product labels, counts, job-card notes) is translated
  // by rule instead of one dictionary entry per variant. tr() translates the variable parts.
  const CATEGORY = { ring: '戒指', necklace: '頸鏈', bracelet: '手鏈', bangle: '手鐲', earring: '耳環', earrings: '耳環', pendant: '吊墜' };
  const METAL_COLOUR = { Yellow: '黃金', White: '白金', Rose: '玫瑰金' };
  const PATTERNS = [
    [/^(\d+) designs?$/, (m, n) => `${n} 款設計`],
    [/^(\d+)(?:–(\d+))? of (\d+)$/, (m, a, b, n) => `第 ${b ? `${a}–${b}` : a} 款，共 ${n} 款`],
    [/^(\d+) pieces?$/, (m, n) => `${n} 件`],
    [/^RFQ basket, (\d+) units$/, (m, n) => `詢價清單，共 ${n} 件`],
    [/^(\d+K) (Yellow|White|Rose) Gold$/, (m, k, c) => `${k} ${METAL_COLOUR[c]}`],
    [/^(\d+K) Gold$/, (m, k) => `${k} 金`],
    [/^(.+) \/ (.+)$/, (m, a, b) => { const A = tr(a), B = tr(b); return A !== a && B !== b ? `${A} / ${B}` : null; }],
    [/^Angle (\d+)$/, (m, n) => `角度 ${n}`],
    [/^Job card (\d+)$/, (m, n) => `工單 ${n}`],
    [/^Design reference (\d+)$/, (m, n) => `設計參考 ${n}`],
    [/^Manufacturing job (.+)$/, (m, n) => `生產工單 ${n}`],
    [/^Recorded metal weight: ([\d.]+) g$/, (m, w) => `金屬重量記錄：${w} 克`],
    [/^Reference size: (.+)$/, (m, s) => `參考尺寸：${tr(s)}`],
    [/^([\d.]+) ct diamond$/, (m, c) => `鑽石 ${c} 克拉`],
    [/^([\d.]+) ct colou?r$/, (m, c) => `彩寶 ${c} 克拉`],
    [/^(.+) (ring|necklace|bracelet|bangle|earrings?|pendant) from the Manufacturing Images job-card archive\.$/,
      (m, metal, cat) => `${tr(metal)}${CATEGORY[cat]}，取自生產工單圖像檔案。`],
    [/^Produced as (.+?), with a recorded metal weight of ([\d.]+) g\.(?: The recorded stone weight is ([\d.]+) ct\.)? Reference photography and job-card values are retained for buyer quotation review\.$/,
      (m, metal, w, ct) => `以 ${tr(metal)}製作，金屬重量記錄為 ${w} 克。${ct ? `寶石重量記錄為 ${ct} 克拉。` : ''}參考照片及工單數值保留作買家報價審核之用。`],
    [/^(.+) manufacturing reference from job (.+)\.$/, (m, name, job) => (known(name) ? `${known(name)}，生產工單 ${job} 參考圖` : null)],
    [/^(Ring|Necklace|Bracelet|Bangle|Earring|Pendant) SKUs$/, (m, c) => `${CATEGORY[c.toLowerCase()]}款式`],
    [/^(Previous|Next) (ring|necklace|bracelet|bangle|earring|pendant) designs$/, (m, dir, c) => `${dir === 'Previous' ? '上一組' : '下一組'}${CATEGORY[c]}設計`],
    [/^(Ring|Necklace|Bracelet|Bangle|Earring|Pendant) designs$/, (m, c) => `${CATEGORY[c.toLowerCase()]}設計`],
    [/^View (.+), (GA-[A-Z]{2}-[A-Z0-9]+)$/, (m, name, sku) => (known(name) ? `查看${known(name)}（${sku}）` : null)],
    [/^View details for (.+)$/, (m, name) => (known(name) ? `查看${known(name)}詳情` : null)],
    [/^Shortlist (.+)$/, (m, name) => (known(name) ? `收藏${known(name)}` : null)],
    [/^Remove (.+) from shortlist$/, (m, name) => (known(name) ? `從收藏清單移除${known(name)}` : null)],
    [/^Remove (.+)$/, (m, name) => (known(name) ? `移除${known(name)}` : null)],
    // Product configurator and RFQ basket summaries. Sizes the buyer types are shown as typed, never sent.
    [/^(Ring size|Bracelet length|Bangle size|Necklace length):? (.+)$/, (m, label, value) => `${tr(label)}：${value}`],
    [/^US ring size ([\d.]+)$/, (m, n) => `美國戒指尺寸 ${n}`],
    [/^(Metal|Shape|Weight|Source|Quality|Colorstone|Packaging):? (.+)$/, (m, label, value) => {
      const translated = tr(value);
      return translated !== value || !/[a-z]{3}/i.test(value) ? `${tr(label)}：${translated}` : null;
    }],
    [/^Quantities for (.+) by metal purity, gemstone variant and size$/, (m, name) => (known(name) ? `${known(name)}：按金屬成色、寶石選項及尺寸填寫數量` : null)],
    [/^(.+) order matrix$/, (m, name) => (known(name) ? `${known(name)}訂單表` : null)],
    [/^(US [\d.]+|Standard|Pair|Qty|[\d.]+ (?:in|cm)) quantity$/, (m, size) => `${tr(size)} 數量`],
    [/^View (.+)$/, (m, name) => (dictionary[name] ? `查看${dictionary[name]}` : null)],
    [/^Request (\S+) sent to GoldAge’s manufacturing team\. (.+)$/, (m, ref, rest) => `申請 ${ref} 已發送至 GoldAge 製造團隊。${tr(rest)}`],
    [/^Batch RFQ (\S+) sent to GoldAge\. (.+)$/, (m, ref, rest) => `批量詢價 ${ref} 已發送至 GoldAge。${tr(rest)}`],
    [/^Please check: (.+)\.$/, (m, fields) => `請檢查：${fields}。`]
  ];
  const known = (name) => dictionary[name] || null;
  const cache = new Map();
  function tr(english) {
    if (dictionary[english]) return dictionary[english];
    if (cache.has(english)) return cache.get(english);
    let result = english;
    for (const [pattern, build] of PATTERNS) {
      const match = english.match(pattern);
      if (!match) continue;
      const built = build(...match);
      if (built) { result = built; break; }
    }
    // "Golden tone · Diamond", "01 · RING", "GA-RG-1001 · <product name>": translate each part.
    if (result === english && english.includes(' · ')) {
      const parts = english.split(' · ');
      const translated = parts.map(tr);
      if (translated.some((part, i) => part !== parts[i])) result = translated.join(' · ');
    }
    cache.set(english, result);
    return result;
  }
  const t = (english) => (isZh() ? tr(english) : english);
  /** t() with {placeholders}: format('Request {ref} sent.', { ref }) */
  const format = (english, values = {}) => t(english).replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));

  /* ---------------------------------------------------------------- translating nodes */
  function translateTextNode(node) {
    if (!/\S/.test(node.nodeValue || '') || node.parentElement?.closest(SKIP)) return;
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const source = originalText.get(node);
    const key = source.trim();
    // An <option> without a value attribute submits its visible text. Pin the English text as its value
    // first, so forms and scripts keep receiving the same values whichever language is shown.
    const option = node.parentElement;
    if (option && option.tagName === 'OPTION' && !option.hasAttribute('value')) option.setAttribute('value', key);
    const leading = source.match(/^\s*/)[0];
    const trailing = source.match(/\s*$/)[0];
    const next = `${leading}${t(key)}${trailing}`;
    if (node.nodeValue !== next) { written.set(node, next); node.nodeValue = next; }
    need(key, node.parentElement);
  }

  function translateAttributes(element) {
    if (element.closest(SKIP)) return;
    const originals = originalAttrs.get(element) || {};
    const wrote = writtenAttrs.get(element) || {};
    for (const attribute of ATTRIBUTES) {
      if (!element.hasAttribute(attribute)) continue;
      if (!(attribute in originals)) originals[attribute] = element.getAttribute(attribute);
      const next = t(originals[attribute]);
      if (element.getAttribute(attribute) !== next) { wrote[attribute] = next; element.setAttribute(attribute, next); }
      need(originals[attribute].trim(), element);
    }
    originalAttrs.set(element, originals);
    writtenAttrs.set(element, wrote);
  }

  function apply(rootNode = document) {
    document.documentElement.lang = language;
    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(translateTextNode);
    const selector = ATTRIBUTES.map((a) => `[${a}]`).join(',');
    const elements = [...(rootNode.querySelectorAll?.(selector) || [])];
    if (rootNode instanceof Element && rootNode.matches(selector)) elements.unshift(rootNode);
    elements.forEach(translateAttributes);
    if (rootNode === document || rootNode === document.documentElement || rootNode === document.body) { document.title = t(originalTitle); need(originalTitle.trim()); }
    syncToggles();
  }

  function syncToggles() {
    document.querySelectorAll('[data-language]').forEach((button) => {
      const label = isZh() ? 'EN' : '繁中';
      const aria = isZh() ? 'Switch to English' : 'Switch to Traditional Chinese';
      if (button.textContent !== label) { button.textContent = label; }
      writtenAttrs.set(button, { ...(writtenAttrs.get(button) || {}), 'aria-label': aria });
      originalAttrs.set(button, { ...(originalAttrs.get(button) || {}), 'aria-label': aria });
      button.setAttribute('aria-label', aria);
    });
  }

  function setLanguage(next) {
    language = next === 'zh-Hant' ? 'zh-Hant' : 'en';
    try { localStorage.setItem(STORAGE_KEY, language); } catch { /* storage unavailable */ }
    apply(document);
    document.dispatchEvent(new CustomEvent('goldage:language-change', { detail: { language } }));
  }

  /* ---------------------------------------------------------------- legal pages: Chinese summaries */
  // Each legal section has an English text plus a "中文：" summary. In 繁中 mode the page shows the summaries,
  // so the English paragraphs they stand in for (hidden in 繁中) are never sent for machine translation.
  function markLegalSummaries() {
    document.querySelectorAll('.legal-section p').forEach((p) => {
      if (/^\s*中文：/.test(p.firstElementChild?.textContent || '')) { p.classList.add('legal-zh'); p.closest('.legal-section')?.classList.add('has-zh'); }
    });
    document.querySelectorAll('.legal-section.has-zh > :not(h2):not(h3):not(.legal-zh)').forEach((element) => element.setAttribute('data-no-api', ''));
  }

  /* ---------------------------------------------------------------- content added or changed later */
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'characterData') {
        const node = record.target;
        if (written.get(node) === node.nodeValue) continue;           // our own write
        originalText.set(node, node.nodeValue);                        // a script changed the English source
        if (isZh()) translateTextNode(node);
      } else if (record.type === 'attributes') {
        const element = record.target;
        const value = element.getAttribute(record.attributeName);
        if ((writtenAttrs.get(element) || {})[record.attributeName] === value) continue;
        const originals = originalAttrs.get(element) || {};
        if (value === null) delete originals[record.attributeName]; else originals[record.attributeName] = value;
        originalAttrs.set(element, originals);
        if (isZh() && value !== null) translateAttributes(element);
      } else if (isZh()) {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) translateTextNode(node);
          else if (node.nodeType === Node.ELEMENT_NODE) apply(node);
        });
      }
    }
  });

  document.addEventListener('click', (event) => {
    const toggle = event.target instanceof Element ? event.target.closest('[data-language]') : null;
    if (!toggle) return;
    event.preventDefault();
    setLanguage(isZh() ? 'en' : 'zh-Hant');
  });

  function start() {
    markLegalSummaries();
    apply(document);
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();

  root.GoldAgeI18n = Object.freeze({
    t, format, apply, setLanguage, dictionary,
    language: () => language,
    add: (entries) => { Object.assign(dictionary, entries); cache.clear(); },
    zh: (english) => dictionary[english] || '',
    /** 'unknown' until 繁中 first needs the translation API, then 'on' or 'off' for this page view. */
    apiState: () => api,
    flush
  });
})(window);
