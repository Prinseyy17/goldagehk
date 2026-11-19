# GoldAgeHK current website

Last updated: 18 November 2026

## Two packages

- **Demo** — `netlify-deploy-2026-11-04/` → `GoldAgeHK-Complete-2026-11-18.zip`. The full site with the 72 sample products and their photos built in (`catalogue-data.js` → `source: 'static'`). Works offline and on drag-and-drop deploys; use it for client demos.
- **Backend-ready** — `backend-ready-2026-11-18/` → `GoldAgeHK-Backend-Ready-2026-11-18.zip`. The same code with no hard-coded jewellery products: `catalogue-data.js` → `source: 'database'`, so the catalogue comes from the Supabase `products` table through `/api/catalogue` (SETUP-BACKEND.md, Step 2b). Page photos, logos and backgrounds stay; product photos, the static product cards, product-only translations and unused images are removed. Until products are added it shows "New designs are being added". Give this one to whoever builds the backend.

Make code changes in the demo folder, then rebuild the backend-ready copy from it (the build script removes the products, product-only translations and unused images, and makes photo descriptions generic), so the two never drift apart.

```bash
node build-backend-ready.cjs netlify-deploy-2026-11-04 backend-ready-YYYY-MM-DD
```

The script refuses to overwrite an existing folder, so use a new folder name (or delete the old copy first). `backend-ready-START-HERE.txt` is the START-HERE note it puts in that package.

## Open the website

Open `index.html` for the homepage. Keep the HTML, CSS, JavaScript, and `images` folder together. The current deploy folder is `netlify-deploy-2026-11-04/`. Serve it locally with `node preview-server.mjs netlify-deploy-2026-11-04` (set `PORT` to change the default port 4185).

## Consistency rules

- Every page uses the homepage header and footer. To change the header or footer, edit `index.html`, then copy the same markup to the other pages (other pages link Buyer login, RFQ and Search to the homepage with `index.html#buyer-login`, `#rfq` and `#search`).
- Every HTML, CSS and JavaScript file starts with the developer signature (a GOLDAGE ASCII wordmark, "Developer: Prinseyy"): an HTML comment straight after `<html>`, and a `/* … */` comment at the top of CSS and JS files. Copy it onto any new file; `build-backend-ready.cjs` keeps it on the files it writes.
- UK spelling (`jewellery`, matching Goldage Jewellery Limited); the trade term `colorstone`; the brand is "GoldAge" / "GoldAge HK", and the legal name is "Goldage Jewellery Limited".
- The 繁中 / EN switch works on every page and the choice is remembered between pages. Write and edit text in English only: once a translation key is set up (DeepL or Google, `SETUP-BACKEND.md` Step 3b), any English text without a saved translation is translated automatically through `/api/translate` the first time someone views it in 繁中, then remembered. Nothing needs translating by hand. To correct a wording, or to keep a phrase in English, add it to `i18n-saved.js` (that file always wins).

## Current experience

- Responsive GoldAgeHK B2B homepage with the updated jewellery hero and buyer portal entry.
- Working category carousels for rings, necklaces, bracelets, bangles, earrings, and pendants.
- Phone layout (screens up to 760px wide, every page): menu and 繁中 on the left of the header, logo in the middle, search and the RFQ basket with its count on the right. The menu opens as a full-screen list where Product, Manufacturing, Contact and About fold open one at a time, and each product category folds open to its styles (plus "View all"). The homepage hero has its own phone version: the two hero photos share one full-width frame as a slideshow (swipe, tap the dots, or wait 6 seconds) with a short caption each (`ga-m-hero-caption` in `index.html`; change it with the photo), and the wording and buttons sit underneath on the same dark green so the jewellery isn't covered. On the homepage each category is a carousel showing two designs at a time (photo and reference), swiped or moved with the ‹ › arrows, with "More +" beside the title. Text is larger than on desktop: small labels at least 13.5px, buttons 14.5px, body copy 16–17px, footer links 16px, and form fields 17px (16px or more also stops iPhones zooming in on a tapped field). Animations: the menu fades and slides in with its rows rising one after another, menu sections and product categories fold open and closed smoothly, sections rise into view as the page scrolls, each carousel has a progress bar and a one-time swipe hint per visit, pop-ups slide up, the header gains a shadow once the page scrolls, the basket pops when its count changes, and buttons and photos respond to a press. All animations are skipped when the phone is set to reduce motion. Tablet and desktop are unchanged.
- Product detail views with configuration, special requests, sizing remarks, and related designs.
- 3D view (iJewel3D), **off until GoldAge's models exist**. A design can show its interactive 3D model: its card gets a "3D" badge and its product view a **3D view** button beside the photos, and buyers can turn and zoom the piece. The viewer is iJewel's page (with its own analytics), so it loads only when someone taps 3D view and is removed when they go back to a photo or close the product; the cookie and privacy pages say so. No model links are stored: GoldAge keeps its catalogue models in one public iJewel3D Drive folder, each tagged with its SKU (e.g. `GA-RG-001`), and the site builds the viewer address from the SKU. To switch it on: (1) set the folder once — `ijewelFolder` near the end of `catalogue-data.js` (demo) or the Netlify setting `IJEWEL_FOLDER_ID` (database version); (2) mark the designs that have a model — `"has3d": true` on the product (demo) or tick `has_3d` in the products table. iJewel has no API to ask which SKUs have a model, which is why step 2 is needed. Steps for GoldAge in iJewel are in SETUP-BACKEND.md (Step 2b, "3D view"). Mark a design only once its model is tagged: if iJewel finds no model for the SKU, the viewer just shows "Error: Project not found." When the first real model is up, check that its tag is found (iJewel doesn't say whether tags are case-sensitive). The security policy (`_headers`, `frame-src`) allows frames from ijewel3d.com only; an iJewel white-label domain would need adding there and in `IJEWEL_EMBED` (script.js).
- Separate manufacturing page with Custom & OEM content, production procedure, and an indicative jewellery estimator.
- Trade services page (`services.html`): divisions, wholesale bulk-order entry, manufacturing partner story, Hong Kong showroom and production, buyer Q&A and contact. These sections were moved off the homepage, which now ends with the catalogue.
- About, buyer registration, privacy, terms, and cookie pages.
- Tiffany blue/turquoise, white, yellow-gold, and warm neutral palette.
- Instant search palette: press `/` or `Ctrl+K` (or the header search icon) to search all designs by name, SKU, job number, stone or category, with category filters, recently viewed designs and page shortcuts. Works in English and Traditional Chinese.
- Shareable product links: every design opens at its own URL (for example `#GA-RG-4491`); the product dialog has a Share link button, and the browser Back button closes the dialog.
- Shortlist & compare: heart any design, then open the shortlist from the floating buyer dock to view, compare side by side (with difference highlighting), download a CSV, add everything to the RFQ basket, or copy a `#shortlist=…` link that opens the same comparison for a colleague.
- Header menus: the Product mega menu shows a photo and live design count per category, and each style link (e.g. Bracelets → Tennis) filters the catalogue. Manufacturing, Contact and About open as icon dropdowns. Only one menu opens at a time; menus open on hover on desktop, pin on click, and close with Escape or an outside click. All menu text, including design counts, switches to Traditional Chinese with the 繁中 toggle (saved translations live in `i18n-saved.js`).
- The RFQ basket is open to every visitor. Buyer login remains an optional preview that unlocks the buyer dashboard.
- Traditional Chinese (繁中) across the whole site: headers, menus, footers, every page body, product names and descriptions, the product dialog, search, shortlist, RFQ basket, manufacturing estimator and batch-order matrix, registration form and its messages, and the 404 page. Dropdown choices keep their English values behind the scenes, so prices, CSV/PDF exports and submitted forms are identical in both languages. The privacy, terms and cookie pages show a Chinese summary of each section, with a note that the English version prevails. Still in English: the showroom street address, unit symbols in formulas, the "Cookie" loanword, and emails/server messages sent by the backend. New or edited text is machine-translated by the API (when set up) and otherwise stays English. Only the site's own wording is ever sent for translation: never text visitors type, emails, links or phone numbers. Have a native Cantonese/Traditional Chinese speaker review the wording before launch.

## Online forms (backend)

The RFQ basket, batch RFQ, manufacturing review request and buyer registration can send to GoldAge (database + email) through Netlify Functions in `netlify/functions/`. The same setup can switch on automatic Chinese translation (`/api/translate`, DeepL or Google). They switch on automatically once the accounts in `SETUP-BACKEND.md` are set up and the site is deployed from Git or the Netlify CLI; until then every form keeps its browser-only demo behaviour. The package also opens straight from disk: double-click `index.html` (see `START-HERE.txt`).

## Important production note

This package is a static client preview. Buyer login, RFQ, registration, product configuration, and manufacturing calculations are demonstrations until they are connected to a secure production backend. Confirm product specifications, prices, legal text, authentication, and data handling before a public launch.

## Main files

- `index.html` — homepage and catalogue
- `script.js` — catalogue, carousel, product modal, and buyer-preview behavior (exposes `window.GoldAgeCatalogue` for buyer tools)
- `buyer-tools.js` / `buyer-tools.css` — search palette, product links, shortlist & compare, buyer dock
- `manufacturing.html` / `manufacturing.js` — manufacturing page and estimator
- `services.html` / `services.css` — trade services page
- `site-shell.css` / `site-shell.js` — the shared header and footer on every page: menu button, RFQ count, buyer state, year, sticky-header offsets, and "/" or Ctrl+K search from any page
- `catalogue-data.js` — where the catalogue comes from: `source: 'static'` with the products listed in the file (demo), or `source: 'database'` (backend-ready)
- `catalogue-loader.js` — loads the catalogue (from the file or `/api/catalogue`) and starts the page scripts once it's ready
- `nav-menus.js` / `nav-menus.css` — header menus: product mega menu with category photos and search shortcuts, icon dropdowns, one-menu-at-a-time behaviour (every page)
- `mobile.css` / `mobile.js` — the phone layout (header, full-screen menu, two-up homepage carousels, larger text) and its animations; loaded last on every page and only active up to 760px wide
- `i18n.js` — the 繁中 / EN switch for every page, plus the automatic translation through `/api/translate` for any text without a saved translation
- `i18n-saved.js` — translations already done (loaded first on every page). It is never required reading: it saves API costs, keeps 繁中 working when the API isn't available, and lets you correct a machine translation
- `styles.css`, `layout-polish.css`, `catalogue-final.css`, `brand-refresh.css`, `ux-final.css` — visual system and responsive refinements
- `images/` — current website imagery
- `backend.js` — detects the backend and sends the forms; `netlify/` and `supabase/` — server code (forms, catalogue, translation), database schema and a products CSV template; `SETUP-BACKEND.md` — setup guide
- `START-HERE.txt` — how to view and publish the package; `_extra-assets/` — earlier logo and favicon, not used by the site
