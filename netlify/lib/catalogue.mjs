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

// Turns rows of the Supabase `products` table into the product shape the website uses (see /api/catalogue).
import { SKU_PATTERN } from './core.mjs';

export const CATEGORIES = ['Ring', 'Necklace', 'Bracelet', 'Bangle', 'Earring', 'Pendant'];
const POSITIONS = ['center', 'top', 'bottom', 'left', 'right'];
export const COLUMNS = [
  'sku', 'name', 'category', 'stone', 'theme', 'short_description', 'description', 'design_notes', 'tags',
  'image_url', 'full_image_url', 'extra_image_urls', 'image_alt', 'image_position',
  'metal', 'finish', 'origin', 'quality', 'diamond_weight', 'reference_size', 'moq', 'moq_unit', 'lead_time',
  'metal_weight_g', 'diamond_ct', 'colorstone_ct', 'name_zh', 'short_description_zh', 'description_zh', 'has_3d', 'setting'
].join(',');
// Columns added after the first schema.sql. A database set up before them still loads its catalogue (without 3D views
// and settings) until schema.sql is run again.
export const OPTIONAL_COLUMNS = ['has_3d', 'setting'];
export const COLUMNS_WITHOUT_OPTIONAL = COLUMNS.split(',').filter((column) => !OPTIONAL_COLUMNS.includes(column)).join(',');

/** iJewel3D Drive folder for 3D views (IJEWEL_FOLDER_ID): its ID, or its address (…/drive/folders/<ID>). Else ''. */
export function ijewelFolder(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  const id = (raw.match(/^https:\/\/(?:www\.)?ijewel3d\.com\/drive\/folders\/([^/?#]+)/) || [null, raw])[1];
  return /^[A-Za-z0-9_-]{4,100}$/.test(id) ? id : '';
}

// The website places product text straight into its markup, so markup characters never pass through.
const text = (value, fallback = '') => {
  const clean = typeof value === 'string' ? value.replace(/[<>]/g, '').replace(/"/g, '″').replace(/\s+/g, ' ').trim() : '';
  return clean || fallback;
};
const list = (value) => (Array.isArray(value) ? value.map((item) => text(String(item ?? ''))).filter(Boolean) : []);
const amount = (value) => { const n = Number(value); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
/** Photo address: a full https:// link (e.g. Supabase Storage) or a path inside the website (images/…). */
const photo = (value) => {
  const url = typeof value === 'string' ? value.trim() : '';
  return /^(https:\/\/|\/|images\/)[^\s"'<>`]+$/.test(url) ? url : '';
};

export function toProduct(row) {
  const sku = text(row?.sku).toUpperCase();
  const name = text(row?.name);
  const image = photo(row?.image_url);
  if (!SKU_PATTERN.test(sku) || !name || !image || !CATEGORIES.includes(row.category)) return null;
  const weight = amount(row.metal_weight_g);
  return {
    sku,
    name,
    category: row.category,
    stone: text(row.stone, 'Not specified'),
    theme: text(row.theme),
    photo: '',
    shortDescription: text(row.short_description),
    description: text(row.description),
    designNotes: list(row.design_notes),
    tags: list(row.tags),
    alt: text(row.image_alt, name),
    metal: text(row.metal, 'To be confirmed'),
    finish: text(row.finish),
    origin: text(row.origin, 'To be confirmed'),
    quality: text(row.quality),
    diamondWeight: text(row.diamond_weight, 'To be confirmed'),
    referenceSize: text(row.reference_size),
    moq: Number.isInteger(row.moq) && row.moq > 0 ? row.moq : null,
    moqUnit: text(row.moq_unit, 'pieces'),
    leadTime: text(row.lead_time, 'To be confirmed'),
    estimate: 'Request a quotation',
    image,
    fullImage: photo(row.full_image_url) || image,
    imagePosition: POSITIONS.includes(row.image_position) ? row.image_position : 'center',
    views: (Array.isArray(row.extra_image_urls) ? row.extra_image_urls : []).map(photo).filter(Boolean),
    // Ticked when the design's 3D model is in GoldAge's iJewel folder, tagged with its SKU.
    has3d: row.has_3d === true,
    // Diamond setting, e.g. Halo, Pavé, Claw, Tennis line (product details, shortlist comparison, shared catalogue).
    setting: text(row.setting),
    specificationStatus: '',
    // Indicative pricing needs the metal weight; without it the site shows "Request a quotation".
    pricingSpec: weight ? { weight, diamondCt: amount(row.diamond_ct), colorstoneCt: amount(row.colorstone_ct) } : null
  };
}

/** Chinese wording entered in the database for a product, keyed by its English text. */
export function productTranslations(product, row) {
  const found = {};
  [[product.name, row.name_zh], [product.shortDescription, row.short_description_zh], [product.description, row.description_zh]]
    .forEach(([english, chinese]) => { const zh = text(chinese); if (english && zh) found[english] = zh; });
  return found;
}
