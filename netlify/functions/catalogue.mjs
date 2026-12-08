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

// GET /api/catalogue — the product catalogue from the database (Supabase table `products`).
// Used when catalogue-data.js says source: 'database'. Returns only published products, ordered by
// sort_order then SKU, already in the shape the website uses, plus any Chinese wording entered for them.
// Responses are cached briefly by Netlify's CDN, so edits in Supabase appear on the site within ~2 minutes.
// Also returns ijewelFolder (the IJEWEL_FOLDER_ID setting), which switches on 3D views for products with has_3d ticked.
import { json, env, backendStatus, supabaseFetch } from '../lib/core.mjs';
import { COLUMNS, COLUMNS_WITHOUT_OPTIONAL, OPTIONAL_COLUMNS, toProduct, productTranslations, ijewelFolder } from '../lib/catalogue.mjs';

const query = (columns) => supabaseFetch(`/rest/v1/products?select=${columns}&published=eq.true&order=sort_order.asc,sku.asc&limit=2000`, {
  headers: { Accept: 'application/json' }
});

export default async (req) => {
  if (req.method !== 'GET') return json(405, { error: 'method_not_allowed' });
  if (!backendStatus().storage) return json(503, { error: 'not_configured' });
  try {
    let response = await query(COLUMNS);
    if (!response.ok) {
      const detail = await response.text();
      // A database made from an earlier schema.sql lacks a newer column (has_3d, setting): load the catalogue without them.
      if (response.status === 400 && OPTIONAL_COLUMNS.some((column) => detail.includes(column))) {
        console.warn('[goldage] catalogue: products.has_3d or products.setting is missing — run supabase/schema.sql again to add them');
        response = await query(COLUMNS_WITHOUT_OPTIONAL);
      } else throw new Error(`products query failed (${response.status}): ${detail.slice(0, 200)}`);
    }
    if (!response.ok) throw new Error(`products query failed (${response.status}): ${(await response.text()).slice(0, 200)}`);
    const rows = await response.json();
    const products = [];
    const translations = {};
    const seen = new Set();
    let skipped = 0;
    for (const row of Array.isArray(rows) ? rows : []) {
      const product = toProduct(row);
      if (!product || seen.has(product.sku)) { skipped += 1; continue; }
      seen.add(product.sku);
      products.push(product);
      // Chinese entered in the database wins over machine translation for that product.
      Object.assign(translations, productTranslations(product, row));
    }
    if (skipped) console.warn(`[goldage] catalogue: ${skipped} product row(s) skipped (check sku format, category, name and image_url)`);
    return new Response(JSON.stringify({ ok: true, products, translations, ijewelFolder: ijewelFolder(env('IJEWEL_FOLDER_ID')) }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=60',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600'
      }
    });
  } catch (error) {
    console.error('[goldage] catalogue unavailable:', error.message);
    return json(502, { error: 'catalogue_unavailable' });
  }
};

export const config = { path: '/api/catalogue' };
