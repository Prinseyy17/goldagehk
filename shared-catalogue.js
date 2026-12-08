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

// GoldAge catalogue pages, sent to buyers as a link.
//   index.html?catalogue=all                                           every design, grouped by theme
//   index.html?catalogue=GA-RG-1001,GA-NK-1002&title=Bridal%20rings&for=ABC%20Trading     chosen designs
//   optional: &group=theme|category|none   &prices=no (hides prices)
// The homepage then shows only those designs, with grouping by theme or category, a grid or lookbook layout,
// HKD/USD prices, print / save as PDF, and "request a quote" for the designs the buyer picks (they go into the normal
// RFQ basket). Each design shows its theme, stones, diamond setting (where known), metal and weights.
// The link itself says what to show, so no backend is needed; designs come from the catalogue (catalogue-data.js or
// the database). Links for chosen designs are made from the shortlist: "Share as catalogue" (buyer-tools.js).
// Loaded in <head> without defer, so the homepage sections are hidden before anything is drawn.
(function (root) {
  'use strict';
  const doc = root.document;
  const params = new URLSearchParams(root.location.search);
  if (!params.has('catalogue')) return;
  doc.documentElement.classList.add('ga-share-mode');   // shared-catalogue.css hides the homepage sections

  const MAX_DESIGNS = 60;            // for links that list designs; the full catalogue has no limit
  const LAYOUT_KEY = 'goldage-share-layout';
  const CATEGORY_ORDER = ['Ring', 'Necklace', 'Bracelet', 'Bangle', 'Earring', 'Pendant'];
  const CATEGORY_TITLES = { Ring: 'Rings', Necklace: 'Necklaces', Bracelet: 'Bracelets', Bangle: 'Bangles', Earring: 'Earrings', Pendant: 'Pendants' };
  let built = false;

  // If the catalogue never loads (a script error), show the normal homepage rather than an empty page.
  const fallback = setTimeout(() => { if (!built) doc.documentElement.classList.remove('ga-share-mode'); }, 12000);

  const start = () => {
    (root.GoldAgeCatalogueReady || Promise.resolve()).then(() => {
      // script.js publishes window.GoldAgeCatalogue once the catalogue is ready; buyer-tools.js starts right after it.
      const go = () => setTimeout(() => { if (root.GoldAgeCatalogue && !built) build(root.GoldAgeCatalogue); }, 0);
      if (root.GoldAgeCatalogue) go();
      else doc.addEventListener('goldage:catalogue-ready', go, { once: true });
    });
  };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start, { once: true });
  else start();

  const clip = (value) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const slug = (value) => String(value).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other';
  const store = {
    get(key) { try { return root.localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { root.localStorage.setItem(key, value); } catch { /* storage unavailable */ } }
  };

  function build(api) {
    built = true;
    clearTimeout(fallback);
    const esc = api.escapeHtml;
    const main = doc.querySelector('main');
    if (!main) return;

    api.addTranslations({
      'Shared catalogue': '分享目錄',
      'Complete catalogue': '完整目錄',
      'Full catalogue': '完整目錄',
      'Prepared for': '專為',
      'Selected designs': '精選設計',
      'designs': '款設計',
      'themes': '個主題',
      'Indicative prices at 18K, as photographed, per piece': '參考價格以 18K、相片所示款式及每件計算',
      'Prices on request': '價格請查詢',
      'Catalogue options': '目錄選項',
      'Group by': '分組方式',
      'Theme': '主題',
      'Category': '類別',
      'No groups': '不分組',
      'Layout': '版面',
      'Grid': '格狀',
      'Lookbook': '畫冊',
      'Currency': '貨幣',
      'Display currency': '顯示貨幣',
      'Jump to': '跳至',
      'Print or save PDF': '列印或儲存 PDF',
      'Copy link': '複製連結',
      'Link copied ✓': '已複製連結 ✓',
      'Copy this link:': '請複製此連結：',
      'Pick': '挑選',
      'Indicative': '參考價格',
      'Price': '價格',
      'Request a quotation': '索取報價',
      'View details →': '查看詳情 →',
      'Stones': '寶石',
      'Diamond setting': '鑲嵌方式',
      'Metal': '金屬',
      'Finish': '外觀',
      'Gold weight': '金重',
      'Diamond weight': '鑽石重量',
      'Colorstone weight': '彩寶重量',
      'Reference size': '參考尺寸',
      'Minimum order': '最低訂量',
      'Lead time': '交貨期',
      'No minimum': '不設最低訂量',
      'Other': '其他',
      'pieces': '件',
      'Rings': '戒指', 'Necklaces': '頸鏈', 'Bracelets': '手鏈', 'Bangles': '手鐲', 'Earrings': '耳環', 'Pendants': '吊墜',
      'Pick the designs you want, or ask about all of them.': '挑選您想要的設計，或查詢全部設計。',
      'picked': '款已挑選',
      'Clear picks': '清除挑選',
      'Request a quote for all designs →': '為全部設計索取報價 →',
      'Add picked designs to RFQ basket →': '將已挑選設計加入詢價清單 →',
      'Browse the full catalogue →': '瀏覽完整目錄 →',
      'Some designs in this link are no longer in the catalogue.': '此連結中部分設計已不在目錄內。',
      'This link shows the first 60 designs.': '此連結只顯示首 60 款設計。',
      'None of the designs in this link are in the catalogue any more.': '此連結中的設計已全部不在目錄內。',
      'The catalogue could not be loaded just now. Please try again in a moment.': '目前無法載入產品目錄，請稍後再試。',
      'Indicative prices are a guide only; GoldAge confirms the final quotation.': '參考價格僅供參考，最終報價以 GoldAge 確認為準。'
    });

    /* ---------------------------------------------------------------- what the link asks for */
    const isAll = /^all$/i.test((params.get('catalogue') || '').trim());
    const asked = isAll
      ? api.products.map((p) => p.sku)
      : [...new Set((params.get('catalogue') || '').split(',').map((sku) => sku.trim().toUpperCase()).filter(Boolean))];
    const found = asked.map((sku) => api.productBySku(sku)).filter(Boolean);
    const items = isAll ? found : found.slice(0, MAX_DESIGNS);
    const order = new Map(items.map((p, index) => [p.sku, index]));
    // Database version: if the catalogue could not be reached, say so instead of "no longer in the catalogue".
    const unavailable = root.GoldAgeCatalogueData?.status === 'unavailable';
    const title = clip(params.get('title'));
    const preparedFor = clip(params.get('for'));
    const showPrices = !/^(no|0|false|off)$/i.test(params.get('prices') || '');
    const defaultGroup = isAll ? 'theme' : 'none';
    let groupBy = ['theme', 'category', 'none'].includes(params.get('group')) ? params.get('group') : defaultGroup;
    const picked = new Set();
    const pageTitle = () => title || api.translatedText(isAll ? 'Full catalogue' : 'Selected designs');

    // Catalogue pages stay out of search engines.
    if (!doc.querySelector('meta[name="robots"]')) {
      const meta = doc.createElement('meta');
      meta.name = 'robots';
      meta.content = 'noindex';
      doc.head.append(meta);
    }
    // The browser tab shows the catalogue's title; i18n.js resets the title when it re-translates, so it is put back.
    const keepTitle = () => {
      const wanted = `${pageTitle()} | GoldAge HK`;
      if (doc.title !== wanted) doc.title = wanted;
    };
    const titleElement = doc.querySelector('title');
    if (titleElement) new MutationObserver(keepTitle).observe(titleElement, { childList: true, characterData: true, subtree: true });

    /* ---------------------------------------------------------------- one design */
    const kept = (value) => (value && value !== 'To be confirmed' && value !== 'Not specified' ? value : '');
    function specRows(p) {
      const spec = p.pricingSpec;
      const rows = [
        ['Stones', kept(p.stone) && esc(p.stone)],
        ['Diamond setting', kept(p.setting) && esc(p.setting)],
        kept(p.metal) ? ['Metal', esc(p.metal)] : ['Finish', kept(p.finish) && esc(p.finish)],
        ['Gold weight', spec?.weight ? `${spec.weight.toFixed(2)} g` : ''],
        ['Diamond weight', spec?.diamondCt ? `${spec.diamondCt.toFixed(2)} ct` : ''],
        ['Colorstone weight', spec?.colorstoneCt ? `${spec.colorstoneCt.toFixed(2)} ct` : ''],
        ['Reference size', kept(p.referenceSize) && esc(p.referenceSize)],
        ['Minimum order', Number.isInteger(p.moq) && p.moq > 0 ? `${p.moq} <span>${esc(p.moqUnit || 'pieces')}</span>` : '<span>No minimum</span>'],
        ['Lead time', kept(p.leadTime) && esc(p.leadTime)]
      ].filter(([, value]) => value);
      return rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
    }
    function priceBlock(p) {
      if (!showPrices) return '';
      return p.pricingSpec
        // " · 18K" is left out on phones, where the card is too narrow for it (the heading already says 18K).
        ? `<div class="ga-share-price"><small>Indicative<span class="ga-share-karat" data-no-translate> · 18K</span></small><strong data-price-sku="${esc(p.sku)}">${esc(api.priceLabel(p))}</strong></div>`
        : '<div class="ga-share-price is-quote"><small>Price</small><strong>Request a quotation</strong></div>';
    }
    // The line under the name: category and theme, leaving out whichever the section heading already says.
    function kind(p) {
      const parts = [];
      if (groupBy !== 'category') parts.push(p.category);
      if (groupBy !== 'theme' && p.theme) parts.push(p.theme);
      return parts.map((part) => `<span>${esc(part)}</span>`).join(' · ');
    }
    const card = (p, nameTag) => `
      <li class="ga-share-card" data-sku="${esc(p.sku)}">
        <button type="button" class="ga-share-photo" data-share-open="${esc(p.sku)}" aria-label="${esc(p.name)}"><img src="${esc(p.image)}" alt="${esc(p.alt || p.name)}" loading="lazy" decoding="async"></button>
        <div class="ga-share-body">
          <div class="ga-share-top">
            <span class="ga-share-sku">${esc(p.sku)}</span>
            <label class="ga-share-pick"><input type="checkbox" data-share-pick="${esc(p.sku)}"><span>Pick</span></label>
          </div>
          <${nameTag} class="ga-share-name">${esc(p.name)}</${nameTag}>
          ${kind(p) ? `<div class="ga-share-kind">${kind(p)}</div>` : ''}
          ${priceBlock(p)}
          <dl class="ga-share-spec">${specRows(p)}</dl>
          <button type="button" class="ga-share-link ga-share-more" data-share-open="${esc(p.sku)}">View details →</button>
        </div>
      </li>`;

    /* ---------------------------------------------------------------- groups (theme, category or none) */
    const byCatalogueOrder = (a, b) => (CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)) || (order.get(a.sku) - order.get(b.sku));
    function groups() {
      if (groupBy === 'none') return [{ key: 'all', title: '', items }];
      const map = new Map();
      for (const p of items) {
        const key = groupBy === 'theme' ? (p.theme || 'Other') : p.category;
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(p);
      }
      const list = [...map].map(([key, members]) => ({
        key,
        title: groupBy === 'theme' ? key : (CATEGORY_TITLES[key] || key),
        items: members.sort(byCatalogueOrder)
      }));
      // Themes: largest first, then A–Z. Categories: the site's usual order.
      return groupBy === 'theme'
        ? list.sort((a, b) => (b.items.length - a.items.length) || a.title.localeCompare(b.title))
        : list.sort((a, b) => CATEGORY_ORDER.indexOf(a.key) - CATEGORY_ORDER.indexOf(b.key));
    }
    function listMarkup() {
      const sets = groups();
      if (groupBy === 'none') return `<ul class="ga-share-grid">${items.map((p) => card(p, 'h2')).join('')}</ul>`;
      const index = `<nav class="ga-share-index" aria-label="Jump to"><span class="ga-share-index-label">Jump to</span>${sets.map((g) => `<button type="button" data-share-jump="ga-group-${slug(g.key)}"><span>${esc(g.title)}</span> <b>${g.items.length}</b></button>`).join('')}</nav>`;
      return index + sets.map((g) => `
        <section class="ga-share-group" id="ga-group-${slug(g.key)}" aria-labelledby="ga-group-title-${slug(g.key)}">
          <h2 class="ga-share-group-title" id="ga-group-title-${slug(g.key)}"><span>${esc(g.title)}</span> <b>${g.items.length}</b></h2>
          <ul class="ga-share-grid">${g.items.map((p) => card(p, 'h3')).join('')}</ul>
        </section>`).join('');
    }
    const themeCount = new Set(items.map((p) => p.theme || 'Other')).size;

    /* ---------------------------------------------------------------- the page */
    const notes = isAll ? '' : [
      found.length && found.length < asked.length ? 'Some designs in this link are no longer in the catalogue.' : '',
      found.length > MAX_DESIGNS ? 'This link shows the first 60 designs.' : ''
    ].filter(Boolean).map((note) => `<div class="ga-share-note">${note}</div>`).join('');
    const browseHref = esc(root.location.pathname || './');
    const host = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(root.location.host) ? '' : root.location.host;
    const toggle = (label, attr, options, extra = '') => `
      <div class="ga-share-control"><span class="ga-share-control-label" aria-hidden="true">${label}</span>
        <div class="currency-toggle" role="group" aria-label="${label}"${extra}>${options.map(([value, text]) => `<button type="button" ${attr}="${value}" aria-pressed="false">${text}</button>`).join('')}</div>
      </div>`;

    const section = doc.createElement('section');
    section.className = 'ga-share';
    section.id = 'shared-catalogue';
    section.setAttribute('aria-labelledby', 'ga-share-title');
    section.innerHTML = `
      <div class="ga-share-brand" data-no-translate>GoldAge Jewellery Limited · Hong Kong</div>
      <header class="ga-share-head">
        <div class="ga-share-intro">
          <div class="ga-share-eyebrow"><span>${isAll ? 'Complete catalogue' : 'Shared catalogue'}</span>${preparedFor ? ` <span class="ga-share-for">· <span>Prepared for</span> <b data-no-translate>${esc(preparedFor)}</b></span>` : ''}</div>
          <h1 id="ga-share-title"${title ? ' data-no-translate' : ''}>${esc(title || (isAll ? 'Full catalogue' : 'Selected designs'))}</h1>
          <div class="ga-share-meta"><b>${items.length}</b> <span>designs</span>${isAll ? ` · <b>${themeCount}</b> <span>themes</span>` : ''} · <span>${showPrices ? 'Indicative prices at 18K, as photographed, per piece' : 'Prices on request'}</span></div>
          ${notes}
        </div>
        ${items.length ? `<div class="ga-share-tools" role="toolbar" aria-label="Catalogue options">
          ${toggle('Group by', 'data-share-group', [['theme', 'Theme'], ['category', 'Category'], ['none', 'No groups']])}
          ${toggle('Layout', 'data-share-layout', [['grid', 'Grid'], ['lookbook', 'Lookbook']])}
          ${showPrices ? toggle('Currency', 'data-currency', [['HKD', 'HKD'], ['USD', 'USD']], ' data-currency-toggle') : ''}
          <div class="ga-share-actions">
            <button type="button" class="secondary-button ga-share-print" data-share-print>Print or save PDF</button>
            <button type="button" class="ga-share-link" data-share-copy>Copy link</button>
          </div>
          <output class="ga-share-status" aria-live="polite" data-share-status></output>
        </div>` : ''}
      </header>
      ${items.length ? `<div class="ga-share-list" data-share-list data-layout="grid"></div>
      <div class="ga-share-bar" data-share-bar>
        <div class="ga-share-bar-text" data-share-bar-text></div>
        <div class="ga-share-bar-actions">
          <button type="button" class="ga-share-link" data-share-clear hidden>Clear picks</button>
          <button type="button" class="primary-button" data-share-rfq></button>
        </div>
      </div>` : `<p class="ga-share-empty">${unavailable ? 'The catalogue could not be loaded just now. Please try again in a moment.' : 'None of the designs in this link are in the catalogue any more.'}</p>`}
      ${isAll ? '' : `<p class="ga-share-browse"><a class="ga-share-link" href="${browseHref}">Browse the full catalogue →</a></p>`}
      <div class="ga-share-print-note"><span>Indicative prices are a guide only; GoldAge confirms the final quotation.</span>${host ? ` <span data-no-translate>${esc(host)}</span>` : ''}</div>`;
    main.prepend(section);

    const $ = (selector) => section.querySelector(selector);
    const list = $('[data-share-list]');
    const status = $('[data-share-status]');
    const say = (text, extra = '') => { if (!status) return; status.textContent = text; api.applyLanguage(status); if (extra) status.append(` ${extra}`); };
    const press = (attr, value) => section.querySelectorAll(`[${attr}]`).forEach((button) => button.setAttribute('aria-pressed', String(button.getAttribute(attr) === value)));
    // The HKD/USD switch follows the currency the visitor last chose (manufacturing.js keeps it).
    press('data-currency', root.GoldAgePricing?.getCurrency?.() || 'HKD');

    /* ---------------------------------------------------------------- picking and the quote bar */
    function syncBar() {
      const text = $('[data-share-bar-text]');
      const rfq = $('[data-share-rfq]');
      if (!text || !rfq) return;
      text.innerHTML = picked.size ? `<b>${picked.size}</b> <span>picked</span>` : '<span>Pick the designs you want, or ask about all of them.</span>';
      rfq.textContent = picked.size ? 'Add picked designs to RFQ basket →' : 'Request a quote for all designs →';
      $('[data-share-clear]').hidden = !picked.size;
      $('[data-share-bar]').classList.toggle('has-picks', picked.size > 0);
      section.querySelectorAll('[data-share-pick]').forEach((box) => {
        box.checked = picked.has(box.dataset.sharePick);
        box.closest('.ga-share-card')?.classList.toggle('is-picked', box.checked);
      });
      api.applyLanguage($('[data-share-bar]'));
    }
    // The quote bar stays at the bottom of the screen; the "Top" button sits just above it (shared-catalogue.css).
    const bar = $('[data-share-bar]');
    if (bar && 'ResizeObserver' in root) {
      new ResizeObserver(() => doc.documentElement.style.setProperty('--ga-share-bar-h', `${Math.ceil(bar.offsetHeight)}px`)).observe(bar);
    }

    /* ---------------------------------------------------------------- drawing the designs; grouping and layout */
    function render() {
      if (!list) return;
      list.innerHTML = listMarkup();
      press('data-share-group', groupBy);
      syncBar();
      api.applyLanguage(list);
    }
    function setGroup(next) {
      groupBy = ['theme', 'category', 'none'].includes(next) ? next : defaultGroup;
      render();
      // Keep the choice in the page address, so "Copy link" shares the same view.
      const parts = root.location.search.slice(1).split('&').filter((part) => part && !part.startsWith('group='));
      if (groupBy !== defaultGroup) parts.push(`group=${groupBy}`);
      try { root.history.replaceState(root.history.state, '', `${root.location.pathname}?${parts.join('&')}${root.location.hash}`); } catch { /* opaque-origin previews */ }
    }
    function setLayout(layout) {
      const next = layout === 'lookbook' ? 'lookbook' : 'grid';
      if (list) list.dataset.layout = next;
      press('data-share-layout', next);
      store.set(LAYOUT_KEY, next);
    }
    render();
    setLayout(store.get(LAYOUT_KEY));

    section.addEventListener('change', (event) => {
      const box = event.target.closest('[data-share-pick]');
      if (!box) return;
      if (box.checked) picked.add(box.dataset.sharePick); else picked.delete(box.dataset.sharePick);
      syncBar();
    });

    /* ---------------------------------------------------------------- copy link and print */
    async function copyText(text) {
      try { await root.navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
      const field = Object.assign(doc.createElement('textarea'), { value: text, readOnly: true });
      field.className = 'ga-copy-buffer';
      doc.body.append(field);
      field.select();
      let copied = false;
      try { copied = doc.execCommand('copy'); } catch { copied = false; }
      field.remove();
      return copied;
    }
    // Photos further down the page load lazily; load them all before printing so none print blank.
    const loadAllPhotos = () => Promise.race([
      Promise.all([...section.querySelectorAll('img')].map((img) => {
        img.loading = 'eager';
        return img.complete ? null : new Promise((done) => { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); });
      })),
      new Promise((done) => setTimeout(done, 8000))
    ]);
    root.addEventListener('beforeprint', () => section.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; }));

    section.addEventListener('click', async (event) => {
      const t = event.target;
      const group = t.closest('[data-share-group]');
      if (group) { setGroup(group.dataset.shareGroup); return; }
      const layout = t.closest('[data-share-layout]');
      if (layout) { setLayout(layout.dataset.shareLayout); return; }
      const jump = t.closest('[data-share-jump]');
      if (jump) { doc.getElementById(jump.dataset.shareJump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const open = t.closest('[data-share-open]');
      if (open) { api.showProduct(open.dataset.shareOpen); return; }
      if (t.closest('[data-share-clear]')) { picked.clear(); syncBar(); return; }
      if (t.closest('[data-share-rfq]')) {
        const chosen = picked.size ? items.filter((p) => picked.has(p.sku)) : items;
        const inBasket = new Set(api.quoteSkus());
        chosen.filter((p) => !inBasket.has(p.sku)).forEach((p) => api.addToQuote(p.sku, null));
        api.openQuoteBasket();
        return;
      }
      if (t.closest('[data-share-copy]')) {
        const link = root.location.href.split('#')[0];
        if (await copyText(link)) say('Link copied ✓');
        else say('Copy this link:', link);
        return;
      }
      if (t.closest('[data-share-print]')) {
        const button = t.closest('[data-share-print]');
        button.disabled = true;
        await loadAllPhotos();
        button.disabled = false;
        root.print();
      }
    });

    /* ---------------------------------------------------------------- links to hidden homepage sections leave the catalogue view */
    doc.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      const id = link?.getAttribute('href').slice(1);
      const target = id && doc.getElementById(id);
      if (!target || target === main || !main.contains(target) || section.contains(target)) return;
      event.preventDefault();
      root.location.href = `${root.location.pathname}#${id}`;
    }, true);

    api.applyLanguage(section);
    keepTitle();
  }
})(window);
