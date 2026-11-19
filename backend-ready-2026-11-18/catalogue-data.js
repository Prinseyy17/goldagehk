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

// GoldAge catalogue settings (backend-ready package).
// source: 'database' — products are loaded from Supabase (table `products`) through /api/catalogue.
// Add products in Supabase → Table Editor → products (SETUP-BACKEND.md, Step 2b). Until the backend is connected,
// or while the table is empty, the catalogue shows a "New designs are being added" message.
// For an offline demo instead, set source: 'static' and list products here (catalogue-loader.js shows the fields).
// 3D views (iJewel3D): set IJEWEL_FOLDER_ID in Netlify and tick has_3d on the products (SETUP-BACKEND.md, Step 2b).
(function (root) {
  'use strict';
  root.GoldAgeCatalogueData = Object.freeze({ source: 'database', products: [], pricingSpecs: {} });
})(window);
