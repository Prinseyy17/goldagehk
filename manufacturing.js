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

/*!
 * manufacturing.js — GoldAge shared pricing engine
 * Loaded by index.html (before script.js) and manufacturing.html.
 *
 *   1. Price engine      base USD → ×1.4 selling price → HKD / USD
 *   2. Live FX           open.er-api.com with 7.80 HKD fallback, cached
 *   3. Currency toggle   every [data-currency-toggle] on the page stays in sync
 *   4. Job-card parser   parseJobCard(), filterStones(), formatStone(), selfTest()
 *   5. Quotation export  CSV (Blob URL + UTF-8 BOM) and PDF (styled window.print())
 *   6. Page widgets      price calculator + job-card grid (manufacturing.html)
 *
 * The pure core has no DOM dependency, so it can be unit-tested in Node:
 *   node -e "const g=require('./manufacturing.js');console.log(g.selfTest())"
 */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. CONFIGURATION + PRICE ENGINE
   * ------------------------------------------------------------------ */
  const CONFIG = {
    // USD cost rates
    rates: { goldPerGram: 110, diamondPerCt: 150, colorstonePerCt: 100, labourPerGram: 30 },
    markup: 1.4,                       // retail multiplier applied to base cost
    fallbackHkdPerUsd: 7.8,            // used whenever the live API is unreachable
    fxUrl: 'https://open.er-api.com/v6/latest/USD',
    fxTtlMs: 6 * 60 * 60 * 1000,       // reuse a fetched rate for six hours
    fxTimeoutMs: 6000,
    // The agreed formula prices gold by weight only. Set a factor here
    // (for example { '9K': 0.375 }) if purity should ever change the gold cost.
    purityFactor: { '9K': 1, '10K': 1, '14K': 1, '18K': 1, '21K': 1, '24K': 1 },
    currencies: { HKD: { symbol: 'HK$', label: 'HKD' }, USD: { symbol: 'US$', label: 'USD' } }
  };

  const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const round4 = (n) => Math.round((Number(n) + Number.EPSILON) * 10000) / 10000;
  const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };

  /**
   * Price ONE piece.
   *   Gold      = weight × 110
   *   Diamond   = diamond ct × 150
   *   Colour    = colorstone ct × 100
   *   Labour    = weight per item × 30
   *   Selling   = base × 1.4
   * Inputs are per piece; lot totals are simply unit × quantity (the formula is linear).
   */
  function priceItem(input = {}) {
    const r = CONFIG.rates;
    const weight = num(input.weight);
    const factor = CONFIG.purityFactor[input.purity] ?? 1;
    const gold = weight * r.goldPerGram * factor;
    const diamond = num(input.diamondCt) * r.diamondPerCt;
    const colorstone = num(input.colorstoneCt) * r.colorstonePerCt;
    const labour = weight * r.labourPerGram;
    const baseUsd = gold + diamond + colorstone + labour;
    return {
      goldUsd: round2(gold), diamondUsd: round2(diamond), colorstoneUsd: round2(colorstone), labourUsd: round2(labour),
      baseUsd: round2(baseUsd),
      sellUsd: round2(baseUsd * CONFIG.markup)
    };
  }

  /* Currency / rate state ------------------------------------------- */
  const fx = { hkdPerUsd: CONFIG.fallbackHkdPerUsd, source: 'fallback', updated: null };
  let currency = 'HKD';

  const safeStore = {
    get(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { root.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  function convert(usd, cur) { return round2(usd * ((cur || currency) === 'HKD' ? fx.hkdPerUsd : 1)); }
  function unitPrice(input, cur) { return convert(priceItem(input).sellUsd, cur); }
  function formatMoney(amount, cur) {
    const c = CONFIG.currencies[cur || currency] || CONFIG.currencies.HKD;
    return c.symbol + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function emitChange() {
    if (root.document && root.dispatchEvent && typeof root.CustomEvent === 'function') {
      root.dispatchEvent(new root.CustomEvent('goldage:pricing-change', { detail: { currency, fx: { ...fx } } }));
    }
  }
  function setCurrency(next) {
    if (!CONFIG.currencies[next] || next === currency) return;
    currency = next;
    safeStore.set('goldage-currency', next);
    emitChange();
  }

  /**
   * Fetch live HKD rate. Never throws: any failure keeps the 7.80 fallback.
   * `fetchImpl` is injectable for tests.
   */
  async function loadRates(fetchImpl) {
    const doFetch = fetchImpl || (root.fetch && root.fetch.bind(root));
    // 1) reuse a recent cached rate
    try {
      const cached = JSON.parse(safeStore.get('goldage-fx') || 'null');
      if (cached && Date.now() - cached.t < CONFIG.fxTtlMs && cached.rate > 0) {
        fx.hkdPerUsd = cached.rate; fx.source = 'live'; fx.updated = new Date(cached.t); emitChange(); return fx;
      }
    } catch (e) { /* ignore corrupt cache */ }
    // 2) live request with timeout
    if (!doFetch) { emitChange(); return fx; }
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), CONFIG.fxTimeoutMs) : null;
    try {
      const res = await doFetch(CONFIG.fxUrl, ctl ? { signal: ctl.signal } : undefined);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const rate = Number(data && data.rates && data.rates.HKD);
      if (!(rate > 1 && rate < 20)) throw new Error('Implausible HKD rate');
      fx.hkdPerUsd = rate; fx.source = 'live'; fx.updated = new Date();
      safeStore.set('goldage-fx', JSON.stringify({ rate, t: Date.now() }));
    } catch (e) {
      fx.hkdPerUsd = CONFIG.fallbackHkdPerUsd; fx.source = 'fallback'; fx.updated = null;
    } finally { if (timer) clearTimeout(timer); }
    emitChange();
    return fx;
  }

  /* ------------------------------------------------------------------ *
   * 4. JOB-CARD PARSER
   * ------------------------------------------------------------------ */
  const CUTS = ['princess', 'round', 'oval', 'pear', 'marquise', 'cushion', 'radiant', 'asscher', 'baguette', 'heart', 'trillion'];
  const COLORSTONES = ['ruby', 'sapphire', 'emerald', 'amethyst', 'aquamarine', 'topaz', 'tourmaline', 'tanzanite', 'opal', 'garnet', 'peridot', 'citrine'];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function parseStoneSegment(segment) {
    const text = segment.trim();
    if (!text) return null;
    const lower = text.toLowerCase();
    const stone = { raw: text, material: null, kind: null, cut: null, pieces: null, carats: null, caratBasis: null };

    // material
    if (/mother[\s-]*of[\s-]*pearl|\bmop\b/.test(lower)) { stone.material = 'Mother of Pearl'; stone.kind = 'pearl'; }
    else if (/\bpearls?\b/.test(lower)) { stone.material = 'Pearl'; stone.kind = 'pearl'; }
    else if (/diamonds?/.test(lower)) { stone.material = 'Diamond'; stone.kind = 'diamond'; }
    else {
      const found = COLORSTONES.find((c) => new RegExp('\\b' + c + '(?!\\s*[- ]?cut)', 'i').test(lower));
      if (found) { stone.material = cap(found); stone.kind = 'colorstone'; }
    }
    // cut ("emerald cut" is a cut, bare "emerald" is a stone)
    const cut = CUTS.find((c) => new RegExp('\\b' + c + '\\b', 'i').test(lower)) || (/emerald[\s-]*cut/.test(lower) ? 'emerald' : null);
    if (cut) stone.cut = cap(cut);
    if (!stone.material && stone.cut) { stone.material = 'Diamond'; stone.kind = 'diamond'; }  // "princess cut" ⇒ diamond

    // pieces + carats
    const pcs = lower.match(/(\d[\d,]*)\s*(?:pcs?\b|pieces?\b|stones?\b)/);
    if (pcs) stone.pieces = parseInt(pcs[1].replace(/,/g, ''), 10);
    const ct = lower.match(/(\d+(?:\.\d+)?)\s*(?:cts?\b|carats?\b)/);
    if (ct) {
      let carats = parseFloat(ct[1]);
      if (/\b(each|per\s*(?:piece|stone|pc)|\/\s*pc)\b/.test(lower) && stone.pieces) { carats = round4(carats * stone.pieces); stone.caratBasis = 'each'; }
      else stone.caratBasis = 'total';
      stone.carats = round4(carats);
    }
    if (!stone.material && stone.pieces == null && stone.carats == null) return null;
    stone.avgCaratPerPiece = stone.pieces && stone.carats ? round4(stone.carats / stone.pieces) : null;
    return stone;
  }

  /** Turn free text such as "Job Card 3746 — 92 pcs — Diamonds 3.28 ct total" into structured data. */
  function parseJobCard(text) {
    const source = String(text == null ? '' : text);
    const idMatch = source.match(/job\s*card\s*#?\s*(\d{3,6})/i);
    const body = source.replace(/^\s*job\s*card\s*#?\s*\d{3,6}\s*[:\-–—]?\s*/i, '');
    const stones = body.split(/[;\n]+|\s\+\s/).map(parseStoneSegment).filter(Boolean);
    const sum = (kind, key) => round4(stones.filter((s) => s.kind === kind).reduce((t, s) => t + (s[key] || 0), 0));
    const card = {
      id: idMatch ? idMatch[1] : null,
      source: source.trim(),
      stones,
      totalPieces: stones.reduce((t, s) => t + (s.pieces || 0), 0),
      diamondCt: sum('diamond', 'carats'),
      diamondPieces: sum('diamond', 'pieces'),
      colorstoneCt: sum('colorstone', 'carats'),
      warnings: []
    };
    if (!card.id) card.warnings.push('No job card number found.');
    if (!stones.length) card.warnings.push('No stone lines recognised.');
    stones.forEach((s) => {
      if (s.kind === 'pearl') card.warnings.push(s.material + ' is not carat-priced; quote per piece.');
      if (s.kind === 'diamond' && s.carats == null) card.warnings.push(`${s.cut ? s.cut + ' ' : ''}diamond carat weight not stated.`);
    });
    return card;
  }

  /** Keep only the stone lines that match {material, cut} (case-insensitive). */
  function filterStones(stones, criteria = {}) {
    const m = criteria.material && String(criteria.material).toLowerCase();
    const c = criteria.cut && String(criteria.cut).toLowerCase();
    return (stones || []).filter((s) => (!m || (s.material || '').toLowerCase() === m || (s.kind || '') === m) && (!c || (s.cut || '').toLowerCase() === c));
  }

  /** Human-readable single line, e.g. "92 pcs · Diamond · 3.28 ct total (avg 0.0357 ct/pc)". */
  function formatStone(s) {
    const parts = [];
    if (s.pieces != null) parts.push(`${s.pieces} ${s.pieces === 1 ? 'pc' : 'pcs'}`);
    parts.push(s.material || 'Stone');
    if (s.cut) parts.push(`${s.cut} cut`);
    if (s.carats != null) {
      let ct = `${s.carats.toFixed(2)} ct total`;
      if (s.avgCaratPerPiece) ct += ` (avg ${s.avgCaratPerPiece.toFixed(4)} ct/pc)`;
      parts.push(ct);
    }
    return parts.join(' · ');
  }

  /** Price a parsed job card. `goldWeight` = grams per item, `items` = jewellery pieces in the job (default 1). */
  function priceJobCard(card, opts = {}) {
    const items = Math.max(1, Math.floor(num(opts.items)) || 1);
    const weight = num(opts.goldWeight);
    if (!weight) return { ready: false, reason: 'Enter the gold weight per item to complete the price.' };
    const unit = priceItem({ weight, purity: opts.purity, diamondCt: card.diamondCt / items, colorstoneCt: card.colorstoneCt / items });
    return { ready: true, items, unit, unitPrice: convert(unit.sellUsd), lotTotal: round2(convert(unit.sellUsd) * items) };
  }

  /* ------------------------------------------------------------------ *
   * 5. QUOTATION EXPORT  (quote object → CSV / print sheet)
   * ------------------------------------------------------------------ */
  const csvCell = (v) => {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;   // block spreadsheet formula injection
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };

  function buildQuotationCsv(quote) {
    const rows = [
      ['GoldAge Jewellery Limited — Wholesale Quotation'],
      ['Quotation ref', quote.ref], ['Date', quote.date], ['Currency', quote.currency],
      ['Exchange rate', `1 USD = ${quote.hkdPerUsd} HKD (${quote.rateSource})`],
      ['Pricing basis', `Base cost × ${CONFIG.markup}; indicative, no minimum order quantity`],
      [],
      ['SKU', 'Design', 'Metal purity', 'Gemstone variant', 'Size', 'Quantity', `Unit price (${quote.currency})`, `Line total (${quote.currency})`]
    ];
    quote.lines.forEach((l) => rows.push([l.sku, l.name, l.purity, l.gemstone, l.size, l.qty, l.unitPrice.toFixed(2), l.lineTotal.toFixed(2)]));
    rows.push([], ['', '', '', '', 'Total pieces', quote.totalQty, '', ''], ['', '', '', '', `Grand total (${quote.currency})`, '', '', quote.grandTotal.toFixed(2)]);
    return '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
  }

  function downloadBlob(filename, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = Object.assign(document.createElement('a'), { href: url, download: filename });
    document.body.append(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
  }
  function exportQuotationCsv(quote) {
    downloadBlob(`GoldAgeHK-Quotation-${quote.ref}.csv`, buildQuotationCsv(quote), 'text/csv;charset=utf-8');
  }

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  function renderQuotationSheet(host, quote) {
    host.innerHTML = `
      <header class="qs-head"><div><p class="qs-brand">GoldAge Jewellery Limited</p><h2>Wholesale quotation</h2></div>
        <dl><div><dt>Reference</dt><dd>${esc(quote.ref)}</dd></div><div><dt>Date</dt><dd>${esc(quote.date)}</dd></div><div><dt>Currency</dt><dd>${esc(quote.currency)}</dd></div>
        <div><dt>Exchange rate</dt><dd>1 USD = ${esc(quote.hkdPerUsd)} HKD</dd></div></dl></header>
      <table><thead><tr><th>SKU</th><th>Design</th><th>Metal</th><th>Gemstone variant</th><th>Size</th><th class="num">Qty</th><th class="num">Unit (${esc(quote.currency)})</th><th class="num">Total (${esc(quote.currency)})</th></tr></thead>
      <tbody>${quote.lines.map((l) => `<tr><td>${esc(l.sku)}</td><td>${esc(l.name)}</td><td>${esc(l.purity)}</td><td>${esc(l.gemstone)}</td><td>${esc(l.size)}</td><td class="num">${l.qty}</td><td class="num">${l.unitPrice.toFixed(2)}</td><td class="num">${l.lineTotal.toFixed(2)}</td></tr>`).join('') || '<tr><td colspan="8">No quantities entered.</td></tr>'}</tbody>
      <tfoot><tr><th colspan="5">Total</th><th class="num">${quote.totalQty}</th><th></th><th class="num">${quote.grandTotal.toFixed(2)}</th></tr></tfoot></table>
      <p class="qs-note">Indicative pricing: base cost × ${CONFIG.markup}, no minimum order quantity. Final price, specification and availability are confirmed in GoldAge's written quotation. Rate source: ${esc(quote.rateSource)}.</p>`;
  }

  /** Fill the print sheet, switch the page into print mode and open the browser's PDF dialogue. */
  function exportQuotationPdf(quote, host) {
    renderQuotationSheet(host, quote);
    const html = document.documentElement;
    const previousTitle = document.title;
    document.title = `GoldAgeHK-Quotation-${quote.ref}`;
    html.classList.add('printing-quotation');
    const done = () => { html.classList.remove('printing-quotation'); document.title = previousTitle; root.removeEventListener('afterprint', done); };
    root.addEventListener('afterprint', done);
    root.print();
    setTimeout(done, 1000);
  }

  function makeQuoteRef(date = new Date()) {
    const p = (n) => String(n).padStart(2, '0');
    return `GA-${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}`;
  }

  /* ------------------------------------------------------------------ *
   * SELF-TEST  (run in Node or in the console: GoldAgePricing.selfTest())
   * ------------------------------------------------------------------ */
  function selfTest() {
    const results = [];
    const eq = (name, actual, expected) => results.push({ name, ok: JSON.stringify(actual) === JSON.stringify(expected), actual, expected });
    const saved = { ...fx }; const savedCur = currency;

    // formula: 10 g, 1 ct diamond, 2 ct colour → 1100 + 150 + 200 + 300 = 1750 → ×1.4 = 2450
    const p = priceItem({ weight: 10, diamondCt: 1, colorstoneCt: 2 });
    eq('gold cost = weight × 110', p.goldUsd, 1100);
    eq('diamond cost = ct × 150', p.diamondUsd, 150);
    eq('colorstone cost = ct × 100', p.colorstoneUsd, 200);
    eq('labour = weight × 30', p.labourUsd, 300);
    eq('base cost USD', p.baseUsd, 1750);
    eq('selling price USD (×1.4)', p.sellUsd, 2450);
    eq('selling price HKD at fallback 7.80', round2(p.sellUsd * 7.8), 19110);
    eq('zero / negative / NaN inputs are safe', priceItem({ weight: -3, diamondCt: 'x' }).sellUsd, 0);
    fx.hkdPerUsd = 7.8; currency = 'HKD';
    eq('unitPrice in HKD', unitPrice({ weight: 10, diamondCt: 1, colorstoneCt: 2 }), 19110);
    eq('unitPrice in USD', unitPrice({ weight: 10, diamondCt: 1, colorstoneCt: 2 }, 'USD'), 2450);
    eq('lot is linear (qty 7)', round2(unitPrice({ weight: 10 }, 'USD') * 7), round2(10 * 140 * 1.4 * 7));
    eq('1-piece order is valid (no MOQ)', unitPrice({ weight: 1 }, 'USD') > 0, true);

    // Job card 3746: exactly 92 pieces / 3.28 total carats
    const j1 = parseJobCard('Job Card 3746 — 92 pcs — Diamonds 3.28 ct total');
    eq('3746 id', j1.id, '3746');
    eq('3746 pieces', j1.stones[0].pieces, 92);
    eq('3746 total carats', j1.diamondCt, 3.28);
    eq('3746 average ct/pc', j1.stones[0].avgCaratPerPiece, 0.0357);
    eq('3746 format', formatStone(j1.stones[0]), '92 pcs · Diamond · 3.28 ct total (avg 0.0357 ct/pc)');
    const j1b = parseJobCard('Job Card 3746: 92 pieces diamonds, 3.28 carats');
    eq('3746 alternate wording', [j1b.stones[0].pieces, j1b.diamondCt], [92, 3.28]);
    eq('"each" basis multiplies out', parseJobCard('Job Card 1000 — 10 pcs diamond 0.05 ct each').diamondCt, 0.5);

    // Job card 3792: 2 pieces Mother of Pearl
    const j2 = parseJobCard('Job Card 3792 — 2 pcs Mother of Pearl');
    eq('3792 material', j2.stones[0].material, 'Mother of Pearl');
    eq('3792 pieces', j2.stones[0].pieces, 2);
    eq('3792 format', formatStone(j2.stones[0]), '2 pcs · Mother of Pearl');
    eq('3792 not counted as diamond/colour carats', [j2.diamondCt, j2.colorstoneCt], [0, 0]);
    eq('3792 singular', formatStone(parseJobCard('Job Card 3793 — 1 piece Mother of Pearl').stones[0]), '1 pc · Mother of Pearl');

    // Job card 4094: princess cut diamonds
    const j3 = parseJobCard('Job Card 4094 — Princess cut diamonds');
    eq('4094 cut', j3.stones[0].cut, 'Princess');
    eq('4094 material', j3.stones[0].material, 'Diamond');
    eq('4094 format', formatStone(j3.stones[0]), 'Diamond · Princess cut');
    const mixed = parseJobCard('Job Card 9999 — 12 pcs round diamonds 0.60 ct; 8 pcs princess cut diamonds 0.96 ct; 2 pcs emerald');
    const princess = filterStones(mixed.stones, { material: 'Diamond', cut: 'Princess' });
    eq('filter keeps only princess diamonds', [princess.length, princess[0].pieces, princess[0].carats], [1, 8, 0.96]);
    eq('bare "emerald" is a stone, not a cut', [mixed.stones[2].material, mixed.stones[2].cut], ['Emerald', null]);
    eq('"emerald cut" is a cut', parseJobCard('Job Card 5000 — emerald cut diamond 1.00 ct').stones[0].cut, 'Emerald');

    // job-card pricing
    fx.hkdPerUsd = 7.8;
    const lot = priceJobCard(j1, { goldWeight: 5, items: 1 });
    eq('job card price needs gold weight', priceJobCard(j1, {}).ready, false);
    eq('3746 lot price HKD', lot.lotTotal, round2(round2((5 * 110 + 3.28 * 150 + 5 * 30) * 1.4) * 7.8));

    // FX behaviour (offline tests with injected fetch)
    const store = safeStore.get;
    return Promise.resolve().then(async () => {
      const noCache = () => null;
      safeStore.get = noCache;
      await loadRates(async () => { throw new Error('offline'); });
      eq('FX failure falls back to 7.80', [fx.hkdPerUsd, fx.source], [7.8, 'fallback']);
      await loadRates(async () => ({ ok: true, json: async () => ({ rates: { HKD: 7.8123 } }) }));
      eq('FX success uses live rate', [fx.hkdPerUsd, fx.source], [7.8123, 'live']);
      await loadRates(async () => ({ ok: true, json: async () => ({ rates: { HKD: 'bad' } }) }));
      eq('FX bad payload falls back', fx.hkdPerUsd, 7.8);
      await loadRates(async () => ({ ok: false, status: 500 }));
      eq('FX HTTP error falls back', fx.source, 'fallback');
      safeStore.get = store;

      // CSV
      const quote = { ref: 'T1', date: '2026-10-06', currency: 'HKD', hkdPerUsd: 7.8, rateSource: 'fallback', totalQty: 3, grandTotal: 300,
        lines: [{ sku: 'GA-RG-TEST1', name: 'Ring, "Test"', purity: '18K', gemstone: '=cmd', size: 'US 7', qty: 3, unitPrice: 100, lineTotal: 300 }] };
      const csv = buildQuotationCsv(quote);
      eq('CSV starts with UTF-8 BOM', csv.charCodeAt(0), 0xFEFF);
      eq('CSV escapes quotes + commas', csv.includes('"Ring, ""Test"""'), true);
      eq('CSV neutralises formulas', csv.includes("'=cmd"), true);
      eq('CSV uses CRLF', csv.includes('\r\n'), true);

      Object.assign(fx, saved); currency = savedCur;
      const failed = results.filter((r) => !r.ok);
      return { passed: results.length - failed.length, failed: failed.length, total: results.length, failures: failed, results };
    });
  }

  /* ------------------------------------------------------------------ *
   * B2B QUOTE API
   * ------------------------------------------------------------------ */
  async function submitBulkQuote(quote, endpoint) {
    const target = endpoint || (root.document && root.document.body && root.document.body.dataset.bulkApiEndpoint) || root.GoldAgeBulkApiEndpoint || '';
    if (!target) return { ok: false, skipped: true, reason: 'No bulk quote API endpoint is configured.' };
    const doFetch = root.fetch && root.fetch.bind(root);
    if (!doFetch) return { ok: false, skipped: true, reason: 'Fetch is not available in this browser.' };
    const response = await doFetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ source: 'GoldAgeHK-B2B', ...quote })
    });
    const contentType = response.headers?.get?.('content-type') || '';
    const body = contentType.includes('application/json') ? await response.json().catch(() => ({})) : await response.text().catch(() => '');
    if (!response.ok) throw new Error(`Quote API returned HTTP ${response.status}`);
    return { ok: true, status: response.status, body };
  }

  /* ------------------------------------------------------------------ *
   * PUBLIC API
   * ------------------------------------------------------------------ */
  const api = {
    CONFIG, priceItem, unitPrice, convert, formatMoney, round2, round4, esc,
    loadRates, setCurrency, getCurrency: () => currency, getFx: () => ({ ...fx }),
    parseJobCard, filterStones, formatStone, priceJobCard,
    buildQuotationCsv, exportQuotationCsv, exportQuotationPdf, renderQuotationSheet, makeQuoteRef, submitBulkQuote,
    selfTest
  };
  root.GoldAgePricing = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;                       // Node: stop here, no DOM widgets

  /* ------------------------------------------------------------------ *
   * 3. CURRENCY TOGGLE + FX STATUS (all instances stay in sync)
   * ------------------------------------------------------------------ */
  function syncToggles() {
    document.querySelectorAll('[data-currency-toggle] [data-currency]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.currency === currency)));
    const text = fx.source === 'live'
      ? `Live rate · 1 USD = ${fx.hkdPerUsd.toFixed(4)} HKD${fx.updated ? ' · ' + fx.updated.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : ''}`
      : `Standard rate · 1 USD = ${fx.hkdPerUsd.toFixed(2)} HKD`;
    document.querySelectorAll('[data-fx-status]').forEach((el) => { el.textContent = text; el.dataset.source = fx.source; });
    document.documentElement.dataset.currency = currency;
  }
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-currency-toggle] [data-currency]');
    if (button) setCurrency(button.dataset.currency);
  });
  root.addEventListener('goldage:pricing-change', syncToggles);
  const stored = safeStore.get('goldage-currency');
  if (stored && CONFIG.currencies[stored]) currency = stored;

  /* ------------------------------------------------------------------ *
   * 6. PAGE WIDGETS
   * ------------------------------------------------------------------ */
  function initCalculator(form) {
    const out = document.querySelector('#price-calculator-output');
    const read = () => ({
      weight: form.elements.weight.value, diamondCt: form.elements.diamondCt.value,
      colorstoneCt: form.elements.colorstoneCt.value, purity: form.elements.purity?.value
    });
    const render = () => {
      const qty = Math.max(1, Math.floor(Number(form.elements.quantity.value)) || 1);
      const input = read();
      const p = priceItem(input);
      const row = (label, usd, note = '') => `<tr><th scope="row">${label}${note ? `<small>${note}</small>` : ''}</th><td>${formatMoney(convert(usd), currency)}</td></tr>`;
      const unit = convert(p.sellUsd);
      out.innerHTML = `
        <div class="calc-headline"><div><span>Selling price per piece</span><strong data-calc-unit>${formatMoney(unit)}</strong></div>
          <div><span>Batch total · ${qty} ${qty === 1 ? 'piece' : 'pieces'}</span><strong data-calc-total>${formatMoney(round2(unit * qty))}</strong></div></div>
        <table class="calc-breakdown"><caption class="sr-only">Cost breakdown per piece in ${currency}</caption><tbody>
          ${row('Gold', p.goldUsd, `${num(input.weight)} g × ${CONFIG.rates.goldPerGram}`)}
          ${row('Diamonds', p.diamondUsd, `${num(input.diamondCt)} ct × ${CONFIG.rates.diamondPerCt}`)}
          ${row('Colorstones', p.colorstoneUsd, `${num(input.colorstoneCt)} ct × ${CONFIG.rates.colorstonePerCt}`)}
          ${row('Labour &amp; crafting', p.labourUsd, `${num(input.weight)} g × ${CONFIG.rates.labourPerGram}`)}
          ${row('Base cost', p.baseUsd)}</tbody><tfoot><tr><th scope="row">Selling price <small>base × ${CONFIG.markup}</small></th><td>${formatMoney(unit)}</td></tr></tfoot></table>
        <p class="calc-note">No minimum order quantity. Indicative only — final pricing follows a written quotation.</p>`;
    };
    form.addEventListener('input', render);
    form.addEventListener('submit', (e) => { e.preventDefault(); render(); });
    root.addEventListener('goldage:pricing-change', render);
    render();
  }

  // Job-card grid ------------------------------------------------------
  function jobCardMarkup(card) {
    const stoneRows = card.stones.map((s) => `<li>${esc(formatStone(s))}</li>`).join('') || '<li>No stones recognised</li>';
    const warnings = card.warnings.length ? `<ul class="jc-flags">${card.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '';
    const id = esc(card.id || 'new');
    return `<header><p class="eyebrow">Job card</p><h3>${card.id ? '#' + id : 'Parsed card'}</h3></header>
      <dl class="jc-specs">
        <div><dt>Stone pieces</dt><dd>${card.totalPieces || '—'}</dd></div>
        <div><dt>Diamond carats</dt><dd>${card.diamondCt ? card.diamondCt.toFixed(2) + ' ct' : '—'}</dd></div>
        <div><dt>Colorstone carats</dt><dd>${card.colorstoneCt ? card.colorstoneCt.toFixed(2) + ' ct' : '—'}</dd></div>
        <div><dt>Cut</dt><dd>${esc([...new Set(card.stones.map((s) => s.cut).filter(Boolean))].join(', ') || '—')}</dd></div>
      </dl>
      <div class="jc-stones"><h4>Stone lines</h4><ul>${stoneRows}</ul>${warnings}</div>
      <form class="jc-price" data-jc-form novalidate>
        <label>Gold per item (g)<input name="goldWeight" type="number" min="0" step="0.1" inputmode="decimal" placeholder="e.g. 6.5"></label>
        <label>Items<input name="items" type="number" min="1" step="1" value="1" inputmode="numeric"></label>
        <output data-jc-output aria-live="polite">Enter gold weight for a price.</output>
      </form>
      <p class="jc-source">${esc(card.source)}</p>`;
  }

  function hydrateJobCard(article, text) {
    const card = parseJobCard(text || article.dataset.jobText);
    article.innerHTML = jobCardMarkup(card);
    const form = article.querySelector('[data-jc-form]');
    const output = article.querySelector('[data-jc-output]');
    const update = () => {
      const result = priceJobCard(card, { goldWeight: form.elements.goldWeight.value, items: form.elements.items.value });
      output.innerHTML = result.ready
        ? `<span>${result.items > 1 ? 'Per item' : 'Selling price'}</span> <strong>${formatMoney(result.unitPrice)}</strong>${result.items > 1 ? ` <span>· lot ${formatMoney(result.lotTotal)}</span>` : ''}`
        : result.reason;
    };
    form.addEventListener('input', update);
    form.addEventListener('submit', (e) => e.preventDefault());
    root.addEventListener('goldage:pricing-change', update);
    update();
    return card;
  }

  function initJobCards() {
    document.querySelectorAll('[data-job-card]').forEach((a) => hydrateJobCard(a));
    const tool = document.querySelector('#job-card-parser');
    const target = document.querySelector('#job-card-parsed');
    if (tool && target) {
      const run = () => { target.hidden = !tool.elements.text.value.trim(); if (!target.hidden) hydrateJobCard(target, tool.elements.text.value); };
      tool.addEventListener('submit', (e) => { e.preventDefault(); run(); });
      tool.elements.text.addEventListener('input', run);
    }
  }

  function initManufacturingNav() {
    const button = document.querySelector('.menu-button');
    const nav = document.querySelector('.nav-links');
    if (!button || !nav) return;
    const close = () => { nav.classList.remove('open'); button.setAttribute('aria-expanded', 'false'); button.textContent = '☰'; };
    button.addEventListener('click', () => {
      nav.classList.toggle('open');
      const open = nav.classList.contains('open');
      button.setAttribute('aria-expanded', String(open)); button.textContent = open ? '×' : '☰';
    });
    nav.querySelectorAll('a').forEach((l) => l.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.nav-links, .menu-button')) close(); });
  }

  /* ------------------------------------------------------------------ *
   * 7. MANUFACTURING-PAGE WHOLESALE MATRIX
   * ------------------------------------------------------------------ */
  // Every priced design in the catalogue (catalogue-data.js or the database, loaded by catalogue-loader.js),
  // so "Add to RFQ" on any homepage design opens that same design here. Filled in by boot() once loaded.
  let MANUFACTURING_DESIGNS = [];
  const designsFrom = (catalogue) => (Array.isArray(catalogue?.products) ? catalogue.products : [])
    .filter((p) => p.pricingSpec)
    .map((p) => ({
      sku: p.sku, name: p.name, category: p.category, image: p.image,
      weight: p.pricingSpec.weight, diamondCt: p.pricingSpec.diamondCt || 0, colorstoneCt: p.pricingSpec.colorstoneCt || 0
    }));
  const DESIGN_CATEGORIES = ['Ring', 'Necklace', 'Bracelet', 'Bangle', 'Earring', 'Pendant'];
  const designOptions = (selectedSku) => DESIGN_CATEGORIES.map((category) => {
    const list = MANUFACTURING_DESIGNS.filter((d) => d.category === category);
    return list.length ? `<optgroup label="${category}s">${list.map((d) => `<option value="${d.sku}"${d.sku === selectedSku ? ' selected' : ''}>${esc(d.sku + ' · ' + d.name)}</option>`).join('')}</optgroup>` : '';
  }).join('');
  const MATRIX_PURITIES = ['9K', '10K', '14K', '18K'];
  const MATRIX_SIZES = ['US 5', 'US 6', 'US 7', 'US 8', 'US 9', 'US 10'];
  const MATRIX_VARIANTS = (design) => design.colorstoneCt > 0
    ? ['As photographed', 'Diamonds only', 'Colorstones only']
    : ['As photographed', 'Upsized diamonds (+25% ct)'];
  const MATRIX_KEY = 'goldage-manufacturing-bulk-v1';
  const matrixUid = () => `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  function initManufacturingBulkMatrix() {
    const host = document.querySelector('#manufacturing-bulk-matrix');
    const summary = document.querySelector('#manufacturing-bulk-summary');
    const sheet = document.querySelector('#manufacturing-quotation-sheet');
    if (!host || !summary || !sheet) return null;
    if (!MANUFACTURING_DESIGNS.length) {
      // No priced designs yet (e.g. the database catalogue is still empty): explain instead of showing an empty table.
      host.innerHTML = '<p class="matrix-empty">Priced designs will appear here once the catalogue is published. You can still send us a design brief with the manufacturing review request.</p>';
      document.querySelectorAll('[data-mfg-bulk-add-design], [data-mfg-bulk-clear], [data-mfg-bulk-export], [data-mfg-bulk-submit]').forEach((button) => { button.disabled = true; });
      return null;
    }

    const getDesign = (sku) => MANUFACTURING_DESIGNS.find((d) => d.sku === sku) || MANUFACTURING_DESIGNS[0];
    const variantInput = (design, purity, variant) => {
      let diamondCt = design.diamondCt, colorstoneCt = design.colorstoneCt;
      if (variant === 'Diamonds only') colorstoneCt = 0;
      if (variant === 'Colorstones only') diamondCt = 0;
      if (variant === 'Upsized diamonds (+25% ct)') diamondCt *= 1.25;
      return { weight: design.weight, purity, diamondCt, colorstoneCt };
    };
    const unit = (design, purity, variant) => unitPrice(variantInput(design, purity, variant));
    const emptyRow = () => ({ id: matrixUid(), purity: '18K', variant: 'As photographed', qty: {} });
    const freshModel = () => ({ blocks: [{ id: matrixUid(), sku: MANUFACTURING_DESIGNS[0].sku, rows: [emptyRow()] }] });
    let model = freshModel();
    try {
      const cached = JSON.parse(safeStore.get(MATRIX_KEY) || 'null');
      if (cached?.blocks?.length) model = cached;
    } catch (_) { /* keep fresh model */ }
    // Drop saved designs that no longer exist, rather than silently showing a different design.
    model.blocks = model.blocks.filter((block) => MANUFACTURING_DESIGNS.some((d) => d.sku === block.sku));
    if (!model.blocks.length) model = freshModel();

    const sizesFor = (design) => design.category === 'Ring' ? MATRIX_SIZES : ['Standard'];
    const save = () => safeStore.set(MATRIX_KEY, JSON.stringify(model));
    const findBlock = (el) => model.blocks.find((b) => b.id === el.closest('[data-mfg-block]')?.dataset.mfgBlock);
    const findRow = (el, block) => block?.rows.find((r) => r.id === el.closest('[data-mfg-row]')?.dataset.mfgRow);

    function rowMarkup(block, design, row) {
      const sizes = sizesFor(design);
      const qtyCells = sizes.map((size) => `<td class="qty-cell"><input data-mfg-qty="${esc(size)}" value="${row.qty[size] || ''}" min="0" max="9999" step="1" inputmode="numeric" placeholder="0" aria-label="${esc(size)} quantity"></td>`).join('');
      return `<tr data-mfg-row="${row.id}">
        <th scope="row"><select data-mfg-purity aria-label="Metal purity">${MATRIX_PURITIES.map((p) => `<option${p === row.purity ? ' selected' : ''}>${p}</option>`).join('')}</select></th>
        <td><select data-mfg-variant aria-label="Gemstone variant">${MATRIX_VARIANTS(design).map((v) => `<option${v === row.variant ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></td>
        ${qtyCells}
        <td class="num" data-cell="pieces">0</td><td class="num" data-cell="unit">—</td><td class="num strong" data-cell="total">—</td>
        <td class="row-actions"><button type="button" data-mfg-remove-row aria-label="Remove this row">×</button></td>
      </tr>`;
    }
    function blockMarkup(block) {
      const design = getDesign(block.sku), sizes = sizesFor(design);
      return `<article class="matrix-block" data-mfg-block="${block.id}">
        <header class="matrix-block-head">
          <div class="matrix-product-thumb"><img src="${design.image}" alt="${esc(design.name)}" width="72" height="72" loading="lazy" decoding="async"></div>
          <div class="matrix-design-control">
            <span class="matrix-control-label">Design / SKU</span>
            <select data-mfg-product aria-label="Design / SKU">${designOptions(block.sku)}</select>
          </div>
          <div class="matrix-design-meta">
            <strong>${esc(design.sku)}</strong>
            <span>${esc(design.name)}</span>
            <small>${design.weight.toFixed(1)} g · ${design.diamondCt.toFixed(2)} ct diamond${design.colorstoneCt ? ' · ' + design.colorstoneCt.toFixed(2) + ' ct colour' : ''}</small>
          </div>
          <button type="button" class="text-link matrix-remove-design" data-mfg-remove-block>Remove design</button>
        </header>
        <div class="matrix-scroll" tabindex="0" role="region" aria-label="${esc(design.name)} order matrix"><table class="matrix-table">
          <caption class="sr-only">Quantities for ${esc(design.name)} by metal purity, gemstone variant and size</caption>
          <thead><tr><th>Metal</th><th>Gemstone variant</th>${sizes.map((size) => `<th class="num">${esc(size)}</th>`).join('')}<th class="num">Pieces</th><th class="num">Unit</th><th class="num">Total</th><th><span class="sr-only">Remove</span></th></tr></thead>
          <tbody>${block.rows.map((row) => rowMarkup(block, design, row)).join('')}</tbody>
          <tfoot><tr><th colspan="${2 + sizes.length}">Design subtotal</th><td class="num" data-cell="block-pieces">0</td><td></td><td class="num strong" data-cell="block-total">—</td><td></td></tr></tfoot>
        </table></div>
        <button type="button" class="text-link add-row" data-mfg-add-row>+ Add metal / gemstone variant</button>
      </article>`;
    }
    function render() { host.innerHTML = model.blocks.map(blockMarkup).join(''); update(); }
    function collectLines() {
      const lines = [];
      model.blocks.forEach((block) => {
        const design = getDesign(block.sku);
        block.rows.forEach((row) => {
          const unitPriceValue = unit(design, row.purity, row.variant);
          Object.entries(row.qty).forEach(([size, qty]) => {
            if (!(qty > 0)) return;
            lines.push({ sku: design.sku, name: design.name, purity: row.purity, gemstone: row.variant, size, qty, unitPrice: unitPriceValue, lineTotal: round2(unitPriceValue * qty) });
          });
        });
      });
      return lines;
    }
    function update() {
      let totalQty = 0, grand = 0;
      model.blocks.forEach((block) => {
        const design = getDesign(block.sku), el = host.querySelector(`[data-mfg-block="${block.id}"]`);
        if (!el) return;
        let blockQty = 0, blockTotal = 0;
        block.rows.forEach((row) => {
          const tr = el.querySelector(`[data-mfg-row="${row.id}"]`);
          if (!tr) return;
          const unitPriceValue = unit(design, row.purity, row.variant);
          const pieces = Object.values(row.qty).reduce((sum, q) => sum + (q > 0 ? q : 0), 0);
          const total = round2(unitPriceValue * pieces);
          tr.querySelector('[data-cell="pieces"]').textContent = pieces.toLocaleString('en-US');
          tr.querySelector('[data-cell="unit"]').textContent = formatMoney(unitPriceValue);
          tr.querySelector('[data-cell="total"]').textContent = pieces ? formatMoney(total) : '—';
          blockQty += pieces; blockTotal += total;
        });
        el.querySelector('[data-cell="block-pieces"]').textContent = blockQty.toLocaleString('en-US');
        el.querySelector('[data-cell="block-total"]').textContent = blockQty ? formatMoney(round2(blockTotal)) : '—';
        totalQty += blockQty; grand += blockTotal;
      });
      summary.querySelector('[data-mfg-bulk-pieces]').textContent = totalQty.toLocaleString('en-US');
      summary.querySelector('[data-mfg-bulk-total]').textContent = totalQty ? formatMoney(round2(grand)) : '—';
      summary.querySelector('[data-mfg-bulk-currency]').textContent = currency;
      summary.querySelectorAll('[data-mfg-bulk-export]').forEach((b) => { b.disabled = totalQty === 0; });
      const submitButton = document.querySelector('[data-mfg-bulk-submit]');
      if (submitButton) submitButton.disabled = totalQty === 0;
      save();
    }
    function quote() {
      const lines = collectLines(), now = new Date(), currentFx = { ...fx };
      return { ref: makeQuoteRef(now), date: now.toISOString().slice(0, 10), currency, hkdPerUsd: currentFx.hkdPerUsd, rateSource: currentFx.source === 'live' ? 'live rate (open.er-api.com)' : 'standard rate 7.80', lines, totalQty: lines.reduce((sum, l) => sum + l.qty, 0), grandTotal: round2(lines.reduce((sum, l) => sum + l.lineTotal, 0)) };
    }

    host.addEventListener('input', (event) => {
      const input = event.target.closest('[data-mfg-qty]');
      if (!input) return;
      const block = findBlock(input), row = findRow(input, block);
      if (!row) return;
      const value = Math.max(0, Math.min(9999, Math.floor(Number(input.value)) || 0));
      const size = input.dataset.mfgQty;
      if (value) row.qty[size] = value; else delete row.qty[size];
      update();
    });
    host.addEventListener('change', (event) => {
      const target = event.target, block = findBlock(target);
      if (!block) return;
      if (target.matches('[data-mfg-product]')) { block.sku = target.value; block.rows = [emptyRow()]; render(); }
      else if (target.matches('[data-mfg-purity], [data-mfg-variant]')) { const row = findRow(target, block); if (target.matches('[data-mfg-purity]')) row.purity = target.value; else row.variant = target.value; update(); }
    });
    host.addEventListener('click', (event) => {
      const target = event.target, block = findBlock(target);
      if (target.closest('[data-mfg-add-row]') && block) { block.rows.push(emptyRow()); render(); }
      else if (target.closest('[data-mfg-remove-row]') && block) { block.rows = block.rows.filter((r) => r.id !== target.closest('[data-mfg-row]').dataset.mfgRow); if (!block.rows.length) block.rows.push(emptyRow()); render(); }
      else if (target.closest('[data-mfg-remove-block]') && block) { model.blocks = model.blocks.filter((b) => b !== block); render(); }
    });
    document.querySelector('[data-mfg-bulk-add-design]')?.addEventListener('click', () => {
      const used = new Set(model.blocks.map((b) => b.sku));
      const next = MANUFACTURING_DESIGNS.find((d) => !used.has(d.sku)) || MANUFACTURING_DESIGNS[0];
      model.blocks.push({ id: matrixUid(), sku: next.sku, rows: [emptyRow()] }); render(); host.lastElementChild?.querySelector('input')?.focus();
    });
    document.querySelector('[data-mfg-bulk-clear]')?.addEventListener('click', () => { model.blocks.forEach((b) => b.rows.forEach((r) => { r.qty = {}; })); render(); });
    document.querySelector('[data-mfg-bulk-export="csv"]')?.addEventListener('click', () => exportQuotationCsv(quote()));
    document.querySelector('[data-mfg-bulk-export="pdf"]')?.addEventListener('click', () => exportQuotationPdf(quote(), sheet));
    const submitButton = document.querySelector('[data-mfg-bulk-submit]');
    const submitStatus = document.querySelector('[data-mfg-bulk-submit-status]');
    // Batch RFQ: when the backend is switched on (backend.js), ask for contact details and send it;
    // otherwise point buyers to the CSV/PDF export and WhatsApp.
    const DEMO_BULK_MESSAGE = 'Online sending isn’t switched on yet. Export the CSV or PDF and send it to GoldAge, or message us on WhatsApp (+852 9844 6313).';
    const contactDialog = document.querySelector('#bulk-contact-modal');
    const contactForm = document.querySelector('#bulk-contact-form');
    const contactStatus = contactDialog?.querySelector('[data-bulk-contact-status]');
    submitButton?.addEventListener('click', async () => {
      const q = quote();
      if (!q.totalQty) return;
      submitButton.disabled = true;
      const live = root.GoldAgeBackend ? (await root.GoldAgeBackend.status()).live : false;
      submitButton.disabled = false;
      if (!live || !contactDialog || !contactForm) { if (submitStatus) submitStatus.textContent = DEMO_BULK_MESSAGE; return; }
      const summary = contactDialog.querySelector('[data-bulk-contact-summary]');
      if (summary) summary.textContent = `${q.totalQty.toLocaleString('en-US')} pieces across ${q.lines.length} lines · indicative total ${formatMoney(q.grandTotal)}. Tell us where to send the quotation.`;
      if (contactStatus) contactStatus.textContent = '';
      contactDialog.showModal();
      contactForm.elements.company.focus();
    });
    contactDialog?.querySelector('[data-bulk-contact-close]')?.addEventListener('click', () => contactDialog.close());
    contactDialog?.addEventListener('click', (event) => { if (event.target === contactDialog) contactDialog.close(); });
    contactForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const q = quote();
      const fields = contactForm.elements;
      const sendButton = contactForm.querySelector('[type="submit"]');
      sendButton.disabled = true;
      if (contactStatus) contactStatus.textContent = 'Sending…';
      const result = await root.GoldAgeBackend.submit('bulk-quote', {
        company: fields.company.value, email: fields.email.value, contactName: fields.contactName.value, phone: fields.phone.value,
        notes: fields.notes.value, contact_fax: fields.contact_fax?.value || '',
        currency: q.currency, hkdPerUsd: q.hkdPerUsd, rateSource: q.rateSource, clientReference: q.ref,
        lines: q.lines.map((line) => ({ sku: line.sku, name: line.name, purity: line.purity, gemstone: line.gemstone, size: line.size, qty: line.qty, unitPrice: line.unitPrice }))
      });
      sendButton.disabled = false;
      if (result.mode === 'error') { if (contactStatus) contactStatus.textContent = result.message; return; }
      contactDialog.close();
      if (result.mode === 'live') {
        contactForm.reset();
        if (submitStatus) submitStatus.textContent = `Batch RFQ ${result.reference} sent to GoldAge. ${result.confirmationSent ? 'A confirmation email is on its way.' : 'Our team will reply by email.'}`;
      } else if (submitStatus) {
        submitStatus.textContent = DEMO_BULK_MESSAGE;
      }
    });
    root.addEventListener('goldage:pricing-change', update);
    render();
    return { getQuote: quote, model: () => model };
  }

  function syncBuyerProtectedSections() {
    const approved = safeStore.get('goldage-buyer-preview') === 'approved' && !!safeStore.get('goldage-buyer-email');
    if (root.document?.documentElement) root.document.documentElement.classList.toggle('buyer-session-active', approved);
    root.document?.querySelectorAll('.buyer-protected-section').forEach((section) => {
      section.setAttribute('aria-hidden', approved ? 'false' : 'true');
    });
    return approved;
  }

  function initUxNavigation() {
    const backToTop = document.querySelector('.ux-back-to-top');
    if (backToTop) {
      const syncBackToTop = () => backToTop.classList.toggle('is-visible', root.scrollY > 720);
      root.addEventListener('scroll', syncBackToTop, { passive: true });
      syncBackToTop();
    }
    const links = [...document.querySelectorAll('.manufacturing-section-nav a[href^="#"]')];
    if (!links.length || !('IntersectionObserver' in root)) return;
    links.forEach((link) => link.addEventListener('click', () => {
      links.forEach((candidate) => {
        if (candidate === link) candidate.setAttribute('aria-current', 'location');
        else candidate.removeAttribute('aria-current');
      });
    }));
    const targets = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const active = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!active) return;
      links.forEach((link) => {
        if (link.getAttribute('href') === `#${active.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-28% 0px -58% 0px', threshold: [0, .1, .4] });
    targets.forEach((target) => observer.observe(target));
  }

  function boot() {
    const year = document.querySelector('#year'); if (year) year.textContent = new Date().getFullYear();
    syncToggles();
    const calc = document.querySelector('#price-calculator');
    if (calc) initCalculator(calc);
    const buyerApproved = syncBuyerProtectedSections();
    if (buyerApproved) initJobCards();
    (root.GoldAgeCatalogueReady || Promise.resolve(root.GoldAgeCatalogueData)).then((catalogue) => {
      MANUFACTURING_DESIGNS = designsFrom(catalogue);
      initManufacturingBulkMatrix();
    });
    document.querySelectorAll('[data-print-page]').forEach((b) => b.addEventListener('click', () => root.print()));
    if (document.body.classList.contains('manufacturing-page')) {
      // Header menu behaviour is handled site-wide by site-shell.js.
      initUxNavigation();
      const form = document.querySelector('#manufacturing-request-form');
      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const status = document.querySelector('#manufacturing-request-status');
        const showDemo = () => { status.textContent = 'Project brief saved in this prototype. Secure upload and team notification will be connected for production.'; };
        const backend = root.GoldAgeBackend;
        if (!backend) { showDemo(); return; }
        const fields = form.elements;
        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        status.textContent = 'Sending…';
        try {
          const file = fields.referenceFile?.files?.[0];
          const attachment = file ? await backend.readFile(file) : null;
          const result = await backend.submit('project-request', {
            company: fields.company.value, email: fields.email.value, requestType: fields.requestType.value,
            referenceSku: fields.referenceSku.value, notes: fields.notes.value, contact_fax: fields.contact_fax?.value || '', attachment
          });
          if (result.mode === 'live') {
            form.reset();
            status.textContent = `Request ${result.reference} sent to GoldAge’s manufacturing team. ${result.confirmationSent ? 'A confirmation email is on its way.' : 'We will reply by email.'}`;
          } else if (result.mode === 'demo') {
            showDemo();
          } else {
            status.textContent = result.message;
          }
        } catch (error) {
          status.textContent = error.message || 'That request could not be sent. Please try again.';
        } finally {
          button.disabled = false;
        }
      });
    }
    if (/[?&]selftest\b/.test(root.location.search)) selfTest().then((r) => { console.info('GoldAgePricing self-test', r.passed + '/' + r.total, r.failures); });
    loadRates();                                    // async; page already usable at the 7.80 fallback
    root.addEventListener('storage', (event) => {
      if (event.key === 'goldage-buyer-preview' || event.key === 'goldage-buyer-email') {
        const approved = syncBuyerProtectedSections();
        if (!approved) {
          root.document?.querySelectorAll('.job-card').forEach((card) => { card.replaceChildren(); });
        }
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
