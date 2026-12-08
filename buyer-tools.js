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

// Loaded as a classic script (works when index.html is opened straight from disk); wrapped to keep names private.
// Starts once the catalogue is ready (catalogue-loader.js), right after script.js.
(window.GoldAgeCatalogueReady || Promise.resolve()).then(() => {
'use strict';
// GoldAge buyer tools — instant search palette, shareable product links, shortlist & compare.
// Builds on window.GoldAgeCatalogue (script.js). Shortlists and history are stored in this browser only.

const api = window.GoldAgeCatalogue;
if (api) initBuyerTools(api);

function initBuyerTools(api) {
  'use strict';

  /* ------------------------------------------------------------------ helpers */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = api.escapeHtml;
  const MAX_SHORTLIST = 30;
  const SKU_HASH = /^#(GA-[A-Z]{2}-[A-Z0-9]+)$/i;
  const SHORTLIST_HASH = /^#shortlist=([A-Z0-9,-]+)$/i;
  const CATEGORIES = [['All', 'All'], ['Ring', 'Rings'], ['Necklace', 'Necklaces'], ['Bracelet', 'Bracelets'], ['Bangle', 'Bangles'], ['Earring', 'Earrings'], ['Pendant', 'Pendants']];
  const HEART_SVG = '<svg class="ga-heart-svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12 20.6s-7.3-4.4-9.3-8.9C1.3 8.4 3.3 4.6 7 4.6c2 0 3.5 1 5 2.9 1.5-1.9 3-2.9 5-2.9 3.7 0 5.7 3.8 4.3 7.1-2 4.5-9.3 8.9-9.3 8.9z"/></svg>';

  const store = (() => {
    const memory = new Map();
    return {
      get(key, fallback) {
        try { const raw = localStorage.getItem(key); if (raw !== null) return JSON.parse(raw); } catch { /* storage unavailable */ }
        return memory.has(key) ? memory.get(key) : fallback;
      },
      set(key, value) {
        memory.set(key, value);
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
      }
    };
  })();

  const validSkus = (list) => [...new Set((Array.isArray(list) ? list : []).map((sku) => String(sku).toUpperCase()))].filter((sku) => api.productBySku(sku));
  const baseUrl = () => `${location.pathname}${location.search}`;
  const absoluteUrl = (hash) => `${location.origin}${location.pathname}${hash}`;
  const skuFromHash = (hash = location.hash) => { const match = hash.match(SKU_HASH); return match && api.productBySku(match[1].toUpperCase()) ? match[1].toUpperCase() : null; };
  const sharedFromHash = (hash = location.hash) => { const match = hash.match(SHORTLIST_HASH); return match ? validSkus(match[1].split(',')).slice(0, MAX_SHORTLIST) : null; };
  const safeReplace = (state, url) => { try { history.replaceState(state, '', url); } catch { /* opaque-origin previews */ } };
  const safePush = (state, url) => { try { history.pushState(state, '', url); return true; } catch { return false; } };
  const localize = (root) => api.applyLanguage(root);
  const openModal = (dialog) => { if (!dialog.open) dialog.showModal(); document.body.classList.add('modal-open'); };
  const wireDialog = (dialog) => {
    dialog.addEventListener('click', (event) => { if (event.target === dialog) api.closeDialog(dialog); });
    dialog.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open'); });
  };

  api.addTranslations({
    'Search the catalogue': '搜尋產品目錄', 'Search designs, SKUs, stones or job numbers': '搜尋設計、編號、寶石或工單號碼',
    'Rings': '戒指', 'Necklaces': '頸鏈', 'Bracelets': '手鏈', 'Earrings': '耳環', 'Filter by category': '按類別篩選',
    'Designs': '設計', 'Jump to': '前往', 'Recently viewed': '最近瀏覽', 'Signature designs': '精選設計', 'Search results': '搜尋結果',
    'Navigate': '移動', 'Open': '開啟', 'No designs match that search.': '沒有符合的設計。', 'Try a SKU, job number, stone or category.': '請嘗試編號、工單號碼、寶石或類別。',
    'Manufacturing capabilities': '製造能力', 'Custom & OEM development': '訂製及代工開發', 'Jewellery price estimator': '珠寶價格估算',
    'Bulk-order matrix': '批量訂單表', 'Apply for buyer access': '申請買家權限', 'Book a buyer appointment': '預約買家會面',
    'Buyer questions (Q&A)': '買家問答', 'Trade services': '貿易服務', 'RFQ basket': '詢價清單', 'Your shortlist': '我的收藏清單', 'WhatsApp GoldAge': 'WhatsApp 聯絡 GoldAge', 'About GoldAge': '關於 GoldAge',
    'Add to shortlist': '加入收藏清單', 'Shortlisted': '已收藏', 'Share link': '分享連結', 'Link copied ✓': '已複製連結 ✓', 'Shortlist': '收藏清單',
    'Buyer tools': '買家工具', 'List': '列表', 'Compare': '比較', 'designs saved on this browser': '款設計已儲存於此瀏覽器', 'designs in this shared shortlist': '款設計在此分享清單中',
    'Add all to RFQ basket →': '全部加入詢價清單 →', 'Copy shortlist link': '複製清單連結', 'Download CSV': '下載 CSV', 'Clear shortlist': '清除清單',
    'Highlight differences': '標示差異', 'Shared shortlist': '分享的收藏清單', 'Save to my shortlist': '儲存至我的清單', 'Saved to your shortlist ✓': '已儲存至你的清單 ✓',
    'Your shortlist is empty.': '你的收藏清單是空的。', 'Tap the heart on any design to save it here, then compare designs side by side.': '點擊任何設計上的心形圖示即可儲存，並並排比較設計。',
    'Browse designs →': '瀏覽設計 →', 'View': '查看', 'Remove': '移除', 'Design': '設計', 'Reference': '編號', 'Category': '類別', 'Appearance': '外觀', 'Theme': '主題',
    'Metal (as produced)': '金屬（生產記錄）', 'Gold weight': '金重', 'Diamond weight': '鑽石重量', 'Colorstone weight': '彩寶重量', 'Reference size': '參考尺寸',
    'Indicative price · 18K': '參考價格 · 18K', 'Minimum order': '最低訂量', 'Lead time': '交貨期', 'Photo': '相片', 'None': '沒有', 'No minimum': '不設最低訂量', 'Request a quotation': '索取報價',
    'Added to shortlist': '已加入收藏清單', 'Removed from shortlist': '已從收藏清單移除', 'Shortlist link copied ✓': '已複製清單連結 ✓', 'Shortlist cleared.': '清單已清除。',
    'Search designs': '搜尋設計', 'Open shortlist': '開啟收藏清單', 'Open RFQ basket': '開啟詢價清單', 'Close search': '關閉搜尋', 'Shortlist view': '清單檢視',
    'Copy this link:': '請複製此連結：', 'designs': '款設計', 'design': '款設計', 'Shortlist is full (30 designs). Remove one to add another.': '收藏清單已滿（30 款）。請先移除一款。',
    'Share as catalogue': '以目錄形式分享',
    'A page with just these designs, to send to a buyer. Anyone with the link can open it.': '一個只列出這些設計的頁面，可傳送給買家。任何持有連結的人均可開啟。',
    'Catalogue title': '目錄標題', 'Prepared for': '專為', '(optional)': '（選填）',
    'e.g. Bridal rings, spring 2027': '例如：2027 年春季婚戒', 'e.g. company name': '例如：公司名稱',
    'Show indicative prices': '顯示參考價格', 'Copy catalogue link': '複製目錄連結', 'Preview ↗': '預覽 ↗',
    'Catalogue link copied ✓': '已複製目錄連結 ✓'
  });

  /* ------------------------------------------------------------------ toast */
  const toast = document.createElement('div');
  toast.className = 'ga-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  const canPopover = typeof toast.showPopover === 'function';
  if (canPopover) toast.setAttribute('popover', 'manual');
  document.body.append(toast);
  let toastTimer = 0;
  function showToast(message, detail = '') {
    toast.innerHTML = `<span class="ga-toast-mark" aria-hidden="true">${HEART_SVG}</span><span><strong>${esc(message)}</strong>${detail ? `<small>${esc(detail)}</small>` : ''}</span>`;
    localize(toast);
    if (canPopover) { try { toast.hidePopover(); } catch { /* not shown */ } try { toast.showPopover(); } catch { /* unsupported */ } }
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      if (canPopover) setTimeout(() => { try { toast.hidePopover(); } catch { /* already hidden */ } }, 220);
    }, 2800);
  }

  /* ------------------------------------------------------------------ clipboard & sharing */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
    const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    field.className = 'ga-copy-buffer';
    (document.querySelector('dialog[open]') || document.body).append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    field.remove();
    return copied;
  }

  async function shareProduct(sku, button) {
    const product = api.productBySku(sku);
    if (!product) return;
    const url = absoluteUrl(`#${sku}`);
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (touch && typeof navigator.share === 'function') {
      try { await navigator.share({ title: `${product.name} · GoldAge HK`, text: `${product.name} (${sku}) — GoldAge HK trade catalogue`, url }); return; }
      catch (error) { if (error?.name === 'AbortError') return; }
    }
    const label = button?.querySelector('[data-label]');
    if (await copyText(url)) {
      if (label) { label.textContent = 'Link copied ✓'; localize(label); setTimeout(() => { label.textContent = 'Share link'; localize(label); }, 2200); }
      return;
    }
    // Clipboard blocked: show the link in a selectable field so it can be copied by hand.
    const host = button?.closest('.ga-product-tools');
    if (!host) return;
    let field = host.querySelector('.ga-share-field');
    if (!field) {
      field = Object.assign(document.createElement('input'), { type: 'text', readOnly: true, className: 'ga-share-field' });
      field.setAttribute('aria-label', 'Product link');
      host.append(field);
    }
    field.value = url;
    field.focus();
    field.select();
  }

  /* ------------------------------------------------------------------ shortlist state */
  let shortlist = validSkus(store.get('goldage-shortlist', [])).slice(0, MAX_SHORTLIST);
  const isShortlisted = (sku) => shortlist.includes(sku);

  function setShortlist(next) {
    shortlist = validSkus(next).slice(0, MAX_SHORTLIST);
    store.set('goldage-shortlist', shortlist);
    syncShortlistUi();
  }

  function toggleShortlist(sku) {
    const product = api.productBySku(sku);
    if (!product) return;
    if (isShortlisted(sku)) {
      setShortlist(shortlist.filter((item) => item !== sku));
      showToast('Removed from shortlist', product.name);
    } else if (shortlist.length >= MAX_SHORTLIST) {
      showToast('Shortlist is full (30 designs). Remove one to add another.');
    } else {
      setShortlist([...shortlist, sku]);
      showToast('Added to shortlist', product.name);
    }
  }

  function syncShortlistUi() {
    $$('[data-shortlist-toggle]').forEach((button) => {
      const on = isShortlisted(button.dataset.shortlistToggle);
      button.setAttribute('aria-pressed', String(on));
      const label = button.querySelector('[data-label]');
      if (label) { label.textContent = on ? 'Shortlisted' : 'Add to shortlist'; localize(label); }
    });
    $$('[data-shortlist-count]').forEach((node) => { node.textContent = String(shortlist.length); });
    syncDock();
    if (shortlistDialog.open && !shortlistView.shared) renderShortlist();
  }

  /* ------------------------------------------------------------------ hearts on catalogue cards */
  function decorateCards() {
    $$('.ga-sku-card[data-sku]').forEach((card) => {
      if (card.querySelector('.ga-heart')) return;
      const product = api.productBySku(card.dataset.sku);
      if (!product) return;
      const heart = document.createElement('button');
      heart.type = 'button';
      heart.className = 'ga-heart';
      heart.dataset.shortlistToggle = product.sku;
      heart.setAttribute('aria-pressed', String(isShortlisted(product.sku)));
      heart.setAttribute('aria-label', `Shortlist ${product.name}`);
      heart.title = 'Add to shortlist';
      heart.innerHTML = HEART_SVG;
      card.append(heart);
    });
  }

  /* ------------------------------------------------------------------ product dialog: shortlist + share */
  const productModal = $('#product-modal');
  let currentProductSku = null;

  function decorateProductModal(sku) {
    const summary = productModal?.querySelector('.product-summary');
    if (!summary || summary.querySelector('.ga-product-tools')) return;
    const tools = document.createElement('div');
    tools.className = 'ga-product-tools';
    tools.innerHTML = `
      <button type="button" class="ga-tool-button" data-shortlist-toggle="${esc(sku)}" aria-pressed="${isShortlisted(sku)}">${HEART_SVG}<span data-label>${isShortlisted(sku) ? 'Shortlisted' : 'Add to shortlist'}</span></button>
      <button type="button" class="ga-tool-button" data-share-product="${esc(sku)}"><span class="ga-tool-glyph" aria-hidden="true">↗</span><span data-label>Share link</span></button>`;
    const anchor = summary.querySelector('.product-description');
    if (anchor) anchor.before(tools); else summary.append(tools);
    localize(tools);
  }

  function rememberRecent(sku) {
    const recent = validSkus(store.get('goldage-recent', [])).filter((item) => item !== sku);
    store.set('goldage-recent', [sku, ...recent].slice(0, 8));
  }

  document.addEventListener('goldage:product-shown', (event) => {
    const sku = event.detail?.sku;
    if (!sku) return;
    currentProductSku = sku;
    rememberRecent(sku);
    decorateProductModal(sku);
    const url = `${baseUrl()}#${sku}`;
    if (skuFromHash()) safeReplace({ ...(history.state || {}), goldageProduct: sku }, url);
    else safePush({ goldageProduct: sku, pushed: true }, url);
  });

  productModal?.addEventListener('close', () => {
    currentProductSku = null;
    if (!skuFromHash()) return;
    if (history.state?.pushed) history.back();
    else safeReplace(null, baseUrl());
  });

  window.addEventListener('popstate', () => {
    const sku = skuFromHash();
    if (sku) { if (!productModal.open || currentProductSku !== sku) api.showProduct(sku); return; }
    if (productModal?.open) api.closeDialog(productModal);
    const shared = sharedFromHash();
    if (shared?.length) openShortlist({ shared });
  });

  /* ------------------------------------------------------------------ search palette */
  const PAGES = [
    { label: 'Manufacturing capabilities', href: 'manufacturing.html', keywords: 'manufacturing factory production capabilities casting setting' },
    { label: 'Custom & OEM development', href: 'manufacturing.html#custom', keywords: 'custom oem private label design cad engraving packaging' },
    { label: 'Jewellery price estimator', href: 'manufacturing.html#price-calculator-section', keywords: 'price estimator calculator cost estimate gold weight' },
    { label: 'Bulk-order matrix', href: 'manufacturing.html#bulk-order', keywords: 'bulk order wholesale matrix quantity sizes batch' },
    { label: 'RFQ basket', action: 'rfq', keywords: 'rfq basket quote quotation cart request' },
    { label: 'Your shortlist', action: 'shortlist', keywords: 'shortlist favourites favorites saved compare wishlist heart' },
    { label: 'Apply for buyer access', href: 'registration.html', keywords: 'register registration apply account kyc buyer access signup' },
    { label: 'Book a buyer appointment', href: 'about.html#appointments', keywords: 'appointment showroom visit book meeting hong kong virtual' },
    { label: 'Trade services', href: 'services.html', keywords: 'services divisions wholesale oem private label partner operations showroom' },
    { label: 'Buyer questions (Q&A)', href: 'services.html#buyer-faq', keywords: 'faq questions moq minimum order help' },
    { label: 'About GoldAge', href: 'about.html', keywords: 'about story company history' },
    { label: 'WhatsApp GoldAge', href: 'https://wa.me/85298446313', external: true, keywords: 'whatsapp contact chat message phone call' }
  ];
  // Both spellings find the same designs (the site uses UK 'jewellery' and the trade term 'colorstone').
  const SYNONYMS = { color: 'colour', colour: 'color', colorstone: 'colourstone', colourstone: 'colorstone', jewelry: 'jewellery', jewellery: 'jewelry', gray: 'grey', grey: 'gray', chain: 'necklace', studs: 'stud', hoops: 'hoop' };
  const fold = (value) => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  const searchIndex = api.products.map((product, order) => ({
    product,
    order,
    sku: fold(product.sku),
    compactSku: fold(product.sku).replace(/-/g, ''),
    job: fold(product.sourceJob),
    name: fold(product.name),
    words: fold(product.name).split(/[^a-z0-9]+/).filter(Boolean),
    meta: fold([product.category, product.stone, product.theme, product.finish, product.metal, product.referenceSize, ...(product.tags || [])].join(' ')),
    text: fold([product.shortDescription, product.description, ...(product.designNotes || [])].join(' ')),
    zh: [api.zhText(product.name), api.zhText(product.category), api.zhText(product.stone), api.zhText(product.theme)].join(' ')
  }));

  function tokenScore(entry, token) {
    if (entry.sku === token) return 120;
    if (entry.sku.startsWith(token) || entry.compactSku.startsWith(token.replace(/-/g, ''))) return 90;
    if (entry.job && entry.job.startsWith(token)) return 85;
    if (token.length > 1 && entry.sku.includes(token)) return 60;
    if (entry.words.some((word) => word.startsWith(token))) return 50;
    if (entry.zh && entry.zh.includes(token)) return 45;
    if (entry.name.includes(token)) return 35;
    if (entry.meta.includes(token)) return 22;
    if (token.length > 2 && entry.text.includes(token)) return 8;
    return 0;
  }

  function scoreEntry(entry, tokens) {
    let total = 0;
    for (const token of tokens) {
      let score = tokenScore(entry, token);
      if (!score && token.length > 3 && token.endsWith('s')) score = tokenScore(entry, token.slice(0, -1));
      if (!score && SYNONYMS[token]) score = tokenScore(entry, SYNONYMS[token]) * 0.9;
      if (!score) return 0;
      total += score;
    }
    return total;
  }

  function highlight(text, tokens) {
    const source = String(text);
    const folded = fold(source);
    if (!tokens.length || folded.length !== source.length) return esc(source);
    const marks = new Array(source.length).fill(false);
    tokens.forEach((token) => {
      if (token.length < 1) return;
      let index = folded.indexOf(token);
      while (index !== -1) { for (let i = index; i < index + token.length; i += 1) marks[i] = true; index = folded.indexOf(token, index + token.length); }
    });
    let html = '';
    let open = false;
    for (let i = 0; i < source.length; i += 1) {
      if (marks[i] && !open) { html += '<mark>'; open = true; }
      if (!marks[i] && open) { html += '</mark>'; open = false; }
      html += esc(source[i]);
    }
    return open ? `${html}</mark>` : html;
  }

  const palette = document.createElement('dialog');
  palette.className = 'ga-palette';
  palette.id = 'ga-search-palette';
  palette.setAttribute('aria-label', 'Search the catalogue');
  palette.innerHTML = `
    <div class="ga-palette-bar">
      <span class="ga-palette-icon" aria-hidden="true">⌕</span>
      <input id="ga-palette-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"
        placeholder="Search designs, SKUs, stones or job numbers" aria-label="Search the catalogue"
        role="combobox" aria-expanded="true" aria-controls="ga-palette-list" aria-autocomplete="list">
      <button type="button" class="ga-palette-esc" data-palette-close aria-label="Close search">Esc</button>
    </div>
    <div class="ga-palette-chips" role="group" aria-label="Filter by category">
      ${CATEGORIES.map(([value, label]) => `<button type="button" data-palette-category="${value}" aria-pressed="${value === 'All'}">${label}</button>`).join('')}
    </div>
    <div class="ga-palette-scroll"><div id="ga-palette-list" class="ga-palette-list" role="listbox" aria-label="Search results"></div></div>
    <footer class="ga-palette-foot">
      <span><kbd>↑</kbd><kbd>↓</kbd> <span>Navigate</span></span><span><kbd>↵</kbd> <span>Open</span></span><span><kbd>Esc</kbd> <span>Close</span></span>
      <span class="ga-palette-count" aria-live="polite"></span>
    </footer>`;
  document.body.append(palette);
  wireDialog(palette);

  const paletteInput = $('#ga-palette-input', palette);
  const paletteList = $('#ga-palette-list', palette);
  const paletteCount = $('.ga-palette-count', palette);
  let paletteCategory = 'All';
  let paletteOptions = [];
  let activeIndex = 0;
  let renderToken = 0;

  function productOption(product, tokens, index) {
    const sub = [product.sku, api.translatedText(product.category), api.appearanceLabel(product)].filter(Boolean).join(' · ');
    const price = api.priceLabel(product);
    return `<div class="ga-palette-option" role="option" id="ga-opt-${index}" aria-selected="false" data-option-index="${index}">
      <span class="ga-palette-thumb"><img src="${esc(product.image)}" alt="" loading="lazy" decoding="async"></span>
      <span class="ga-palette-text"><strong>${highlight(api.translatedText(product.name), tokens)}</strong><small>${highlight(sub, tokens)}</small></span>
      <span class="ga-palette-aside">${isShortlisted(product.sku) ? `<span class="ga-palette-saved" title="Shortlisted">${HEART_SVG}</span>` : ''}<span class="ga-palette-price">${esc(price)}</span></span>
    </div>`;
  }

  function pageOption(page, tokens, index) {
    return `<div class="ga-palette-option is-page" role="option" id="ga-opt-${index}" aria-selected="false" data-option-index="${index}">
      <span class="ga-palette-thumb is-glyph" aria-hidden="true">${page.external ? '↗' : page.action ? '◇' : '→'}</span>
      <span class="ga-palette-text"><strong>${highlight(api.translatedText(page.label), tokens)}</strong><small>${esc(page.href ? page.href.replace(/^https?:\/\//, '') : page.action === 'rfq' ? 'RFQ basket' : 'Shortlist')}</small></span>
    </div>`;
  }

  function renderPalette() {
    renderToken += 1;
    const query = paletteInput.value.trim();
    const tokens = fold(query).split(/\s+/).filter(Boolean);
    const inCategory = (entry) => paletteCategory === 'All' || entry.product.category === paletteCategory;
    const groups = [];
    paletteOptions = [];

    let designs;
    let designsTitle = 'Designs';
    if (tokens.length) {
      designs = searchIndex.filter(inCategory)
        .map((entry) => ({ entry, score: scoreEntry(entry, tokens) }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score || a.entry.order - b.entry.order)
        .map((item) => item.entry.product);
    } else if (paletteCategory !== 'All') {
      designs = searchIndex.filter(inCategory).map((entry) => entry.product);
    } else {
      const recent = validSkus(store.get('goldage-recent', [])).slice(0, 5).map(api.productBySku);
      if (recent.length) { designs = recent; designsTitle = 'Recently viewed'; }
      else { designs = api.products.filter((product) => /^GA-[A-Z]{2}-00\d$/.test(product.sku)).slice(0, 6); designsTitle = 'Signature designs'; }
    }
    const totalDesigns = designs.length;
    designs = designs.slice(0, 40);

    const pages = paletteCategory !== 'All' ? [] : tokens.length
      ? PAGES.filter((page) => { const hay = fold(`${page.label} ${page.keywords}`); return tokens.every((token) => hay.includes(token)); })
      : PAGES.slice(0, 6);

    if (designs.length) groups.push({ title: designsTitle, html: designs.map((product) => { paletteOptions.push({ type: 'product', product }); return productOption(product, tokens, paletteOptions.length - 1); }).join('') });
    if (pages.length) groups.push({ title: 'Jump to', html: pages.map((page) => { paletteOptions.push({ type: 'page', page }); return pageOption(page, tokens, paletteOptions.length - 1); }).join('') });

    paletteList.innerHTML = groups.length
      ? groups.map((group, index) => `<div class="ga-palette-group" role="group" aria-labelledby="ga-group-${index}"><p class="ga-palette-group-title" id="ga-group-${index}" role="presentation">${esc(api.translatedText(group.title))}</p>${group.html}</div>`).join('')
      : `<div class="ga-palette-empty"><strong>${esc(api.translatedText('No designs match that search.'))}</strong><span>${esc(api.translatedText('Try a SKU, job number, stone or category.'))}</span></div>`;

    paletteCount.innerHTML = tokens.length || paletteCategory !== 'All'
      ? `<b>${totalDesigns}</b> <span>${totalDesigns === 1 ? 'design' : 'designs'}</span>`
      : `<b>${api.products.length}</b> <span>designs</span>`;
    localize(paletteCount);
    setActive(0, false);
  }

  function setActive(index, scroll = true) {
    if (!paletteOptions.length) { paletteInput.removeAttribute('aria-activedescendant'); return; }
    activeIndex = (index + paletteOptions.length) % paletteOptions.length;
    $$('.ga-palette-option', paletteList).forEach((option) => {
      const on = Number(option.dataset.optionIndex) === activeIndex;
      option.setAttribute('aria-selected', String(on));
      if (on && scroll) option.scrollIntoView({ block: 'nearest' });
    });
    paletteInput.setAttribute('aria-activedescendant', `ga-opt-${activeIndex}`);
  }

  function activateOption(index) {
    const option = paletteOptions[index];
    if (!option) return;
    api.closeDialog(palette);
    if (option.type === 'product') { api.showProduct(option.product.sku); return; }
    const { page } = option;
    if (page.action === 'rfq') { api.openQuoteBasket(); return; }
    if (page.action === 'shortlist') { openShortlist(); return; }
    if (page.external) { window.open(page.href, '_blank', 'noopener'); return; }
    if (page.href.startsWith('#')) { document.querySelector(page.href)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    window.location.href = page.href;
  }

  function openPalette() {
    $$('dialog[open]').forEach((dialog) => { if (dialog !== palette) api.closeDialog(dialog); });
    openModal(palette);
    renderPalette();
    paletteInput.focus();
    paletteInput.select();
  }

  paletteInput.addEventListener('input', renderPalette);
  paletteInput.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive(activeIndex + 1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive(activeIndex - 1); }
    else if (event.key === 'Home' && event.ctrlKey) { event.preventDefault(); setActive(0); }
    else if (event.key === 'End' && event.ctrlKey) { event.preventDefault(); setActive(paletteOptions.length - 1); }
    else if (event.key === 'Enter') { event.preventDefault(); activateOption(activeIndex); }
  });
  paletteList.addEventListener('pointermove', (event) => {
    const option = event.target.closest('.ga-palette-option');
    if (option && Number(option.dataset.optionIndex) !== activeIndex) setActive(Number(option.dataset.optionIndex), false);
  });
  paletteList.addEventListener('click', (event) => {
    const option = event.target.closest('.ga-palette-option');
    if (option) activateOption(Number(option.dataset.optionIndex));
  });
  palette.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-palette-category]');
    if (chip) {
      paletteCategory = chip.dataset.paletteCategory;
      $$('[data-palette-category]', palette).forEach((button) => button.setAttribute('aria-pressed', String(button === chip)));
      renderPalette();
      paletteInput.focus();
      return;
    }
    if (event.target.closest('[data-palette-close]')) api.closeDialog(palette);
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target;
    const typing = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    if ((event.key === 'k' || event.key === 'K') && (event.ctrlKey || event.metaKey) && !event.altKey) {
      event.preventDefault();
      if (palette.open) api.closeDialog(palette); else openPalette();
      return;
    }
    if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      openPalette();
    }
  });

  /* ------------------------------------------------------------------ shortlist & compare dialog */
  const shortlistDialog = document.createElement('dialog');
  shortlistDialog.className = 'modal ga-shortlist-modal';
  shortlistDialog.id = 'ga-shortlist-modal';
  shortlistDialog.setAttribute('aria-labelledby', 'ga-shortlist-title');
  shortlistDialog.innerHTML = `
    <button aria-label="Close" class="modal-close" type="button">×</button>
    <header class="ga-shortlist-head">
      <div>
        <p class="eyebrow">Buyer tools</p>
        <h2 id="ga-shortlist-title">Your shortlist</h2>
        <p class="ga-shortlist-sub"><b data-shortlist-total>0</b> <span data-shortlist-caption>designs saved on this browser</span></p>
      </div>
      <div class="ga-segmented" role="group" aria-label="Shortlist view">
        <button type="button" data-shortlist-view="list" aria-pressed="true">List</button>
        <button type="button" data-shortlist-view="compare" aria-pressed="false">Compare</button>
      </div>
    </header>
    <div class="ga-shared-banner" data-shared-banner hidden>
      <span><strong>Shared shortlist</strong></span>
      <button type="button" class="secondary-button" data-shortlist-save>Save to my shortlist</button>
    </div>
    <div class="ga-shortlist-body" data-shortlist-body></div>
    <footer class="ga-shortlist-actions" data-shortlist-actions>
      <form class="ga-catalogue-maker" id="ga-catalogue-maker" data-catalogue-maker hidden>
        <p class="ga-catalogue-maker-intro"><strong>Share as catalogue</strong><span>A page with just these designs, to send to a buyer. Anyone with the link can open it.</span></p>
        <label><span>Catalogue title <small>(optional)</small></span><input type="text" name="title" maxlength="80" autocomplete="off" placeholder="e.g. Bridal rings, spring 2027"></label>
        <label><span>Prepared for <small>(optional)</small></span><input type="text" name="for" maxlength="80" autocomplete="off" placeholder="e.g. company name"></label>
        <label class="ga-catalogue-maker-check"><input type="checkbox" name="prices" checked> <span>Show indicative prices</span></label>
        <div class="ga-catalogue-maker-actions">
          <button type="submit" class="primary-button">Copy catalogue link</button>
          <a class="secondary-button" data-catalogue-preview href="#" target="_blank" rel="noopener">Preview ↗</a>
        </div>
      </form>
      <button type="button" class="primary-button" data-shortlist-rfq>Add all to RFQ basket →</button>
      <button type="button" class="secondary-button" data-shortlist-copy>Copy shortlist link</button>
      <button type="button" class="secondary-button" data-shortlist-catalogue aria-expanded="false" aria-controls="ga-catalogue-maker">Share as catalogue</button>
      <button type="button" class="secondary-button" data-shortlist-csv>Download CSV</button>
      <button type="button" class="ga-text-button" data-shortlist-clear>Clear shortlist</button>
      <output aria-live="polite" class="ga-shortlist-status" data-shortlist-status></output>
    </footer>`;
  document.body.append(shortlistDialog);
  wireDialog(shortlistDialog);
  shortlistDialog.addEventListener('close', () => {
    if (shortlistView.shared && sharedFromHash()) safeReplace(null, baseUrl());
    shortlistView.shared = null;
  });

  const shortlistView = { mode: 'list', shared: null, highlight: true };
  const activeSkus = () => shortlistView.shared || shortlist;

  const compareRows = [
    ['Reference', (p) => p.sku],
    ['Category', (p) => api.translatedText(p.category)],
    ['Appearance', (p) => api.appearanceLabel(p)],
    ['Theme', (p) => p.theme || '—'],
    ['Metal (as produced)', (p) => p.metal || '—'],
    ['Gold weight', (p) => (p.pricingSpec ? `${p.pricingSpec.weight.toFixed(2)} g` : '—')],
    ['Diamond weight', (p) => (p.pricingSpec ? `${p.pricingSpec.diamondCt.toFixed(2)} ct` : '—')],
    ['Colorstone weight', (p) => (p.pricingSpec?.colorstoneCt ? `${p.pricingSpec.colorstoneCt.toFixed(2)} ct` : '—')],
    ['Reference size', (p) => p.referenceSize || '—'],
    ['Diamond setting', (p) => p.setting || '—'],
    ['Indicative price · 18K', (p) => api.priceLabel(p)],
    ['Minimum order', (p) => (Number.isInteger(p.moq) && p.moq > 0 ? `${p.moq} ${p.moqUnit || 'pieces'}` : 'No minimum')],
    ['Lead time', (p) => p.leadTime || '—']
  ];

  function renderShortlist() {
    const skus = activeSkus();
    const items = skus.map(api.productBySku).filter(Boolean);
    const body = $('[data-shortlist-body]', shortlistDialog);
    const shared = Boolean(shortlistView.shared);
    $('[data-shortlist-total]', shortlistDialog).textContent = String(items.length);
    $('[data-shortlist-caption]', shortlistDialog).textContent = shared ? 'designs in this shared shortlist' : 'designs saved on this browser';
    $('#ga-shortlist-title', shortlistDialog).textContent = shared ? 'Shared shortlist' : 'Your shortlist';
    $('[data-shared-banner]', shortlistDialog).hidden = !shared;
    $('[data-shortlist-clear]', shortlistDialog).hidden = shared || !items.length;
    $$('[data-shortlist-rfq], [data-shortlist-copy], [data-shortlist-csv], [data-shortlist-catalogue]', shortlistDialog).forEach((button) => { button.disabled = !items.length; });
    if (!items.length) showCatalogueMaker(false);
    else updateCataloguePreview();
    $$('[data-shortlist-view]', shortlistDialog).forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.shortlistView === shortlistView.mode)));
    shortlistDialog.classList.toggle('is-compare', shortlistView.mode === 'compare');

    if (!items.length) {
      body.innerHTML = `<div class="ga-shortlist-empty">${HEART_SVG}<strong>Your shortlist is empty.</strong><span>Tap the heart on any design to save it here, then compare designs side by side.</span><button type="button" class="secondary-button" data-shortlist-browse>Browse designs →</button></div>`;
    } else if (shortlistView.mode === 'list') {
      body.innerHTML = `<ul class="ga-shortlist-grid">${items.map((p) => `
        <li class="ga-shortlist-card">
          <button type="button" class="ga-shortlist-photo" data-shortlist-open="${esc(p.sku)}" aria-label="View ${esc(p.name)}"><img src="${esc(p.image)}" alt="" loading="lazy" decoding="async"></button>
          <div class="ga-shortlist-meta"><span class="ga-sku-code">${esc(p.sku)}</span><strong>${esc(p.name)}</strong><small>${esc(api.appearanceLabel(p))}</small><span class="ga-shortlist-price">${esc(api.priceLabel(p))}</span></div>
          <div class="ga-shortlist-card-actions"><button type="button" data-shortlist-open="${esc(p.sku)}">View</button>${shared ? '' : `<button type="button" data-shortlist-remove="${esc(p.sku)}" aria-label="Remove ${esc(p.name)} from shortlist">Remove</button>`}</div>
        </li>`).join('')}</ul>`;
    } else {
      const rows = compareRows.map(([label, read]) => {
        const values = items.map((p) => String(read(p)));
        const differs = new Set(values).size > 1;
        return `<tr class="${differs ? 'is-different' : ''}"><th scope="row">${label}</th>${values.map((value) => `<td>${esc(value)}</td>`).join('')}</tr>`;
      }).join('');
      body.innerHTML = `
        <label class="ga-compare-toggle"><input type="checkbox" data-compare-highlight ${shortlistView.highlight ? 'checked' : ''}> <span>Highlight differences</span></label>
        <div class="ga-compare-scroll" tabindex="0" role="region" aria-label="Design comparison">
          <table class="ga-compare-table${shortlistView.highlight ? ' is-highlighting' : ''}">
            <caption class="sr-only">Side-by-side comparison of shortlisted designs</caption>
            <thead><tr><th scope="col"><span class="sr-only">Attribute</span></th>${items.map((p) => `
              <th scope="col"><button type="button" class="ga-compare-photo" data-shortlist-open="${esc(p.sku)}"><img src="${esc(p.image)}" alt="" loading="lazy" decoding="async"><span>${esc(p.name)}</span></button>
              ${shared ? '' : `<button type="button" class="ga-compare-remove" data-shortlist-remove="${esc(p.sku)}" aria-label="Remove ${esc(p.name)} from shortlist">×</button>`}</th>`).join('')}</tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    }
    localize(shortlistDialog);
  }

  function openShortlist({ shared = null, mode } = {}) {
    shortlistView.shared = shared;
    shortlistView.mode = mode || (shared ? 'compare' : shortlistView.mode);
    $('[data-shortlist-status]', shortlistDialog).textContent = '';
    $$('dialog[open]').forEach((dialog) => { if (dialog !== shortlistDialog) api.closeDialog(dialog); });
    renderShortlist();
    openModal(shortlistDialog);
  }

  /* "Share as catalogue": a link to a page with just these designs (shared-catalogue.js). */
  const catalogueMaker = $('[data-catalogue-maker]', shortlistDialog);
  const clipText = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
  function catalogueLink() {
    const base = location.href.split(/[?#]/)[0];
    const title = clipText(catalogueMaker.elements.title.value);
    const preparedFor = clipText(catalogueMaker.elements.for.value);
    let url = `${base}?catalogue=${activeSkus().join(',')}`;
    if (title) url += `&title=${encodeURIComponent(title)}`;
    if (preparedFor) url += `&for=${encodeURIComponent(preparedFor)}`;
    if (!catalogueMaker.elements.prices.checked) url += '&prices=no';
    return url;
  }
  function updateCataloguePreview() { $('[data-catalogue-preview]', catalogueMaker).href = catalogueLink(); }
  function showCatalogueMaker(show) {
    catalogueMaker.hidden = !show;
    $('[data-shortlist-catalogue]', shortlistDialog).setAttribute('aria-expanded', String(show));
    if (show) { updateCataloguePreview(); catalogueMaker.elements.title.focus(); }
  }
  catalogueMaker.addEventListener('input', updateCataloguePreview);
  catalogueMaker.addEventListener('change', updateCataloguePreview);
  catalogueMaker.addEventListener('submit', async (event) => {
    event.preventDefault();
    const url = catalogueLink();
    if (await copyText(url)) setStatus('Catalogue link copied ✓');
    else { const status = $('[data-shortlist-status]', shortlistDialog); status.textContent = `${api.translatedText('Copy this link:')} ${url}`; }
  });

  function setStatus(message) {
    const status = $('[data-shortlist-status]', shortlistDialog);
    status.textContent = message;
    localize(status);
  }

  function downloadShortlistCsv(skus) {
    const header = ['Reference', 'Design', 'Category', 'Appearance', 'Theme', 'Metal (as produced)', 'Gold weight (g)', 'Diamond weight (ct)', 'Colorstone weight (ct)', 'Reference size', 'Diamond setting', 'Indicative price (18K, as photographed)', 'Link'];
    const rows = skus.map(api.productBySku).filter(Boolean).map((p) => [
      p.sku, p.name, p.category, api.appearanceLabel(p), p.theme || '', p.metal || '',
      p.pricingSpec ? p.pricingSpec.weight.toFixed(2) : '', p.pricingSpec ? p.pricingSpec.diamondCt.toFixed(2) : '', p.pricingSpec?.colorstoneCt ? p.pricingSpec.colorstoneCt.toFixed(2) : '',
      p.referenceSize || '', p.setting || '', api.priceLabel(p), absoluteUrl(`#${p.sku}`)
    ]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: `GoldAgeHK-Shortlist-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.append(link);
    link.click();
    setTimeout(() => { link.remove(); URL.revokeObjectURL(url); }, 1000);
  }

  shortlistDialog.addEventListener('click', async (event) => {
    const t = event.target;
    const view = t.closest('[data-shortlist-view]');
    if (view) { shortlistView.mode = view.dataset.shortlistView; renderShortlist(); return; }
    const open = t.closest('[data-shortlist-open]');
    if (open) { api.closeDialog(shortlistDialog); api.showProduct(open.dataset.shortlistOpen); return; }
    const remove = t.closest('[data-shortlist-remove]');
    if (remove) { setShortlist(shortlist.filter((sku) => sku !== remove.dataset.shortlistRemove)); return; }
    if (t.closest('[data-shortlist-browse]')) { api.closeDialog(shortlistDialog); $('#gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (t.closest('[data-shortlist-save]')) {
      setShortlist([...shortlist, ...activeSkus()]);
      shortlistView.shared = null;
      if (sharedFromHash()) safeReplace(null, baseUrl());
      renderShortlist();
      setStatus('Saved to your shortlist ✓');
      return;
    }
    if (t.closest('[data-shortlist-rfq]')) {
      const inBasket = new Set(api.quoteSkus());
      activeSkus().filter((sku) => !inBasket.has(sku)).forEach((sku) => api.addToQuote(sku, null));
      api.closeDialog(shortlistDialog);
      api.openQuoteBasket();
      return;
    }
    if (t.closest('[data-shortlist-copy]')) {
      const url = absoluteUrl(`#shortlist=${activeSkus().join(',')}`);
      if (await copyText(url)) setStatus('Shortlist link copied ✓');
      else { const status = $('[data-shortlist-status]', shortlistDialog); status.textContent = `${api.translatedText('Copy this link:')} ${url}`; }
      return;
    }
    if (t.closest('[data-shortlist-csv]')) { downloadShortlistCsv(activeSkus()); return; }
    if (t.closest('[data-shortlist-catalogue]')) { showCatalogueMaker(catalogueMaker.hidden); return; }
    if (t.closest('[data-shortlist-clear]')) { setShortlist([]); setStatus('Shortlist cleared.'); }
  });
  shortlistDialog.addEventListener('change', (event) => {
    if (!event.target.matches('[data-compare-highlight]')) return;
    shortlistView.highlight = event.target.checked;
    $('.ga-compare-table', shortlistDialog)?.classList.toggle('is-highlighting', shortlistView.highlight);
  });

  /* ------------------------------------------------------------------ floating buyer dock */
  const dock = document.createElement('div');
  dock.className = 'ga-dock';
  dock.setAttribute('role', 'toolbar');
  dock.setAttribute('aria-label', 'Buyer tools');
  dock.innerHTML = `
    <button type="button" class="ga-dock-search" data-open-palette aria-label="Search designs" title="Search ( / )"><span aria-hidden="true">⌕</span></button>
    <button type="button" class="ga-dock-shortlist" data-open-shortlist aria-label="Open shortlist">${HEART_SVG}<span class="ga-dock-label">Shortlist</span><b data-shortlist-count>0</b></button>
    <button type="button" class="ga-dock-rfq" data-open-rfq aria-label="Open RFQ basket"><span class="ga-dock-glyph" aria-hidden="true">◇</span><span class="ga-dock-label">RFQ</span><b data-rfq-count>0</b></button>`;
  document.body.append(dock);

  const compactViewport = window.matchMedia('(max-width: 1250px)');
  const quoteCount = $('#quote-count');
  const rfqUnits = () => Number(quoteCount?.textContent) || 0;
  function syncDock() {
    $('[data-rfq-count]', dock).textContent = String(rfqUnits());
    $('[data-shortlist-count]', dock).textContent = String(shortlist.length);
    dock.classList.toggle('has-shortlist', shortlist.length > 0);
    dock.classList.toggle('has-rfq', rfqUnits() > 0);
    const scrolled = window.scrollY > 560;
    const visible = shortlist.length > 0 || rfqUnits() > 0 || (compactViewport.matches && scrolled);
    dock.classList.toggle('is-visible', visible);
    dock.toggleAttribute('inert', !visible);
  }
  if (quoteCount) new MutationObserver(syncDock).observe(quoteCount, { childList: true, characterData: true, subtree: true });
  let dockFrame = 0;
  window.addEventListener('scroll', () => { if (!dockFrame) dockFrame = requestAnimationFrame(() => { dockFrame = 0; syncDock(); }); }, { passive: true });
  compactViewport.addEventListener?.('change', syncDock);

  /* ------------------------------------------------------------------ global click delegation */
  document.addEventListener('click', (event) => {
    const t = event.target;
    if (!(t instanceof Element)) return;
    const toggle = t.closest('[data-shortlist-toggle]');
    if (toggle) { event.preventDefault(); event.stopPropagation(); toggleShortlist(toggle.dataset.shortlistToggle); return; }
    const share = t.closest('[data-share-product]');
    if (share) { event.preventDefault(); event.stopPropagation(); shareProduct(share.dataset.shareProduct, share); return; }
    if (t.closest('[data-open-palette]')) { event.preventDefault(); openPalette(); return; }
    if (t.closest('[data-open-shortlist]')) { event.preventDefault(); openShortlist(); return; }
    if (t.closest('[data-open-rfq]')) { event.preventDefault(); api.openQuoteBasket(); }
  }, true);

  /* ------------------------------------------------------------------ boot */
  decorateCards();
  syncShortlistUi();
  localize(dock);
  localize(palette);

  const landingParams = new URLSearchParams(location.search);
  if (landingParams.get('q')) {
    api.filterCatalogue(landingParams.get('q'), landingParams.get('category') || 'All');
    landingParams.delete('q');
    landingParams.delete('category');
    safeReplace(null, `${location.pathname}${landingParams.toString() ? `?${landingParams}` : ''}${location.hash}`);
  }

  const landingSku = skuFromHash();
  const landingShortlist = sharedFromHash();
  if (landingSku) api.showProduct(landingSku);
  else if (landingShortlist?.length) openShortlist({ shared: landingShortlist });
  else if (location.hash === '#rfq') { safeReplace(null, baseUrl()); api.openQuoteBasket(); }
  else if (location.hash === '#buyer-login') {
    safeReplace(null, baseUrl());
    // Already signed in (preview): open the buyer portal instead of toggling sign-out.
    let signedIn = false;
    try { signedIn = localStorage.getItem('goldage-buyer-preview') === 'approved'; } catch { signedIn = false; }
    document.querySelector(signedIn ? '[data-open-dashboard]' : '.buyer-button[data-open-login]')?.click();
  }
  else if (location.hash === '#search') { safeReplace(null, baseUrl()); openPalette(); }
}
});
