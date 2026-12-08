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
// Starts once catalogue-loader.js has the products (from catalogue-data.js or the database).
(window.GoldAgeCatalogueReady || Promise.resolve()).then(() => {
'use strict';
// Expanded twelve-design photo catalogue. Buyer workflow remains a local demonstration.
const previewStorage = (() => {
  const memory = new Map();
  return {
    getItem(key) { try { return window.localStorage.getItem(key) ?? memory.get(key) ?? null; } catch { return memory.get(key) ?? null; } },
    setItem(key,value) { memory.set(key,String(value)); try { window.localStorage.setItem(key,String(value)); } catch {} },
    removeItem(key) { memory.delete(key); try { window.localStorage.removeItem(key); } catch {} }
  };
})();
// Product data comes from catalogue-loader.js (catalogue-data.js or the database); also used by the manufacturing batch matrix.
const { products, ijewelFolder = '' } = window.GoldAgeCatalogueData;



const state = { query: '', category: 'All', stone: 'All', origin: 'All', quality: 'All', theme: 'All', metal: 'All' };
const colorstoneOptions = ['Emerald', 'Ruby', 'Sapphire', 'Amethyst', 'Aquamarine', 'Topaz', 'Tourmaline', 'Tanzanite', 'Opal'];
const requestedCategory = new URLSearchParams(window.location.search).get('category');
if (requestedCategory && products.some((product) => product.category === requestedCategory)) state.category = requestedCategory;
// Language support lives in i18n.js (shared by every page); this file uses its dictionary and switch.
const I18N = window.GoldAgeI18n;
let currentLanguage = I18N.language();
const zhTranslations = I18N.dictionary;
// Diamond-setting wording (the "setting" of a design: catalogue-data.js or the database column setting).
I18N.add({
  'Diamond setting': '鑲嵌方式', 'Halo': '光環', 'Pavé': '密鑲', 'Cluster': '簇鑲', 'Solitaire': '單鑽',
  'Tennis line': '網球鏈排鑲', 'Claw, graduated line': '爪鑲，漸變排列', 'Pavé dome': '密鑲圓頂',
  'Cluster with halo': '簇鑲配光環', 'Halo terminals': '兩端光環鑲', 'Tennis line, double row': '雙排網球鏈鑲',
  'Claw': '爪鑲', 'Prong': '爪鑲', 'Bezel': '包鑲', 'Channel': '軌道鑲', 'Bar': '夾鑲', 'Invisible': '隱形鑲', 'Micro-pavé': '微密鑲',
  'Full catalogue · print or PDF →': '完整目錄 · 列印或 PDF →', 'No minimum': '不設最低訂量'
});
function translatedText(english) { return I18N.t(english); }
function setLocalizedText(element, english) { element.textContent = english; applyLanguage(element); }
function applyLanguage(root = document) { I18N.apply(root); }
const storage = {
  get(key, fallback = []) { try { return JSON.parse(previewStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { previewStorage.setItem(key, JSON.stringify(value)); }
};
function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
}

/* iJewel 3D view. Switched on by one setting, ijewelFolder: the iJewel3D Drive folder holding GoldAge's public 3D models
   (catalogue-data.js, or IJEWEL_FOLDER_ID on the server for the database version). A design marked has3d (database:
   has_3d ticked) gets a "3D view", and iJewel finds its model in that folder by a tag equal to the design's SKU, so no
   model links are stored anywhere. The viewer is iJewel's own page; _headers allows frames from ijewel3d.com only. */
const IJEWEL_EMBED = 'https://ijewel3d.com/drive/files/embedded';
function model3dUrl(product) {
  if (!ijewelFolder || product?.has3d !== true || !product.sku) return '';
  return `${IJEWEL_EMBED}?tag=${encodeURIComponent(product.sku)}&scope=${encodeURIComponent(ijewelFolder)}`;
}

const grid = document.querySelector('#product-grid');
const count = document.querySelector('#product-count');
const empty = document.querySelector('#empty-state');
const categoryJump = document.querySelector('#category-jump');
const categorySwipeNote = document.querySelector('#category-swipe-note');
const loginModal = document.querySelector('#login-modal');
const productModal = document.querySelector('#product-modal');
const quoteModal = document.querySelector('#quote-modal');
const dashboardModal = document.querySelector('#dashboard-modal');
const productModalContent = document.querySelector('#product-modal-content');
const accessStatus = document.querySelector('#access-status');
const visibleCatalogueCount = document.querySelector('#catalogue-visible-count');
const visibleCatalogueEmpty = document.querySelector('#catalogue-visible-empty');
const loginContext = document.querySelector('#login-context');
const loginForm = document.querySelector('#login-form');
const quoteForm = document.querySelector('#quote-form');
const customRequestForm = document.querySelector('#custom-request-form');
let pendingAction = null;
let quoteItems = storage
  .get('goldage-rfq-basket')
  .filter((item) => productBySku(item.sku))
  .map((item) => {
    const minimumOrder = moqQuantity(productBySku(item.sku));
    return { ...item, lineId: item.lineId || createQuoteLineId(item.sku), quantity: Math.max(minimumOrder, Number(item.quantity) || minimumOrder) };
  });

function isApproved() { return previewStorage.getItem('goldage-buyer-preview') === 'approved'; }
function productBySku(sku) { return products.find((product) => product.sku === sku); }
function moqQuantity(product) { return Number.isInteger(product?.moq) && product.moq > 0 ? product.moq : 1; }
function moqLabel(product) {
  return Number.isInteger(product?.moq) && product.moq > 0 ? `${product.moq} ${product.moqUnit || 'pieces'}` : 'No minimum';
}

function createQuoteLineId(sku) {
  const unique = window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${sku}-${unique}`;
}
function openDialog(dialog) { if (!dialog.open) dialog.showModal(); document.body.classList.add('modal-open'); }
function closeDialog(dialog) {
  // The 3D viewer goes as the product dialog closes (its 'close' event, below, also catches other ways of closing).
  if (dialog === productModal) close3dView(productModalContent?.querySelector('[data-product-visual]'));
  if (dialog?.open) dialog.close();
  if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
}
function requireBuyer(action, message = 'Sign in to continue to the protected buyer area.') {
  if (isApproved()) { action(); return; }
  pendingAction = action;
  setLocalizedText(loginContext, message);
  openDialog(loginModal);
}

const filterOptions = {
  metal: ['All', '24K Gold', '21K Gold', '18K Gold', '14K Gold', '10K Gold', '9K Gold', 'Silver']
};
const catalogueMetals = new Set(products.map((product) => product.metal));

function optionValues(key) {
  return filterOptions[key] || ['All', ...new Set(products.map((product) => product[key]).filter(Boolean))];
}
document.querySelectorAll('[data-filter]').forEach((select) => {
  const key = select.dataset.filter;
  select.innerHTML = optionValues(key).map((value) => `<option value="${value}">${value}</option>`).join('');
  select.value = state[key];
  applyLanguage(select);
  select.addEventListener('change', () => {
    state[key] = select.value;
    if (key === 'category') syncCategoryUrl(state.category);
    updateConditionalFilters();
    renderProducts();
  });
});

function syncCategoryUrl(category) {
  const url = new URL(window.location.href);
  if (category === 'All') url.searchParams.delete('category');
  else url.searchParams.set('category', category);
  url.hash = 'gallery';
  try { window.history.replaceState({}, '', url); } catch { /* Embedded previews may have an opaque origin; filtering still works. */ }
}

function updateConditionalFilters() {
  const qualityFilter = document.querySelector('[data-quality-filter]');
  const showQuality = false; // No verified diamond grades are supplied for these photographs.
  if (!qualityFilter) {
    state.quality = 'All';
    return;
  }
  qualityFilter.hidden = !showQuality;
  if (!showQuality) {
    state.quality = 'All';
    qualityFilter.querySelector('select').value = 'All';
  }
}

function filteredProducts() {
  const query = state.query.trim().toLowerCase();
  return products.filter((product) => {
    const searchable = [product.name, translatedText(product.name), product.sku, product.sourceJob, product.shortDescription, product.theme, product.finish, product.stone, product.metal, ...product.tags].filter(Boolean).join(' ').toLowerCase();
    return searchable.includes(query) && ['category', 'stone', 'origin', 'quality', 'theme', 'metal'].every((key) => {
      if (state[key] === 'All') return true;
      if (key === 'metal') return String(product.metal).includes(String(state[key]).replace(' Gold', ''));
      if (key === 'stone' && state[key] === 'Diamond') return String(product.stone).includes('Diamond');
      return product[key] === state[key];
    });
  });
}

function imagePositionClass(product) {
  const positions = { center: 'image-position-center', top: 'image-position-top', bottom: 'image-position-bottom', left: 'image-position-left', right: 'image-position-right' };
  return positions[product.imagePosition] || positions.center;
}

function appearanceLabel(product) {
  const values = [product.finish, product.stone].filter((value) => value && value !== 'Not specified' && value !== 'To be confirmed');
  return values.join(' · ') || 'Specification on enquiry';
}

function productCardMarkup(product, index) {
  const wide = product.category === 'Necklace' || product.category === 'Bracelet';
  const price = product.pricingSpec && window.GoldAgePricing
    ? `<span class="product-price"><small>Indicative · per piece</small><strong data-price-sku="${product.sku}">${window.GoldAgePricing.formatMoney(window.GoldAgePricing.unitPrice({ weight: product.pricingSpec.weight, purity: '18K', diamondCt: product.pricingSpec.diamondCt, colorstoneCt: product.pricingSpec.colorstoneCt }))}</strong></span>`
    : '<span class="product-price"><strong>Request a quotation</strong></span>';
  return `<button class="product-card" type="button" data-sku="${product.sku}" aria-label="View ${escapeHtml(product.name)}">
    <span class="product-image${wide ? ' is-wide' : ''}"><img class="card-main ${imagePositionClass(product)}" src="${product.image}" alt="${escapeHtml(product.alt)}" width="1100" height="1100" loading="lazy" decoding="async"><img class="card-alt" alt="" data-src="${product.fullImage}" decoding="async" aria-hidden="true"><span class="product-number">${String(index + 1).padStart(2, '0')}</span>${model3dUrl(product) ? '<i class="ga-3d-badge" aria-hidden="true">3D</i>' : ''}<span class="view-cue">View details</span></span>
    <span class="product-info"><span class="product-meta"><span class="product-category">${product.category}</span><span class="product-ref">${product.sku}</span></span><h3>${product.name}</h3><span class="product-card-description">${product.shortDescription}</span><span class="product-origin">${product.tags.map(tag => `<span>${tag}</span>`).join(' · ')}</span>${price}</span>
  </button>`;
}

function shouldGroupByCategory() { return false; }

function catalogueRailCardMarkup(product, index) {
  const action = product.pricingSpec
    ? `<button class="jp-quick-add" data-add-to-matrix="${product.sku}" type="button">Add to RFQ</button>`
    : '<button class="jp-quick-add" type="button">Configure RFQ</button>';
  return `<article class="ga-sku-card jp-product-card" data-sku="${product.sku}">
    <button class="jp-product-open ga-product-open" data-sku="${product.sku}" type="button" aria-label="View ${escapeHtml(product.name)}, ${product.sku}">
      <span class="jp-product-image"><img src="${product.image}" alt="${escapeHtml(product.alt)}" width="1100" height="1100" loading="lazy" decoding="async"><b>${String(index + 1).padStart(2, '0')}</b>${model3dUrl(product) ? '<i class="ga-3d-badge" aria-hidden="true">3D</i>' : ''}</span>
    </button>
    <div class="ga-sku-meta jp-product-meta">
      <span class="ga-sku-code">${product.sku}</span>
      <dl class="ga-spec-list"><div><dt>Appearance</dt><dd>${escapeHtml(appearanceLabel(product))}</dd></div></dl>
      <div class="jp-card-actions">${action}<button class="ga-open-hint ga-open-detail-button" data-sku="${product.sku}" type="button" aria-label="View details for ${escapeHtml(product.name)}">View details ↗</button></div>
    </div>
  </article>`;
}

function hydrateCatalogueRows() {
  document.querySelectorAll('.ga-category-row[data-category]').forEach((row) => {
    const categoryProducts = products.filter((product) => product.category === row.dataset.category);
    const track = row.querySelector('.ga-sku-track');
    if (track) track.innerHTML = categoryProducts.map((product, index) => catalogueRailCardMarkup(product, index)).join('');
  });
}

hydrateCatalogueRows();

const categoryCarouselControllers = new Map();

function initCategoryCarousels() {
  document.querySelectorAll('.ga-category-row[data-category]').forEach((row) => {
    const track = row.querySelector('.ga-sku-track');
    const hook = row.querySelector('.ga-category-hook-content');
    if (!track || !hook || categoryCarouselControllers.has(row)) return;

    const categoryName = row.dataset.category || 'product';
    const trackId = `ga-${categoryName.toLowerCase()}-carousel`;
    track.id = trackId;
    track.setAttribute('role', 'region');
    track.setAttribute('aria-roledescription', 'carousel');
    track.setAttribute('aria-label', `${categoryName} designs`);

    const controls = document.createElement('div');
    controls.className = 'ga-carousel-controls';
    controls.innerHTML = `
      <button class="ga-carousel-button ga-carousel-previous" type="button" aria-controls="${trackId}" aria-label="Previous ${categoryName.toLowerCase()} designs"><span aria-hidden="true">‹</span></button>
      <span class="ga-carousel-position" aria-live="polite">1 of 1</span>
      <button class="ga-carousel-button ga-carousel-next" type="button" aria-controls="${trackId}" aria-label="Next ${categoryName.toLowerCase()} designs"><span aria-hidden="true">›</span></button>`;
    row.appendChild(controls);

    const previous = controls.querySelector('.ga-carousel-previous');
    const next = controls.querySelector('.ga-carousel-next');
    const position = controls.querySelector('.ga-carousel-position');
    let updateFrame = 0;

    const visibleCards = () => [...track.querySelectorAll(':scope > .ga-sku-card:not([hidden])')];
    const cardLeft = (card) => card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    const update = () => {
      window.cancelAnimationFrame(updateFrame);
      updateFrame = window.requestAnimationFrame(() => {
        const cards = visibleCards();
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        row.style.setProperty('--ga-carousel-y', `${Math.round(track.offsetTop + (track.clientHeight / 2))}px`);
        const currentScroll = Math.min(maxScroll, Math.max(0, track.scrollLeft));
        const start = currentScroll + 2;
        const end = currentScroll + track.clientWidth - 2;
        let first = cards.findIndex((card) => cardLeft(card) + card.offsetWidth > start);
        if (first < 0) first = Math.max(0, cards.length - 1);
        let last = first;
        cards.forEach((card, index) => {
          if (cardLeft(card) < end) last = index;
        });
        const hasOverflow = maxScroll > 2 && cards.length > 1;
        previous.disabled = !hasOverflow || currentScroll <= 2;
        next.disabled = !hasOverflow || currentScroll >= maxScroll - 2;
        controls.classList.toggle('is-static', !hasOverflow);
        position.textContent = cards.length ? `${first + 1}${last > first ? `–${last + 1}` : ''} of ${cards.length}` : '0 designs';
      });
    };

    const move = (direction) => {
      const cards = visibleCards();
      if (!cards.length) return;
      const currentScroll = Math.max(0, track.scrollLeft);
      let first = 0;
      let shortestDistance = Number.POSITIVE_INFINITY;
      cards.forEach((card, index) => {
        const distance = Math.abs(cardLeft(card) - currentScroll);
        if (distance < shortestDistance) {
          shortestDistance = distance;
          first = index;
        }
      });
      const firstCard = cards[0];
      const secondCard = cards[1];
      const step = secondCard ? Math.max(1, cardLeft(secondCard) - cardLeft(firstCard)) : Math.max(1, firstCard.offsetWidth);
      const cardsPerPage = Math.max(1, Math.round(track.clientWidth / step));
      const targetIndex = Math.min(cards.length - 1, Math.max(0, first + (direction * cardsPerPage)));
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const targetLeft = Math.min(maxScroll, Math.max(0, cardLeft(cards[targetIndex])));
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (typeof track.scrollTo === 'function') {
        track.scrollTo({ left: targetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else {
        track.scrollLeft = targetLeft;
      }
      window.setTimeout(update, reduceMotion ? 0 : 500);
    };

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    });
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
    categoryCarouselControllers.set(row, { track, update });
    update();
  });
}

initCategoryCarousels();

let activeMobileCategory = 'Ring';
function syncMobileCategoryTabs(category = activeMobileCategory) {
  activeMobileCategory = category;
  document.querySelectorAll('[data-catalogue-tab]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.catalogueTab === category));
  });
  document.querySelectorAll('.ga-category-row[data-category]').forEach((row) => {
    row.classList.toggle('is-active-mobile-category', row.dataset.category === category);
  });
}

document.querySelectorAll('[data-catalogue-tab]').forEach((button) => button.addEventListener('click', () => {
  syncMobileCategoryTabs(button.dataset.catalogueTab);
  const target = document.querySelector(`.ga-category-row[data-category="${button.dataset.catalogueTab}"]`);
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));
syncMobileCategoryTabs();

function designCountLabel(n) { return currentLanguage === 'zh-Hant' ? `${n} 款設計` : `${n} ${n === 1 ? 'design' : 'designs'}`; }
function syncCountLabels() {
  document.querySelectorAll('.ga-category-row').forEach((row) => {
    const counter = row.querySelector('[data-category-count]');
    if (counter) counter.textContent = designCountLabel(row.querySelectorAll('.ga-sku-card[data-sku]:not([hidden])').length);
  });
  if (visibleCatalogueCount) visibleCatalogueCount.textContent = designCountLabel(document.querySelectorAll('.ga-sku-card[data-sku]:not([hidden])').length);
}
function syncVisibleCatalogue(visible) {
  const visibleSkus = new Set(visible.map((product) => product.sku));
  document.querySelectorAll('.ga-category-row').forEach((row) => {
    let rowCount = 0;
    row.querySelectorAll('.ga-sku-card[data-sku]').forEach((card) => {
      const show = visibleSkus.has(card.dataset.sku);
      card.hidden = !show;
      card.toggleAttribute('aria-hidden', !show);
      if (show) rowCount += 1;
    });
    row.hidden = rowCount === 0;
    const rowCounter = row.querySelector('[data-category-count]');
    if (rowCounter) rowCounter.textContent = designCountLabel(rowCount);
  });
  if (visibleCatalogueCount) visibleCatalogueCount.textContent = designCountLabel(visible.length);
  if (visibleCatalogueEmpty) visibleCatalogueEmpty.hidden = visible.length !== 0;
  document.body.classList.toggle('catalogue-search-active', Boolean(state.query.trim()));
  document.querySelectorAll('[data-clear-catalogue-search]').forEach((button) => {
    button.hidden = !state.query && state.category === 'All';
  });
  categoryCarouselControllers.forEach(({ track, update }) => {
    track.scrollTo({ left: 0, behavior: 'auto' });
    update();
  });
}

function renderProducts() {
  const visible = filteredProducts();
  grid.classList.remove('category-rails-view');
  grid.innerHTML = visible.map((product, index) => productCardMarkup(product, index)).join('');
  if (categoryJump) {
    categoryJump.hidden = false;
    categoryJump.querySelectorAll('[data-category-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.categoryChoice === state.category)));
  }
  if (categorySwipeNote) categorySwipeNote.hidden = true;
  count.textContent = designCountLabel(visible.length);
  empty.hidden = visible.length !== 0;
  syncVisibleCatalogue(visible);
  applyLanguage(grid);
}

function weightOptions(product) {
  const standard = ['0.50 ct', '1.00 ct', '1.50 ct', '2.00 ct', '3.00 ct'];
  const highJewelry = ['3.00 ct', '5.00 ct', '10.00 ct', '15.00 ct', 'Custom specification'];
  return ['As shown', ...(product.category === 'Necklace' || product.category === 'Bracelet' ? highJewelry : standard), 'Custom specification']
    .filter((value, index, values) => values.indexOf(value) === index);
}

function ringSizeOptions() {
  const values = [];
  for (let size = 4; size <= 13; size += .5) values.push(Number.isInteger(size) ? `${size}` : size.toFixed(1));
  return values;
}

function optionButtons(name, values, required = true, selected = '') {
  return values.map((value) => `<label class="config-option"><input ${required ? 'required' : ''} type="radio" name="${name}" value="${value}" ${value === selected ? 'checked' : ''}><span>${value}</span></label>`).join('');
}

function metalColourButtons(selected = 'Yellow Gold') {
  const colours = [
    { value: 'White Gold', className: 'white-gold' },
    { value: 'Yellow Gold', className: 'yellow-gold' },
    { value: 'Rose Gold', className: 'rose-gold' }
  ];
  return colours.map(({ value, className }) => `<label class="config-option metal-colour-option"><input required type="radio" name="metalColour" value="${value}" ${value === selected ? 'checked' : ''}><span><i class="metal-swatch ${className}" aria-hidden="true"></i>${value}</span></label>`).join('');
}

function centerStoneShapes(product) {
  if (product.category !== 'Ring' || product.stone !== 'Diamond') return [];
  return ['Round', 'Oval', 'Emerald', 'Radiant', 'Cushion', 'Pear', 'Marquise', 'Princess', 'Asscher'];
}

function sideStoneOptions(product) {
  if (product.category !== 'Ring' || product.stone !== 'Diamond') return [];
  return ['As shown', '0.10 ct tw', '0.25 ct tw', '0.375 ct tw', '0.75 ct tw', '1.33 ct tw', 'Custom specification'];
}

function defaultMetalColour(product) {
  if (/white gold/i.test(product.name)) return 'White Gold';
  if (/rose gold/i.test(product.name)) return 'Rose Gold';
  return 'Yellow Gold';
}

function updateConfiguratorSummary(form) {
  const values = Object.fromEntries(new FormData(form).entries());
  const metal = values.metalPurity === 'Silver' ? 'Silver' : [values.metalPurity, values.metalColour].filter(Boolean).join(' · ');
  const withUnit = (value, unit) => value && /[a-z]/i.test(value) ? value.trim() : value ? `${value.trim()} ${unit}` : '';
  const details = [
    metal ? `Metal: ${metal}` : '',
    values.centerShape ? `Shape: ${values.centerShape}` : '',
    values.sideStoneCarat || values.targetCarat ? `Weight: ${values.sideStoneCarat || values.targetCarat}` : '',
    values.stoneOrigin ? `Source: ${values.stoneOrigin}` : '',
    values.diamondQuality ? `Quality: ${values.diamondQuality}` : '',
    values.colorstone ? `Colorstone: ${values.colorstone}` : '',
    values.ringSize ? `Ring size: US ${values.ringSize}` : '',
    values.braceletLength ? `Bracelet length: ${withUnit(values.braceletLength, 'in')}` : '',
    values.bangleSize ? `Bangle size: ${withUnit(values.bangleSize, 'mm')}` : '',
    values.necklaceLength ? `Necklace length: ${withUnit(values.necklaceLength, 'in')}` : '',
    values.sizeRemark ? { label: 'Size remark:', typed: values.sizeRemark } : '',
    values.engravingRequest ? 'Engraving / marking requested' : '',
    values.packaging ? `Packaging: ${values.packaging}` : ''
  ].filter(Boolean);
  const summary = form.querySelector('[data-config-summary]');
  if (!summary) return;
  summary.innerHTML = details.length
    // Text the buyer typed is marked data-no-translate, so it is shown as typed and never sent for translation.
    ? details.map((detail) => `<span class="summary-choice">${typeof detail === 'string' ? escapeHtml(detail) : `${escapeHtml(detail.label)} <span data-no-translate>${escapeHtml(detail.typed)}</span>`}</span>`).join('')
    : `<span>${escapeHtml(translatedText('Choose the specifications required for your market.'))}</span>`;
}

function productMeasurementField(product) {
  if (product.category === 'Ring') {
    return `<div class="config-field"><label for="config-ring-size">US ring size <small>US sizing index, for example US 9.5.</small></label><select required id="config-ring-size" name="ringSize" data-config-dimension><option value="">Select US size</option>${ringSizeOptions().map((size) => `<option value="${size}">US ${size}</option>`).join('')}</select></div><div class="config-field"><label for="config-size-remark">Size remark <small>Add fit, width or sizing instructions.</small></label><input id="config-size-remark" name="sizeRemark" type="text" placeholder="Example: comfort fit, 2 mm wider" data-config-dimension></div>`;
  }
  const fields = {
    Bracelet: { id: 'config-bracelet-length', name: 'braceletLength', label: 'Bracelet length (inches)', placeholder: 'Example: 7 in' },
    Bangle: { id: 'config-bangle-size', name: 'bangleSize', label: 'Bangle size', placeholder: 'Example: 60 mm' },
    Necklace: { id: 'config-necklace-length', name: 'necklaceLength', label: 'Necklace length (inches)', placeholder: 'Example: 18 in' }
  };
  const field = fields[product.category];
  if (!field) return `<div class="config-field"><label for="config-size-remark">Size remark <small>Add dimensions or fit notes if required.</small></label><input id="config-size-remark" name="sizeRemark" type="text" placeholder="Optional size instructions" data-config-dimension></div>`;
  return `<div class="config-field"><label for="${field.id}">${field.label} <small>Leave blank if the buyer size is not confirmed.</small></label><input id="${field.id}" name="${field.name}" type="text" inputmode="decimal" placeholder="${field.placeholder}" data-config-dimension></div><div class="config-field"><label for="config-size-remark">Size remark <small>Add fit, length or diameter instructions.</small></label><input id="config-size-remark" name="sizeRemark" type="text" placeholder="Optional size instructions" data-config-dimension></div>`;
}

function diamondQualityOptions(origin) {
  return origin === 'Lab-Grown' ? ['VS Quality', 'VVS Quality'] : ['SI Quality', 'VS–SI Quality', 'VS Quality'];
}

function syncDiamondQualityControls(form) {
  const host = form.querySelector('[data-config-quality-options]');
  if (!host) return;
  const origin = form.elements.stoneOrigin?.value || 'Natural';
  const options = diamondQualityOptions(origin);
  const current = form.elements.diamondQuality?.value;
  host.innerHTML = optionButtons('diamondQuality', options, true, options.includes(current) ? current : options[0]);
  const note = form.querySelector('[data-quality-note]');
  if (note) note.textContent = origin === 'Lab-Grown' ? 'Choose VS or VVS for lab-grown diamond.' : 'Choose SI, VS–SI or VS for natural diamond.';
}

function productRecommendations(product) {
  return products.filter((candidate) => candidate.sku !== product.sku && (candidate.category === product.category || candidate.stone === product.stone)).slice(0, 3);
}

function syncMetalColourControls(form) {
  const isSilver = form.elements.metalPurity?.value === 'Silver';
  const colourField = form.querySelector('[data-metal-colour-field]');
  if (!colourField) { const select=form.elements.metalColour; if(select){select.disabled=isSilver;if(isSilver)select.value='';} return; }
  colourField.classList.toggle('is-disabled', isSilver);
  colourField.querySelectorAll('input').forEach((input) => {
    input.disabled = isSilver;
    input.required = !isSilver;
  });
}

function updateProductMetalPreview(form) {
  const visual = productModalContent.querySelector('[data-product-visual]');
  if (visual) visual.removeAttribute('data-metal-preview');
}

function productConfigurator(product) {
  const measurementField = productMeasurementField(product).replace('select required', 'select');
  return `<form class="product-configurator" data-configurator="${product.sku}">
    <div class="config-heading"><div><span>Your quotation preferences</span><h3>Tell us what you need</h3></div></div>
    <p class="configuration-notice">These are buyer preferences, not confirmed specifications of the photographed piece.</p>
    <div class="config-select-grid">
      <label>Requested metal purity<select name="metalPurity"><option value="">Confirm with the team</option>${['24K','21K','18K','14K','10K','9K','Silver'].map(v=>`<option>${v}</option>`).join('')}</select></label>
      <label>Requested metal colour<select name="metalColour"><option value="">No preference</option><option>Yellow Gold</option><option>White Gold</option><option>Rose Gold</option></select></label>
    </div>
    <div class="config-grid">${measurementField}</div>
    <label class="config-notes">Special requirements<textarea name="requirements" rows="3" placeholder="Add design, size, material or delivery preferences."></textarea></label>
    <div class="config-select-grid"><label>Requested quantity<input required id="config-quantity" name="quantity" type="number" min="1" step="1" max="999" value="1"><small>No minimum order</small></label>
    <label>Packaging<select name="packaging"><option value="">Confirm with the team</option><option>Protective trade packing</option><option>GoldAge presentation box</option><option>Buyer-supplied packaging</option><option>Custom private-label packaging</option></select></label></div>
    <div class="config-summary" data-config-summary aria-live="polite"></div>
    <div class="product-detail-actions"><button type="button" data-add-quote="${product.sku}">Save to RFQ basket</button><button type="button" data-request-sample="${product.sku}">Discuss a sample</button><a href="https://wa.me/85298446313?text=${encodeURIComponent('Hello GoldAge, I would like a quotation for '+product.name+' (catalogue reference '+product.sku+'). Please confirm materials, availability, price and MOQ.')}" target="_blank" rel="noopener noreferrer">WhatsApp GoldAge</a><button type="button" data-download-tech-sheet="${product.sku}">Download enquiry sheet</button></div>
    <div class="configuration-status" data-configuration-status hidden aria-live="polite"></div>
  </form>`;
}

function showProduct(product) {
  if (!product) return;
  if (!productModal.open && document.activeElement instanceof HTMLElement) productModal._returnFocus = document.activeElement;
  const recommendations = productRecommendations(product);
  const photoViews = [
    { src: product.image, label: 'Detail' },
    { src: product.fullImage, label: 'Full frame' },
    ...(product.views || []).map((src, index) => ({ src, label: `Angle ${index + 1}` }))
  ].filter((view, index, views) => view.src && views.findIndex(candidate => candidate.src === view.src) === index);
  const model3d = model3dUrl(product);
  const photoViewButtons = photoViews.map((view, index) => `<button type="button" data-view-src="${view.src}" aria-pressed="${index === 0}"><img src="${view.src}" alt="" loading="lazy" decoding="async"><span>${view.label}</span></button>`).join('')
    + (model3d ? `<button type="button" class="product-3d-thumb" data-view-model="${escapeHtml(model3d)}" aria-pressed="false"><img src="${product.image}" alt="" loading="lazy" decoding="async"><i class="product-3d-mark" aria-hidden="true">3D</i><span>3D view</span></button>` : '');
  const detailOpen = window.matchMedia('(min-width: 761px)').matches ? ' open' : '';
  const pricingDetail = product.pricingSpec
    ? `<details class="product-spec-block product-disclosure"${detailOpen}><summary id="spec-heading-${product.sku}">Job-card specification <span aria-hidden="true">+</span></summary><div data-spec-breakdown="${product.sku}"></div><p class="catalogue-disclosure">Manufacturing job-card weights are used for indicative pricing and remain subject to written quotation confirmation.</p></details>`
    : `<details class="product-spec-block product-disclosure"${detailOpen}><summary id="spec-heading-${product.sku}">Quotation basis <span aria-hidden="true">+</span></summary><p class="catalogue-disclosure">Gold weight, metal purity, diamond carat and colorstone carat must be confirmed before an indicative price can be calculated.</p></details>`;
  const pricingNote = product.pricingSpec ? `${DEFAULT_PURITY} · as photographed · no minimum order.` : 'Price follows technical specification review.';
  productModalContent.innerHTML = `<div class="product-detail">
    <section class="product-summary">
      <div class="product-title-row"><div><span class="sku">${product.sku}</span><h2 id="product-dialog-title">${product.name}</h2><p>Product details</p></div><aside class="product-estimate"><span>Indicative price · per piece</span><strong data-price-sku="${product.sku}">Request a quotation</strong><small>${pricingNote}</small><div class="currency-toggle" data-currency-toggle role="group" aria-label="Display currency"${product.pricingSpec ? '' : ' hidden'}><button type="button" data-currency="HKD" aria-pressed="true">HKD</button><button type="button" data-currency="USD" aria-pressed="false">USD</button></div></aside></div>
      <p class="product-description">${product.description}</p>
      <button class="product-summary-cta" type="button" data-jump-configurator>Configure RFQ <span aria-hidden="true">↓</span></button>
    </section>
    <div class="product-photo-column"><div class="product-visual" data-product-visual><img src="${product.image}" alt="${escapeHtml(product.alt)}" width="1100" height="1100" decoding="async"></div>
    <div class="product-thumbs" role="group" aria-label="${model3d ? 'Photograph and 3D views' : 'Photograph views'}">${photoViewButtons}</div>
    <a class="original-photo-link" href="${product.fullImage}" target="_blank" rel="noopener noreferrer">View full photograph <span aria-hidden="true">↗</span></a>
    <div class="product-assurance">Product photograph</div></div>
    <div class="product-detail-body">
    <section class="product-design-notes"><h3>Design details</h3><p>${product.designNotes.map(note=>`<span>${escapeHtml(note)}</span>`).join(' · ')}</p></section>
    ${pricingDetail}
    <details class="product-disclosure verified-spec-disclosure"${detailOpen}><summary>Technical details <span aria-hidden="true">+</span></summary><dl class="verified-specs"><div><dt>Category</dt><dd>${product.category}</dd></div>${product.sourceJob ? `<div><dt>Manufacturing job</dt><dd>${escapeHtml(product.sourceJob)}</dd></div>` : ''}<div><dt>Visible finish</dt><dd>${product.finish}</dd></div>${product.stone !== 'Not specified' ? `<div><dt>Accent appearance</dt><dd>${escapeHtml(product.stone)}</dd></div>` : ''}<div><dt>Metal purity</dt><dd>${product.sourceJob ? escapeHtml(product.metal) : 'To be confirmed'}</dd></div>${product.sourceJob && product.stone !== 'Not specified' ? `<div><dt>Stone identity</dt><dd>${escapeHtml(product.stone)}</dd></div>` : ''}<div><dt>Stone origin</dt><dd>To be confirmed</dd></div><div><dt>Stone weight</dt><dd>${product.sourceJob ? escapeHtml(product.diamondWeight) : 'To be confirmed'}</dd></div>${product.setting ? `<div><dt>Diamond setting</dt><dd>${escapeHtml(product.setting)}</dd></div>` : ''}${product.referenceSize ? `<div><dt>Reference size</dt><dd>${escapeHtml(product.referenceSize)}</dd></div>` : ''}<div><dt>Minimum order</dt><dd>${moqLabel(product)}</dd></div><div><dt>Delivery timing</dt><dd>To be confirmed</dd></div></dl><p class="catalogue-disclosure">${product.sourceJob ? `Manufacturing job ${escapeHtml(product.sourceJob)} values are transcribed from the supplied image caption. Stone origin, availability, final specification and price require quotation confirmation.` : 'Names and descriptions describe the visible design. Metal purity, stone identity, weights and availability require confirmation.'}</p></details>
    ${productConfigurator(product)}
    <section class="product-recommendations"><div><h3>More from the collection</h3></div><div>${recommendations.map(item=>`<button type="button" data-related-sku="${item.sku}"><img src="${item.image}" alt="${escapeHtml(item.alt)}" loading="lazy" decoding="async"><strong>${item.name}</strong></button>`).join('')}</div></section>
    </div></div><div class="product-mobile-action-bar"><button type="button" data-jump-configurator>Configure RFQ</button><button type="button" data-product-close>Close</button></div>`;
  productModal.setAttribute('aria-labelledby','product-dialog-title');
  updateConfiguratorSummary(productModalContent.querySelector('.product-configurator'));
  applyLanguage(productModalContent);
  if (typeof refreshPriceTags === 'function') refreshPriceTags();
  openDialog(productModal);
  productModal.scrollTop = 0;
  document.dispatchEvent(new CustomEvent('goldage:product-shown', { detail: { sku: product.sku } }));
}

function downloadTechnicalSheet(sku, form) {
  const product = productBySku(sku);
  if (!product || !form) return false;
  const config = Object.fromEntries(new FormData(form).entries());
  const rows = [
    ['Product',product.name],['Catalogue reference',product.sku],['Category',product.category],['Design description',product.description],
    ['Observed finish',product.finish],['Observed accents',product.stone],['Indicative price (18K, as photographed)',typeof indicativePriceText==='function'?indicativePriceText(product):'Request a quotation'],
    ['Metal purity / gemstone identity / origin / weights / availability','To be confirmed'],['Minimum order','To be confirmed'],['Delivery timing','To be confirmed'],
    ['Requested metal purity',config.metalPurity || 'Confirm with the team'],['Requested metal colour',config.metalColour || 'No preference'],
    ['Requested size',config.ringSize ? 'US '+config.ringSize : config.braceletLength || config.bangleSize || config.necklaceLength || 'To be confirmed'],
    ['Size notes',config.sizeRemark || 'None entered'],['Requested quantity',config.quantity || '1'],['Packaging preference',config.packaging || 'Confirm with the team'],['Special requirements',config.requirements || 'None entered']
  ];
  const table=rows.map(([label,value])=>`<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join('');
  const sheet=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(product.sku)} Product Enquiry</title><style>body{margin:0;padding:36px;color:#173f3c;background:#fffdf8;font:14px/1.65 Arial,sans-serif}main{max-width:850px;margin:auto}h1{font:36px Georgia,serif}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cedbd5;padding:12px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{width:30%;background:#edf3ee}.notice{padding:16px;border-left:4px solid #d9b659;background:#f7f1e4}@media(max-width:600px){body{padding:18px}h1{font-size:28px}}@media print{body{padding:0}}</style></head><body><main><p>GOLDAGE JEWELLERY LIMITED · PRODUCT ENQUIRY SHEET</p><h1>${escapeHtml(product.name)}</h1><p>${escapeHtml(product.sku)} · ${escapeHtml(new Date().toLocaleDateString('en-GB'))}</p><table>${table}</table><p class="notice">Photo-based catalogue description, not a certificate or verified technical specification. Catalogue references are proposed, not original stock numbers. Buyer preferences do not describe the confirmed composition of the pictured product. Materials, weights, MOQ, availability, price and delivery must be confirmed by GoldAge. This file does not send an enquiry.</p></main></body></html>`;
  const url=URL.createObjectURL(new Blob([sheet],{type:'text/html;charset=utf-8'}));
  const link=Object.assign(document.createElement('a'),{href:url,download:`GoldAgeHK-${product.sku}-Enquiry-Sheet.html`});
  document.body.append(link); link.click(); setTimeout(()=>{link.remove();URL.revokeObjectURL(url);},1000);return true;
}

function saveQuote() {
  storage.set('goldage-rfq-basket', quoteItems);
  const totalUnits = quoteItems.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector('#quote-count').textContent = totalUnits;
  document.querySelector('[data-open-quote].quote-button')?.setAttribute('aria-label', `RFQ basket, ${totalUnits} units`);
  document.querySelector('#dashboard-quote-count').textContent = quoteItems.length;
}

function addToQuote(sku, configuration = null) {
  const product = productBySku(sku);
  const minimumOrder = moqQuantity(product);
  const quantity = Math.max(minimumOrder, Number(configuration?.quantity) || minimumOrder);
  quoteItems.push({ lineId: createQuoteLineId(sku), sku, quantity, configuration });
  saveQuote();
  renderQuote();
}

function renderQuote() {
  const host = document.querySelector('#quote-items');
  if (!quoteItems.length) host.innerHTML = '<div class="quote-empty">Your RFQ basket is empty. Add designs from the collection.</div>';
  else host.innerHTML = quoteItems.map((item) => {
    const product = productBySku(item.sku);
    const minimumOrder = moqQuantity(product);
    const config = item.configuration;
    const configuredMetal = config ? [config.metalPurity, config.metalColour].filter(Boolean).join(' ') : '';
    const summary = config ? [configuredMetal || config.metalType, config.centerShape, config.sideStoneCarat || config.targetCarat, config.stoneOrigin, config.diamondQuality, config.ringSize ? `US ring size ${config.ringSize}` : '', config.braceletLength ? `Bracelet length ${config.braceletLength}${/[a-z]/i.test(config.braceletLength) ? '' : ' in'}` : '', config.bangleSize ? `Bangle size ${config.bangleSize}${/[a-z]/i.test(config.bangleSize) ? '' : ' mm'}` : '', config.necklaceLength ? `Necklace length ${config.necklaceLength}${/[a-z]/i.test(config.necklaceLength) ? '' : ' in'}` : '', config.engravingRequest ? 'Engraving / marking requested' : '', config.packaging ? `Packaging ${config.packaging}` : ''].filter(Boolean).join(' · ') : product.metal;
    const typedRequirements = config?.requirements ? `<span> · </span><span data-no-translate>${escapeHtml(config.requirements)}</span>` : '';
    return `<article class="quote-item"><img src="${product.image}" alt="" width="1254" height="1254" loading="lazy" decoding="async"><div><h3>${product.name}</h3><p>${product.sku}</p><p class="quote-configuration">${escapeHtml(summary)}${typedRequirements}</p></div><div class="quote-item-controls"><label>Qty <input required type="number" step="1" min="${minimumOrder}" max="999" value="${Math.max(minimumOrder, item.quantity)}" data-quote-qty="${item.lineId}" data-quote-min="${minimumOrder}"><small>No minimum order</small></label><button type="button" data-remove-quote="${item.lineId}" aria-label="Remove ${product.name}">×</button></div></article>`;
  }).join('');
  applyLanguage(host);
}

function renderRfqTracker() {
  const host = document.querySelector('#rfq-tracker-content');
  if (!host) return;
  const submissions = storage.get('goldage-rfq-submissions').filter((submission) => submission?.id);
  const latest = submissions.at(-1);
  if (!latest) {
    host.innerHTML = '<div class="rfq-tracker-empty"><strong>No quotation has been submitted in this browser yet.</strong><span>Submit an RFQ to begin the workflow.</span></div>';
    applyLanguage(host);
    return;
  }
  const steps = ['Submitted', 'Under review', 'Quote ready', 'Sample', 'Production', 'QC', 'Dispatched'];
  const currentStatus = steps.includes(latest.status) ? latest.status : 'Submitted';
  const currentIndex = steps.indexOf(currentStatus);
  const created = new Date(latest.created);
  const dateLabel = Number.isNaN(created.getTime()) ? '' : created.toLocaleDateString(currentLanguage === 'zh-Hant' ? 'zh-HK' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  host.innerHTML = `<div class="rfq-tracker-meta"><div><small>RFQ reference</small><strong>${escapeHtml(latest.id)}</strong></div><div><small>Submitted</small><strong>${escapeHtml(dateLabel)}</strong></div><div><small>Designs</small><strong>${latest.items?.length || 0}</strong></div><div><small>Current prototype status</small><strong>${escapeHtml(currentStatus)}</strong></div></div><ol class="rfq-progress">${steps.map((step, index) => `<li class="${index < currentIndex ? 'is-complete' : ''} ${index === currentIndex ? 'is-current' : ''}"><span>${index < currentIndex ? '✓' : index + 1}</span><strong>${escapeHtml(step)}</strong></li>`).join('')}</ol><p class="rfq-tracker-note">This timeline demonstrates the intended buyer workflow. Production status updates require the secure GoldAge backend.</p>`;
  applyLanguage(host);
}

function updateDashboard() {
  const requests = storage.get('goldage-project-requests');
  const storedSamples = storage.get('goldage-sample-requests');
  const samples = [...new Set(storedSamples)].filter((sku) => productBySku(sku));
  if (samples.length !== storedSamples.length || samples.some((sku, index) => sku !== storedSamples[index])) {
    storage.set('goldage-sample-requests', samples);
  }
  const submitted = previewStorage.getItem('goldage-kyc-preview') === 'submitted';
  document.querySelector('#dashboard-quote-count').textContent = quoteItems.length;
  document.querySelector('#dashboard-request-count').textContent = requests.length;
  document.querySelector('#dashboard-sample-count').textContent = samples.length;
  setLocalizedText(document.querySelector('#kyc-status'), submitted ? 'Submitted · under review' : 'Not submitted');
  document.querySelector('#kyc-status-dot').classList.toggle('submitted', submitted);
  renderRfqTracker();
}

function updateAccessUi() {
  const approved = isApproved();
  document.querySelectorAll('[data-buyer-only]').forEach((control) => { control.hidden = !approved; });
  document.querySelectorAll('[data-anonymous-only]').forEach((control) => { control.hidden = approved; });
  document.querySelectorAll('[data-unverified-filter]').forEach((control) => { control.hidden = true; });
  if (!approved) {
    ['origin', 'quality', 'theme'].forEach((key) => {
      state[key] = 'All';
      const select = document.querySelector(`[data-filter="${key}"]`);
      if (select) select.value = 'All';
    });
  }
  updateConditionalFilters();
  setLocalizedText(accessStatus, approved ? 'Preview access active' : 'Browse designs · enquire for specifications');
  accessStatus.classList.toggle('approved', approved);
  document.querySelectorAll('[data-open-login]').forEach((button) => {
    const label = button.querySelector('strong') || button;
    if (!button.dataset.originalText) button.dataset.originalText = label.textContent.trim();
    setLocalizedText(label, approved ? 'Sign out' : button.dataset.originalText);
  });
  renderProducts();
  updateDashboard();
}

document.querySelectorAll('[data-open-login]').forEach((button) => button.addEventListener('click', () => {
  if (isApproved()) { previewStorage.removeItem('goldage-buyer-preview'); pendingAction = null; updateAccessUi(); }
  else { setLocalizedText(loginContext, 'Sign in to view product specifications, RFQs and the buyer dashboard.'); openDialog(loginModal); }
}));
document.addEventListener('click', (event) => {
  const closeButton = event.target.closest('.modal-close');
  if (!closeButton) return;
  event.preventDefault();
  event.stopPropagation();
  closeDialog(closeButton.closest('dialog'));
}, true);
document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(dialog); }));
document.querySelectorAll('dialog').forEach(dialog => { dialog.addEventListener('close', () => { if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-open'); if (dialog === productModal && productModal._returnFocus?.isConnected) productModal._returnFocus.focus({ preventScroll: true }); }); dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); }); });
document.querySelectorAll('[data-close-dialog]').forEach((link) => link.addEventListener('click', () => closeDialog(link.closest('dialog'))));

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = event.currentTarget.elements.buyerEmail.value.trim();
  if (event.currentTarget.elements.remember.checked) previewStorage.setItem('goldage-buyer-email', email);
  else previewStorage.removeItem('goldage-buyer-email');
  previewStorage.setItem('goldage-buyer-preview', 'approved');
  closeDialog(loginModal);
  updateAccessUi();
  if (pendingAction) { const action = pendingAction; pendingAction = null; action(); }
});
document.querySelectorAll('[data-password-help]').forEach((button) => button.addEventListener('click', () => {
  const emailField = loginForm.elements.buyerEmail;
  const output = document.querySelector('#login-help');
  if (!emailField.value.trim() || !emailField.checkValidity()) {
    setLocalizedText(output, 'Enter a valid company email first.');
    emailField.focus();
    return;
  }
  output.textContent = `Prototype email flow: an acknowledgement or password-support email would be sent to ${emailField.value.trim()}. No real email is sent until the secure backend is connected.`;
}));
const savedBuyerEmail = previewStorage.getItem('goldage-buyer-email');
if (savedBuyerEmail) { loginForm.elements.buyerEmail.value = savedBuyerEmail; loginForm.elements.remember.checked = true; }

document.addEventListener('click', (event) => {
  const quickAdd = event.target.closest('[data-add-to-matrix]');
  if (!quickAdd) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const sku = quickAdd.dataset.addToMatrix;
  try {
    const matrixKey = 'goldage-manufacturing-bulk-v1';
    const saved = JSON.parse(localStorage.getItem(matrixKey) || 'null');
    const model = saved?.blocks?.length ? saved : { blocks: [] };
    if (!model.blocks.some((block) => block.sku === sku)) {
      model.blocks.push({
        id: `homepage-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        sku,
        rows: [{ id: `row-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, purity: '18K', variant: 'As photographed', qty: {} }]
      });
    }
    localStorage.setItem(matrixKey, JSON.stringify(model));
  } catch (_) {}
  window.location.href = `manufacturing.html#bulk-order`;
}, true);

document.addEventListener('click', (event) => {
  const card = event.target.closest('.jp-product-card[data-sku]');
  if (!card) return;
  const product = productBySku(card.dataset.sku);
  if (product) showProduct(product);
});

grid.addEventListener('click', (event) => {
  const moreLink = event.target.closest('[data-more-category]');
  if (moreLink) {
    event.preventDefault();
    state.category = moreLink.dataset.moreCategory;
    const categorySelect = document.querySelector('[data-filter="category"]');
    if (categorySelect) categorySelect.value = state.category;
    syncCategoryUrl(state.category);
    updateConditionalFilters();
    renderProducts();
    document.querySelector('#gallery').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const card = event.target.closest('[data-sku]');
  if (!card) return;
  const product = productBySku(card.dataset.sku);
  showProduct(product);
});

productModalContent.addEventListener('click', (event) => {
  const quoteButton = event.target.closest('[data-add-quote]');
  const sampleButton = event.target.closest('[data-request-sample]');
  const reviewQuoteButton = event.target.closest('[data-review-quote]');
  const techSheetButton = event.target.closest('[data-download-tech-sheet]');
  const relatedButton = event.target.closest('[data-related-sku]');
  const jumpButton = event.target.closest('[data-jump-configurator]');
  if (jumpButton) {
    productModalContent.querySelector('.product-configurator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  // The RFQ basket and sample interest are open to every visitor; buyer login is an optional preview.
  if (quoteButton) {
    const form = quoteButton.closest('.product-configurator');
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    addToQuote(quoteButton.dataset.addQuote, values);
    setLocalizedText(quoteButton, 'Added to RFQ ✓');
    const status = form.querySelector('[data-configuration-status]');
    status.hidden = false;
    status.innerHTML = '<div><strong>Added to RFQ basket.</strong><span>Next: review quantities and send the quotation request.</span></div><button type="button" data-review-quote>Review RFQ basket →</button>';
    applyLanguage(status);
  }
  if (sampleButton) {
    const samples = [...new Set(storage.get('goldage-sample-requests'))].filter((sku) => productBySku(sku));
    if (!samples.includes(sampleButton.dataset.requestSample)) samples.push(sampleButton.dataset.requestSample);
    storage.set('goldage-sample-requests', samples);
    updateDashboard();
    setLocalizedText(sampleButton, 'Sample interest saved ✓');
  }
  if (relatedButton) showProduct(productBySku(relatedButton.dataset.relatedSku));
  if (techSheetButton && downloadTechnicalSheet(techSheetButton.dataset.downloadTechSheet, techSheetButton.closest('.product-configurator'))) setLocalizedText(techSheetButton, 'Enquiry sheet downloaded ✓');
  if (reviewQuoteButton) { closeDialog(productModal); renderQuote(); openDialog(quoteModal); }
  if (event.target.closest('[data-product-close]')) closeDialog(productModal);
});

const backToTop = document.querySelector('.ux-back-to-top');
if (backToTop) {
  const syncBackToTop = () => backToTop.classList.toggle('is-visible', window.scrollY > 720);
  window.addEventListener('scroll', syncBackToTop, { passive: true });
  syncBackToTop();
}

productModalContent.addEventListener('submit', event => { event.preventDefault(); event.target.querySelector('[data-add-quote]')?.click(); });

productModalContent.addEventListener('change', (event) => {
  const form = event.target.closest('.product-configurator');
  if (!form) return;
  if (event.target.name === 'metalPurity') syncMetalColourControls(form);
  if (event.target.name === 'stoneOrigin') syncDiamondQualityControls(form);
  updateProductMetalPreview(form);
  updateConfiguratorSummary(form);
});

productModalContent.addEventListener('input', (event) => {
  const form = event.target.closest('.product-configurator');
  if (form) updateConfiguratorSummary(form);
});

document.querySelectorAll('[data-open-quote]').forEach((button) => button.addEventListener('click', () => {
  const parentDialog = button.closest('dialog');
  if (parentDialog) closeDialog(parentDialog);
  openQuoteBasket();
}));
function openQuoteBasket() { renderQuote(); openDialog(quoteModal); }
document.querySelector('#quote-items').addEventListener('input', (event) => {
  if (!event.target.matches('[data-quote-qty]')) return;
  const item = quoteItems.find((entry) => entry.lineId === event.target.dataset.quoteQty);
  const minimumOrder = Number(event.target.dataset.quoteMin);
  const quantity = Number(event.target.value);
  event.target.setCustomValidity(quantity < minimumOrder ? `Enter a requested quantity of at least ${minimumOrder}.` : '');
  item.quantity = Number.isFinite(quantity) ? quantity : minimumOrder;
  saveQuote();
});
document.querySelector('#quote-items').addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove-quote]');
  if (!button) return;
  quoteItems = quoteItems.filter((item) => item.lineId !== button.dataset.removeQuote);
  saveQuote();
  renderQuote();
});
Object.assign(zhTranslations, {
  'Sent securely to GoldAge': '安全發送至 GoldAge',
  'Your RFQ goes straight to our Hong Kong sales team, and we email you a confirmation with your reference.': '您的詢價會直接送交香港銷售團隊，我們亦會以電郵發送附有參考編號的確認。',
  'Send RFQ to GoldAge →': '發送詢價至 GoldAge →',
  'Sending…': '發送中…',
  'Sent to GoldAge’s sales team.': '已發送至 GoldAge 銷售團隊。',
  'A confirmation email is on its way.': '確認電郵即將寄出。',
  'We will reply by email.': '我們將以電郵回覆。'
});

quoteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector('#quote-status');
  if (!quoteItems.length) { setLocalizedText(status, 'Add at least one design before submitting your RFQ.'); return; }
  const invalidQuantity = [...document.querySelectorAll('[data-quote-qty]')].find((input) => !input.checkValidity());
  if (invalidQuantity) { invalidQuantity.reportValidity(); setLocalizedText(status, 'Enter a whole-number quantity between 1 and 999 for each design.'); return; }
  const company = form.elements.company.value.trim();
  const email = form.elements.email.value.trim();
  const notes = form.elements.notes.value.trim();

  // Send to the backend when it is switched on (backend.js); otherwise keep the browser-only demo.
  let result = { mode: 'demo' };
  const backend = window.GoldAgeBackend;
  if (backend) {
    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    setLocalizedText(status, 'Sending…');
    result = await backend.submit('rfq', {
      company, email, notes, language: currentLanguage, contact_fax: form.elements.contact_fax?.value || '',
      items: quoteItems.map((item) => ({ sku: item.sku, name: productBySku(item.sku)?.name || item.sku, quantity: item.quantity, configuration: item.configuration || {} }))
    });
    submitButton.disabled = false;
  }
  if (result.mode === 'error') { status.textContent = result.message; return; }

  const submissions = storage.get('goldage-rfq-submissions');
  submissions.push({ id: result.mode === 'live' ? result.reference : `RFQ-${Date.now().toString().slice(-6)}`, created: new Date().toISOString(), status: 'Submitted', items: quoteItems, company, email, notes });
  storage.set('goldage-rfq-submissions', submissions);
  quoteItems = [];
  saveQuote();
  renderQuote();
  form.reset();
  if (result.mode === 'live') {
    status.innerHTML = `<strong>${escapeHtml(result.reference)}</strong> <span>Sent to GoldAge’s sales team.</span> <span>${result.confirmationSent ? 'A confirmation email is on its way.' : 'We will reply by email.'}</span>`;
    applyLanguage(status);
  } else {
    setLocalizedText(status, 'Quotation request saved in this prototype. The production version will send it securely to GoldAge.');
  }
});

document.querySelectorAll('[data-open-dashboard]').forEach((button) => button.addEventListener('click', () => { requireBuyer(() => { updateDashboard(); openDialog(dashboardModal); }, 'Sign in to open your buyer dashboard.'); }));
document.querySelectorAll('[data-scroll-gallery]').forEach((button) => button.addEventListener('click', () => { closeDialog(button.closest('dialog')); document.querySelector('#gallery').scrollIntoView({ behavior: 'smooth' }); }));

function downloadLineSheet() {
  const rows = [['Catalogue reference','Product','Category','Description','Visible finish (appearance only)','Accent appearance','Metal purity','Stone identity','Stone origin','Stone weight','MOQ','Delivery timing','Indicative price','Source photograph'], ...products.map(p=>[p.sku,p.name,p.category,p.description,p.finish,p.stone,'To be confirmed','To be confirmed','To be confirmed','To be confirmed','No minimum','To be confirmed',indicativePriceText(p)+' (18K, as photographed, per piece)',p.photo])];
  const csv=rows.map(row=>row.map(cell=>`"${String(cell).replaceAll('"','""')}"`).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  const link=Object.assign(document.createElement('a'),{href:url,download:'GoldAgeHK-Line-Sheet.csv'});document.body.append(link);link.click();setTimeout(()=>{link.remove();URL.revokeObjectURL(url);},1000);
}

document.querySelectorAll('[data-download-linesheet]').forEach((button) => button.addEventListener('click', () => { downloadLineSheet(); }));

customRequestForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const requests = storage.get('goldage-project-requests');
  requests.push({ id: `REQ-${Date.now().toString().slice(-6)}`, type: form.elements.requestType.value, sku: form.elements.referenceSku.value.trim(), notes: form.elements.notes.value.trim(), fileName: form.elements.referenceFile.files[0]?.name || '' });
  storage.set('goldage-project-requests', requests);
  form.reset();
  setLocalizedText(document.querySelector('#custom-request-status'), 'Project request saved in this prototype. Secure upload and staff notification will be connected for production.');
  updateDashboard();
});
document.querySelectorAll('[data-appointment]').forEach((button) => button.addEventListener('click', () => {
  window.location.href = `manufacturing.html#custom`;
}));

categoryJump?.addEventListener('click', event => {
  const button=event.target.closest('[data-category-choice]'); if(!button)return;
  state.category=button.dataset.categoryChoice;
  document.querySelector('[data-filter="category"]').value=state.category;
  syncCategoryUrl(state.category); renderProducts();
});

const catalogueSearch = document.querySelector('#catalogue-search');
catalogueSearch.addEventListener('input', (event) => { state.query = event.target.value; renderProducts(); });
catalogueSearch.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && catalogueSearch.value) {
    catalogueSearch.value = '';
    state.query = '';
    renderProducts();
  }
});
document.querySelectorAll('[data-clear-catalogue-search]').forEach((button) => button.addEventListener('click', () => {
  state.query = '';
  state.category = 'All';
  catalogueSearch.value = '';
  const categorySelect = document.querySelector('[data-filter="category"]');
  if (categorySelect) categorySelect.value = 'All';
  syncCategoryUrl('All');
  renderProducts();
  catalogueSearch.focus({ preventScroll: true });
}));
document.querySelectorAll('[data-focus-search]').forEach((button) => button.addEventListener('click', () => { document.querySelector('#gallery').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => document.querySelector('#catalogue-search').focus(), 450); }));

document.querySelectorAll('[data-material-shortcut]').forEach((button) => button.addEventListener('click', () => {
  const material = button.dataset.materialShortcut;
  Object.keys(state).forEach((key) => { state[key] = key === 'query' ? '' : 'All'; });
  state.category = material; // Category shortcuts describe the actual catalogue, not unverified materials.
  const search = document.querySelector('#catalogue-search');
  search.value = state.query;
  document.querySelectorAll('[data-filter]').forEach((select) => { select.value = state[select.dataset.filter]; });
  syncCategoryUrl(state.category);
  updateConditionalFilters();
  renderProducts();
  document.querySelector('#gallery').scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('.nav-links');
function closeNavigation() { nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.textContent = '☰'; }
menuButton.addEventListener('click', () => { const open = nav.classList.toggle('open'); menuButton.setAttribute('aria-expanded', String(open)); menuButton.textContent = open ? '×' : '☰'; });
nav.addEventListener('click', (event) => {
  if (event.target.closest('a, button')) closeNavigation();
});
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeNavigation(); });
document.addEventListener('click', (event) => { if (nav.classList.contains('open') && !nav.contains(event.target) && !menuButton.contains(event.target)) closeNavigation(); });
window.matchMedia('(min-width: 1251px)').addEventListener('change', (event) => { if (event.matches) closeNavigation(); });

const navSectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
const observedSections = navSectionLinks.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
function setCurrentNavLink(id) {
  navSectionLinks.forEach((link) => link.toggleAttribute('aria-current', link.getAttribute('href') === `#${id}`));
  navSectionLinks.forEach((link) => { if (link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location'); });
}
function updateCurrentNavLink() {
  const marker = Math.min(180, window.innerHeight * .28);
  let current = observedSections[0];
  observedSections.forEach((section) => { if (section.getBoundingClientRect().top <= marker) current = section; });
  if (current) setCurrentNavLink(current.id);
}
navSectionLinks.forEach((link) => link.addEventListener('click', () => setCurrentNavLink(link.hash.slice(1))));
let navScrollFrame = 0;
window.addEventListener('scroll', () => {
  if (navScrollFrame) return;
  navScrollFrame = window.requestAnimationFrame(() => { navScrollFrame = 0; updateCurrentNavLink(); });
}, { passive: true });
updateCurrentNavLink();

// The 繁中 / EN switch is handled by i18n.js; keep this page's own state and counts in step.
document.addEventListener('goldage:language-change', (event) => {
  currentLanguage = event.detail.language;
  syncCountLabels();
  if (count) count.textContent = designCountLabel(filteredProducts().length);
});

document.querySelector('#year').textContent = new Date().getFullYear();
// No products yet (database catalogue not filled in, or not reachable): say so instead of "No matching pieces".
if (!products.length && visibleCatalogueEmpty) {
  visibleCatalogueEmpty.innerHTML = '<span>Catalogue</span><h3>New designs are being added. Please check back soon, or contact GoldAge for the current collection.</h3><a class="ga-empty-contact" href="services.html#contact">Contact GoldAge</a>';
  visibleCatalogueEmpty.hidden = false;
}
renderQuote();
saveQuote();
updateConditionalFilters();
updateAccessUi();
applyLanguage(document);

/* ======================================================================
 * Wholesale pricing UI — indicative prices, spec breakdown, bulk-order matrix
 * Relies on window.GoldAgePricing (manufacturing.js, loaded first).
 * ====================================================================== */
const GAP = window.GoldAgePricing;
const METAL_PURITIES = ['9K', '10K', '14K', '18K'];
const DEFAULT_PURITY = '18K';
const SIZE_SETS = {
  Ring: ['US 5', 'US 6', 'US 7', 'US 8', 'US 9', 'US 10'],
  Necklace: ['16 in', '18 in', '20 in'],
  Bracelet: ['6.5 in', '7 in', '7.5 in'],
  Earring: ['Pair']
};
const AS_SHOWN = 'As photographed';

function specVariants(product) {
  const spec = product.pricingSpec;
  const list = [{ label: AS_SHOWN, d: 1, c: 1 }];
  if (spec.colorstoneCt > 0) list.push({ label: 'Diamonds only', d: 1, c: 0 }, { label: 'Colorstones only', d: 0, c: 1 });
  else list.push({ label: 'Upsized diamonds (+25% ct)', d: 1.25, c: 1 });
  return list;
}
function variantPricingInput(product, purity, variantLabel) {
  const spec = product.pricingSpec;
  const variant = specVariants(product).find((v) => v.label === variantLabel) || specVariants(product)[0];
  return { weight: spec.weight, purity, diamondCt: spec.diamondCt * variant.d, colorstoneCt: spec.colorstoneCt * variant.c };
}
function matrixUnitPrice(product, purity, variantLabel) {
  return GAP.unitPrice(variantPricingInput(product, purity, variantLabel));
}
function indicativePriceText(product, currencyCode = 'HKD') {
  if (!GAP || !product.pricingSpec) return 'Request a quotation';
  return `${currencyCode} ${GAP.unitPrice(variantPricingInput(product, DEFAULT_PURITY, AS_SHOWN), currencyCode).toFixed(2)}`;
}

/* Spec table (job-card style) shown in the product dialog */
function specBreakdownMarkup(product) {
  const spec = product.pricingSpec;
  if (!GAP || !spec) return '';
  const p = GAP.priceItem(variantPricingInput(product, DEFAULT_PURITY, AS_SHOWN));
  const m = (usd) => GAP.formatMoney(GAP.convert(usd));
  const R = GAP.CONFIG.rates;
  return `<dl class="job-spec">
    <div><dt>Gold weight</dt><dd>${spec.weight.toFixed(2)} g<small>${m(p.goldUsd)}</small></dd></div>
    <div><dt>Diamond weight</dt><dd>${spec.diamondCt.toFixed(2)} ct<small>${m(p.diamondUsd)}</small></dd></div>
    <div><dt>Colorstone weight</dt><dd>${spec.colorstoneCt > 0 ? spec.colorstoneCt.toFixed(2) + ' ct' : '—'}<small>${m(p.colorstoneUsd)}</small></dd></div>
    <div><dt>Labour &amp; crafting</dt><dd>${spec.weight.toFixed(2)} g × ${R.labourPerGram}<small>${m(p.labourUsd)}</small></dd></div>
    <div class="job-spec-total"><dt>Selling price · ${DEFAULT_PURITY}</dt><dd>${GAP.formatMoney(GAP.convert(p.sellUsd))}<small>per piece · base × ${GAP.CONFIG.markup}</small></dd></div>
  </dl>`;
}

function refreshPriceTags() {
  if (!GAP) return;
  document.querySelectorAll('[data-currency-toggle] [data-currency]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.currency === GAP.getCurrency())));
  document.querySelectorAll('[data-price-sku]').forEach((el) => {
    const product = productBySku(el.dataset.priceSku);
    if (product?.pricingSpec) el.textContent = GAP.formatMoney(GAP.unitPrice(variantPricingInput(product, DEFAULT_PURITY, AS_SHOWN)));
  });
  document.querySelectorAll('[data-spec-breakdown]').forEach((el) => {
    const product = productBySku(el.dataset.specBreakdown);
    if (product) el.innerHTML = specBreakdownMarkup(product);
  });
}

/* Hover / focus: lazily load the full-frame photograph into the card */
function revealAltView(card) {
  const alt = card.querySelector('img.card-alt');
  if (alt && !alt.getAttribute('src')) { alt.src = alt.dataset.src; alt.addEventListener('load', () => alt.classList.add('is-loaded'), { once: true }); }
}
grid.addEventListener('pointerover', (e) => { const c = e.target.closest('.product-card'); if (c) revealAltView(c); });
grid.addEventListener('focusin', (e) => { const c = e.target.closest('.product-card'); if (c) revealAltView(c); });

/* Product dialog: switch between the photographs and, when the design has one, its iJewel 3D model.
   The 3D viewer is a page from iJewel3D (with its own analytics), so it loads only when the visitor chooses
   "3D view" and is removed again when they go back to a photo or close the dialog. */
function open3dView(visual, src) {
  if (!src?.startsWith(`${IJEWEL_EMBED}?`) || visual.querySelector('.product-3d-frame')) return;
  const status = document.createElement('span');
  status.className = 'product-3d-status';
  status.setAttribute('role', 'status');
  status.textContent = 'Loading 3D view…';
  const frame = document.createElement('iframe');
  frame.className = 'product-3d-frame';
  frame.title = 'Interactive 3D view';
  frame.allow = 'autoplay; fullscreen; xr-spatial-tracking; web-share';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.addEventListener('load', () => { visual.classList.add('is-3d-ready'); status.remove(); }, { once: true });
  // src is set before the frame joins the page, so opening the viewer adds no step to the Back button.
  frame.src = src;
  visual.classList.add('is-3d');
  visual.append(status, frame);
  applyLanguage(visual);
  const note = visual.parentElement?.querySelector('.product-assurance');
  if (note) setLocalizedText(note, 'Interactive 3D model: drag to turn, pinch or scroll to zoom. Viewer by iJewel3D.');
}
function close3dView(visual) {
  if (!visual?.classList.contains('is-3d')) return;
  visual.querySelectorAll('.product-3d-frame, .product-3d-status').forEach((node) => node.remove());
  visual.classList.remove('is-3d', 'is-3d-ready');
  const note = visual.parentElement?.querySelector('.product-assurance');
  if (note) setLocalizedText(note, 'Product photograph');
}
productModalContent.addEventListener('click', (event) => {
  const thumb = event.target.closest('[data-view-src], [data-view-model]');
  if (!thumb) return;
  const visual = productModalContent.querySelector('[data-product-visual]');
  if (!visual) return;
  if (thumb.dataset.viewModel) open3dView(visual, thumb.dataset.viewModel);
  else {
    close3dView(visual);
    const img = visual.querySelector('img');
    if (img) img.src = thumb.dataset.viewSrc;
  }
  productModalContent.querySelectorAll('[data-view-src], [data-view-model]').forEach((b) => b.setAttribute('aria-pressed', String(b === thumb)));
});
productModal?.addEventListener('close', () => close3dView(productModalContent.querySelector('[data-product-visual]')));

/* ---------------------------- Bulk-order matrix ---------------------------- */
const bulk = (() => {
  const host = document.querySelector('#bulk-matrix');
  if (!host || !GAP) return null;
  const MATRIX_KEY = 'goldage-bulk-matrix-v1';
  const summary = document.querySelector('#bulk-summary');
  const sheet = document.querySelector('#quotation-sheet');
  const uid = () => Math.random().toString(36).slice(2, 9);
  const catalogue = () => products.filter((p) => p.pricingSpec);

  const newRow = (qty = {}) => ({ id: uid(), purity: DEFAULT_PURITY, variant: AS_SHOWN, qty });
  const defaultState = () => ({ blocks: [{ id: uid(), sku: catalogue()[0]?.sku, rows: [newRow({ 'US 6': 4, 'US 7': 8, 'US 8': 4 }), { ...newRow({ 'US 7': 6 }), purity: '14K', variant: 'Diamonds only' }] }] });
  let model;
  try { model = JSON.parse(previewStorage.getItem(MATRIX_KEY)); } catch { model = null; }
  const valid = model && Array.isArray(model.blocks) && model.blocks.every((b) => productBySku(b.sku)?.pricingSpec && Array.isArray(b.rows));
  if (!valid) model = defaultState();
  const persist = () => previewStorage.setItem(MATRIX_KEY, JSON.stringify(model));

  const optionList = (values, selected) => values.map((v) => `<option${v === selected ? ' selected' : ''}>${escapeHtml(v)}</option>`).join('');

  function rowMarkup(block, product, row) {
    const sizes = SIZE_SETS[product.category] || ['Qty'];
    const label = (size) => `Quantity, ${row.purity}, ${row.variant}, ${size}`;
    return `<tr data-row="${row.id}">
      <th scope="row"><select data-matrix-purity aria-label="Metal purity">${optionList(METAL_PURITIES, row.purity)}</select></th>
      <td><select data-matrix-variant aria-label="Gemstone variant">${optionList(specVariants(product).map((v) => v.label), row.variant)}</select></td>
      ${sizes.map((s) => `<td class="qty-cell"><input type="number" min="0" max="9999" step="1" inputmode="numeric" data-matrix-qty="${escapeHtml(s)}" value="${row.qty[s] || ''}" placeholder="0" aria-label="${escapeHtml(label(s))}"></td>`).join('')}
      <td class="num" data-cell="pieces">0</td><td class="num" data-cell="unit">—</td><td class="num strong" data-cell="total">—</td>
      <td class="row-actions"><button type="button" data-matrix-remove-row aria-label="Remove this row">×</button></td></tr>`;
  }
  function blockMarkup(block) {
    const product = productBySku(block.sku);
    const sizes = SIZE_SETS[product.category] || ['Qty'];
    return `<article class="matrix-block" data-block="${block.id}">
      <header class="matrix-block-head">
        <img src="${product.image}" alt="" width="64" height="64" loading="lazy" decoding="async">
        <label>Design<select data-matrix-product>${catalogue().map((p) => `<option value="${p.sku}"${p.sku === block.sku ? ' selected' : ''}>${escapeHtml(p.sku + ' · ' + p.name)}</option>`).join('')}</select></label>
        <p class="matrix-spec">${product.pricingSpec.weight.toFixed(1)} g · ${product.pricingSpec.diamondCt.toFixed(2)} ct diamond${product.pricingSpec.colorstoneCt ? ' · ' + product.pricingSpec.colorstoneCt.toFixed(2) + ' ct colour' : ''}</p>
        <button type="button" class="text-link" data-matrix-remove-block>Remove design</button>
      </header>
      <div class="matrix-scroll" tabindex="0" role="region" aria-label="${escapeHtml(product.name)} order matrix"><table class="matrix-table">
        <caption class="sr-only">Quantities for ${escapeHtml(product.name)} by metal purity, gemstone variant and size</caption>
        <thead><tr><th scope="col">Metal</th><th scope="col">Gemstone variant</th>${sizes.map((s) => `<th scope="col" class="num">${escapeHtml(s)}</th>`).join('')}<th scope="col" class="num">Pieces</th><th scope="col" class="num">Unit</th><th scope="col" class="num">Total</th><th scope="col"><span class="sr-only">Remove</span></th></tr></thead>
        <tbody>${block.rows.map((r) => rowMarkup(block, product, r)).join('')}</tbody>
        <tfoot><tr><th scope="row" colspan="${2 + sizes.length}">Design subtotal</th><td class="num" data-cell="block-pieces">0</td><td></td><td class="num strong" data-cell="block-total">—</td><td></td></tr></tfoot>
      </table></div>
      <button type="button" class="text-link add-row" data-matrix-add-row>+ Add metal / gemstone variant</button>
    </article>`;
  }
  function render() {
    host.innerHTML = model.blocks.map(blockMarkup).join('') || '<p class="matrix-empty">No designs yet. Add a design to start your order.</p>';
    update();
  }

  function collect() {
    const lines = [];
    model.blocks.forEach((block) => {
      const product = productBySku(block.sku);
      block.rows.forEach((row) => {
        const unit = matrixUnitPrice(product, row.purity, row.variant);
        Object.entries(row.qty).forEach(([size, qty]) => {
          if (!(qty > 0)) return;
          lines.push({ sku: product.sku, name: product.name, purity: row.purity, gemstone: row.variant, size, qty, unitPrice: unit, lineTotal: GAP.round2(unit * qty) });
        });
      });
    });
    return lines;
  }
  function update() {
    const cur = GAP.getCurrency();
    let totalQty = 0, grand = 0;
    model.blocks.forEach((block) => {
      const product = productBySku(block.sku);
      const el = host.querySelector(`[data-block="${block.id}"]`);
      if (!el) return;
      let bq = 0, bt = 0;
      block.rows.forEach((row) => {
        const tr = el.querySelector(`[data-row="${row.id}"]`);
        if (!tr) return;
        const unit = matrixUnitPrice(product, row.purity, row.variant);
        const pieces = Object.values(row.qty).reduce((t, q) => t + (q > 0 ? q : 0), 0);
        const total = GAP.round2(unit * pieces);
        tr.querySelector('[data-cell="pieces"]').textContent = pieces.toLocaleString('en-US');
        tr.querySelector('[data-cell="unit"]').textContent = GAP.formatMoney(unit);
        tr.querySelector('[data-cell="total"]').textContent = pieces ? GAP.formatMoney(total) : '—';
        bq += pieces; bt += total;
      });
      el.querySelector('[data-cell="block-pieces"]').textContent = bq.toLocaleString('en-US');
      el.querySelector('[data-cell="block-total"]').textContent = bq ? GAP.formatMoney(GAP.round2(bt)) : '—';
      totalQty += bq; grand += bt;
    });
    grand = GAP.round2(grand);
    if (summary) {
      summary.querySelector('[data-bulk-pieces]').textContent = totalQty.toLocaleString('en-US');
      summary.querySelector('[data-bulk-total]').textContent = GAP.formatMoney(grand);
      summary.querySelector('[data-bulk-currency]').textContent = cur;
      summary.querySelectorAll('[data-bulk-export]').forEach((b) => { b.disabled = totalQty === 0; });
      const submitButton = document.querySelector('[data-bulk-submit]');
      if (submitButton) submitButton.disabled = totalQty === 0;
    }
    persist();
  }

  function getQuote() {
    const lines = collect();
    const now = new Date();
    const fx = GAP.getFx();
    return {
      ref: GAP.makeQuoteRef(now), date: now.toISOString().slice(0, 10), currency: GAP.getCurrency(),
      hkdPerUsd: fx.hkdPerUsd, rateSource: fx.source === 'live' ? 'live rate (open.er-api.com)' : 'standard rate 7.80',
      lines, totalQty: lines.reduce((t, l) => t + l.qty, 0), grandTotal: GAP.round2(lines.reduce((t, l) => t + l.lineTotal, 0))
    };
  }

  const findBlock = (el) => model.blocks.find((b) => b.id === el.closest('[data-block]')?.dataset.block);
  const findRow = (el, block) => block?.rows.find((r) => r.id === el.closest('[data-row]')?.dataset.row);

  host.addEventListener('input', (event) => {
    const input = event.target.closest('[data-matrix-qty]');
    if (!input) return;
    const block = findBlock(input), row = findRow(input, block);
    if (!row) return;
    const value = Math.max(0, Math.min(9999, Math.floor(Number(input.value)) || 0));
    if (value) row.qty[input.dataset.matrixQty] = value; else delete row.qty[input.dataset.matrixQty];
    update();                                   // text-only update: typing focus is never lost
  });
  host.addEventListener('change', (event) => {
    const t = event.target;
    const block = findBlock(t);
    if (!block) return;
    if (t.matches('[data-matrix-product]')) {
      block.sku = t.value; block.rows = [newRow()]; render();
    } else if (t.matches('[data-matrix-purity], [data-matrix-variant]')) {
      const row = findRow(t, block);
      if (t.matches('[data-matrix-purity]')) row.purity = t.value; else row.variant = t.value;
      update();
    }
  });
  host.addEventListener('click', (event) => {
    const t = event.target;
    const block = findBlock(t);
    if (t.closest('[data-matrix-add-row]') && block) { block.rows.push(newRow()); render(); }
    else if (t.closest('[data-matrix-remove-row]') && block) {
      block.rows = block.rows.filter((r) => r.id !== t.closest('[data-row]').dataset.row);
      if (!block.rows.length) block.rows.push(newRow());
      render();
    } else if (t.closest('[data-matrix-remove-block]') && block) { model.blocks = model.blocks.filter((b) => b !== block); render(); }
  });

  document.querySelector('[data-bulk-add-design]')?.addEventListener('click', () => {
    const used = new Set(model.blocks.map((b) => b.sku));
    const next = catalogue().find((p) => !used.has(p.sku)) || catalogue()[0];
    model.blocks.push({ id: uid(), sku: next.sku, rows: [newRow()] });
    render();
    host.lastElementChild?.querySelector('input')?.focus();
  });
  document.querySelector('[data-bulk-clear]')?.addEventListener('click', () => {
    model.blocks.forEach((b) => b.rows.forEach((r) => { r.qty = {}; }));
    render();
  });
  document.querySelector('[data-bulk-export="csv"]')?.addEventListener('click', () => GAP.exportQuotationCsv(getQuote()));
  document.querySelector('[data-bulk-export="pdf"]')?.addEventListener('click', () => GAP.exportQuotationPdf(getQuote(), sheet));
  const submitButton = document.querySelector('[data-bulk-submit]');
  const submitStatus = document.querySelector('[data-bulk-submit-status]');
  submitButton?.addEventListener('click', async () => {
    const q = getQuote();
    if (!q.totalQty || typeof GAP.submitBulkQuote !== 'function') return;
    submitButton.disabled = true;
    if (submitStatus) submitStatus.textContent = 'Sending…';
    try {
      const result = await GAP.submitBulkQuote(q);
      if (result.skipped) {
        if (submitStatus) submitStatus.textContent = 'Configure data-bulk-api-endpoint to connect your backend.';
      } else if (submitStatus) {
        submitStatus.textContent = 'RFQ sent successfully.';
      }
    } catch (error) {
      if (submitStatus) submitStatus.textContent = error.message || 'Could not send RFQ.';
    } finally {
      submitButton.disabled = false;
    }
  });
  window.addEventListener('goldage:pricing-change', update);

  render();
  return { getQuote, model: () => model };
})();

window.addEventListener('goldage:pricing-change', refreshPriceTags);
refreshPriceTags();

/* Public catalogue API — used by buyer-tools.js (search palette, product links, shortlist & compare). */
function priceLabel(product) {
  if (!GAP || !product?.pricingSpec) return 'Request a quotation';
  return GAP.formatMoney(GAP.unitPrice(variantPricingInput(product, DEFAULT_PURITY, AS_SHOWN)));
}
window.GoldAgeCatalogue = Object.freeze({
  products,
  productBySku,
  showProduct: (sku) => showProduct(productBySku(sku)),
  addToQuote,
  quoteSkus: () => quoteItems.map((item) => item.sku),
  openQuoteBasket,
  closeDialog,
  priceLabel,
  appearanceLabel,
  escapeHtml,
  translatedText,
  zhText: (english) => zhTranslations[english] || '',
  applyLanguage,
  // Adds entries to the shared dictionary and re-translates anything already on screen.
  addTranslations: (entries) => { I18N.add(entries); if (I18N.language() === 'zh-Hant') I18N.apply(document); },
  language: () => currentLanguage,
  filterCatalogue(query = '', category = 'All', { scroll = true } = {}) {
    const validCategory = category === 'All' || products.some((product) => product.category === category) ? category : 'All';
    catalogueSearch.value = query;
    state.query = query;
    state.category = validCategory;
    const categorySelect = document.querySelector('[data-filter="category"]');
    if (categorySelect) categorySelect.value = validCategory;
    if (validCategory !== 'All') syncMobileCategoryTabs(validCategory);
    renderProducts();
    if (scroll) document.querySelector('#gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  categoryCount: (category) => products.filter((product) => product.category === category).length
});
document.dispatchEvent(new CustomEvent('goldage:catalogue-ready'));
});
