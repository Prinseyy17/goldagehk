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

// GoldAge catalogue loader: decides where the product catalogue comes from, then lets the page scripts start.
// - catalogue-data.js with source: 'static'   → the products written in that file (demo package, works offline).
// - catalogue-data.js with source: 'database' → published products from Supabase through /api/catalogue
//   (see SETUP-BACKEND.md). If the database can't be reached, the catalogue shows a "coming soon" message.
// Page scripts wait for window.GoldAgeCatalogueReady, which resolves to { source, status, products, pricingSpecs, ijewelFolder }.
// ijewelFolder switches on 3D views (iJewel3D): the Drive folder holding GoldAge's public 3D models, from catalogue-data.js
// or, for the database, the IJEWEL_FOLDER_ID setting on the server. '' (not set) = no 3D views anywhere.
(function (root) {
  'use strict';
  const data = root.GoldAgeCatalogueData || { source: 'static', products: [], pricingSpecs: {} };
  const CATEGORIES = ['Ring', 'Necklace', 'Bracelet', 'Bangle', 'Earring', 'Pendant'];
  const DEFAULTS = {
    stone: 'Not specified', theme: '', photo: '', shortDescription: '', description: '', metal: 'To be confirmed', finish: '',
    origin: 'To be confirmed', quality: '', diamondWeight: 'To be confirmed', referenceSize: '', moqUnit: 'pieces',
    leadTime: 'To be confirmed', estimate: 'Request a quotation', imagePosition: 'center', specificationStatus: ''
  };
  // Product text is placed straight into the page markup, so markup characters never pass through.
  const clean = (value) => String(value ?? '').replace(/[<>]/g, '').replace(/"/g, '″').trim();
  const safeUrl = (value) => (/^(https:\/\/|\/|images\/)[^\s"'<>`]+$/.test(String(value || '')) ? String(value) : '');
  /** iJewel3D Drive folder: its ID, or its address (https://ijewel3d.com/drive/folders/<ID>). Anything else turns 3D views off. */
  const folderId = (value) => {
    const raw = String(value ?? '').trim();
    const id = (raw.match(/^https:\/\/(?:www\.)?ijewel3d\.com\/drive\/folders\/([^/?#]+)/) || [null, raw])[1];
    return /^[A-Za-z0-9_-]{4,100}$/.test(id) ? id : '';
  };

  /** Fills in anything a database row left out, so a half-finished product never breaks the page. */
  function normalise(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const product = { ...DEFAULTS };
    for (const [key, value] of Object.entries(raw)) if (typeof value === 'string') product[key] = clean(value) || product[key] || '';
    product.sku = clean(raw.sku).toUpperCase();
    product.image = safeUrl(raw.image);
    if (!/^GA-[A-Z]{2}-[A-Z0-9]{1,10}$/.test(product.sku) || !product.name || !product.image || !CATEGORIES.includes(product.category)) return null;
    product.fullImage = safeUrl(raw.fullImage) || product.image;
    product.alt = product.alt || product.name;
    product.designNotes = Array.isArray(raw.designNotes) ? raw.designNotes.map(clean).filter(Boolean) : [];
    product.tags = Array.isArray(raw.tags) ? raw.tags.map(clean).filter(Boolean) : [];
    product.views = Array.isArray(raw.views) ? raw.views.map(safeUrl).filter(Boolean) : [];
    product.has3d = raw.has3d === true;
    product.moq = Number.isInteger(raw.moq) && raw.moq > 0 ? raw.moq : null;
    const spec = raw.pricingSpec;
    product.pricingSpec = spec && Number(spec.weight) > 0
      ? { weight: Number(spec.weight), diamondCt: Number(spec.diamondCt) || 0, colorstoneCt: Number(spec.colorstoneCt) || 0 }
      : null;
    return product;
  }

  async function fromDatabase() {
    if (location.protocol === 'file:') return { status: 'unavailable', products: [] };
    try {
      const response = await fetch('/api/catalogue', { headers: { Accept: 'application/json' } });
      const body = (response.headers.get('content-type') || '').includes('json') ? await response.json() : null;
      if (!response.ok || !body || !Array.isArray(body.products)) return { status: 'unavailable', products: [] };
      if (body.translations && typeof body.translations === 'object') root.GoldAgeI18n?.add(body.translations);
      return { status: 'ok', products: body.products.map(normalise).filter(Boolean), ijewelFolder: body.ijewelFolder };
    } catch {
      return { status: 'unavailable', products: [] };
    }
  }

  const loading = data.source === 'database'
    ? fromDatabase().then((result) => ({ source: 'database', pricingSpecs: {}, ...result, ijewelFolder: folderId(result.ijewelFolder || data.ijewelFolder) }))
    : Promise.resolve({ source: 'static', status: 'ok', products: data.products || [], pricingSpecs: data.pricingSpecs || {}, ijewelFolder: folderId(data.ijewelFolder) });

  root.GoldAgeCatalogueReady = loading.then((catalogue) => {
    root.GoldAgeCatalogueData = Object.freeze(catalogue);
    document.documentElement.classList.toggle('catalogue-empty', catalogue.products.length === 0);
    return root.GoldAgeCatalogueData;
  });
})(window);
