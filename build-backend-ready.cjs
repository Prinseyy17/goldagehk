// Builds the backend-ready copy of the GoldAge site: same code, but no hard-coded jewellery products.
// - catalogue-data.js switched to source: 'database' with no products (catalogue comes from Supabase via /api/catalogue)
// - static product cards removed from index.html
// - saved Chinese wording that only belonged to the removed products dropped from i18n-saved.js
// - images the site no longer uses removed (page-design photos, logos and textures stay)
// Usage: node build-backend-ready.cjs <source folder> <new folder>
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const [src, dst] = process.argv.slice(2).map((p) => path.resolve(p));
if (fs.existsSync(dst)) throw new Error(`destination already exists: ${dst}`);
fs.cpSync(src, dst, { recursive: true });
const rel = (file) => path.relative(dst, file).split(path.sep).join('/');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const report = {};

// ---------------------------------------------------------------- the products being removed (from the demo data)
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(src, 'catalogue-data.js'), 'utf8'), sandbox);
const demoProducts = sandbox.window.GoldAgeCatalogueData.products;
const productStrings = new Set();
for (const p of demoProducts) {
  [p.name, p.shortDescription, p.description, p.alt, p.photo, p.specificationStatus, ...(p.designNotes || [])]
    .filter((s) => typeof s === 'string' && s.trim()).forEach((s) => productStrings.add(s.trim()));
}

// The developer signature at the top of the demo files is kept on the files written fresh below.
const SIGNATURE = (fs.readFileSync(path.join(src, 'catalogue-data.js'), 'utf8').match(/^\/\*[\s\S]*?Developer: Prinseyy[\s\S]*?\*\/\n\n/) || [''])[0];

// ---------------------------------------------------------------- catalogue-data.js → database
fs.writeFileSync(path.join(dst, 'catalogue-data.js'), `${SIGNATURE}// GoldAge catalogue settings (backend-ready package).
// source: 'database' — products are loaded from Supabase (table \`products\`) through /api/catalogue.
// Add products in Supabase → Table Editor → products (SETUP-BACKEND.md, Step 2b). Until the backend is connected,
// or while the table is empty, the catalogue shows a "New designs are being added" message.
// For an offline demo instead, set source: 'static' and list products here (catalogue-loader.js shows the fields).
// 3D views (iJewel3D): set IJEWEL_FOLDER_ID in Netlify and tick has_3d on the products (SETUP-BACKEND.md, Step 2b).
(function (root) {
  'use strict';
  root.GoldAgeCatalogueData = Object.freeze({ source: 'database', products: [], pricingSpecs: {} });
})(window);
`);

// ---------------------------------------------------------------- index.html: drop the static product cards
const indexFile = path.join(dst, 'index.html');
let index = fs.readFileSync(indexFile, 'utf8');
const cards = index.match(/<article class="ga-sku-card[\s\S]*?<\/article>\s*/g) || [];
index = index.replace(/<article class="ga-sku-card[\s\S]*?<\/article>\s*/g, '');
fs.writeFileSync(indexFile, index);
report.staticCardsRemoved = cards.length;

// Page-design photos stay, but their descriptions no longer name products that aren't in this package.
const altSwaps = [
  ['about.html', 'alt="Celestial Crescent Earrings from the GoldAge photo collection"', 'alt="Crescent-shaped earrings from the GoldAge photo collection"'],
  ['index.html', 'content="GoldAge collection featuring the Aurora Bloom Ring"', 'content="GoldAge fine jewellery collection"'],
  ['manufacturing.html', 'alt="Aurora Bloom Ring — GoldAge wholesale catalogue design GA-RG-001."', 'alt="GoldAge manufacturing design."'],
  ['manufacturing.html', '<figcaption><span>GA-RG-001</span> · <span>Manufacturing reference</span></figcaption>', '<figcaption><span>GoldAge</span> · <span>Manufacturing reference</span></figcaption>']
];
for (const [page, from, to] of altSwaps) {
  const file = path.join(dst, page);
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes(from)) throw new Error(`${page}: alt text not found`);
  fs.writeFileSync(file, html.split(from).join(to));
}

// ---------------------------------------------------------------- i18n-saved.js: drop product-only wording
const textFiles = () => walk(dst).filter((f) => /\.(html|js|css|mjs|xml|json|webmanifest|txt|md|toml)$/i.test(f) || path.basename(f) === '_headers');
const otherText = textFiles()
  .filter((f) => !['catalogue-data.js', 'i18n-saved.js'].includes(rel(f)))
  .map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const savedSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(dst, 'i18n-saved.js'), 'utf8'), savedSandbox);
const saved = savedSandbox.window.GoldAgeZhSaved;
const kept = [];
const dropped = [];
for (const [english, chinese] of Object.entries(saved)) {
  if (productStrings.has(english) && !otherText.includes(english)) dropped.push(english);
  else kept.push([english, chinese]);
}
fs.writeFileSync(path.join(dst, 'i18n-saved.js'), `${SIGNATURE}// GoldAge — Traditional Chinese (繁中) wording that has already been translated for this site.
// You never need to edit this file. English text that is not listed here is translated automatically
// through the /api/translate endpoint (see i18n.js and SETUP-BACKEND.md) and remembered.
// It is kept because:
//   - the site doesn't pay the translation API again for text that is already done;
//   - 繁中 still works when the API is not available (opened from disk, drag-and-drop deploys, no key yet);
//   - wording here wins over the API, so to correct a machine translation, add or edit the line here.
// Keys are the exact English text shown on the site; values are the Traditional Chinese. An entry whose Chinese
// is the same as its English keeps that text in English and stops it being sent for translation.
// Product names and descriptions are not listed here: they come from the database, with optional Chinese
// columns (name_zh, short_description_zh, description_zh), or are translated automatically.
(function (root) {
  'use strict';
  const dictionary = {
${kept.map(([en, zh]) => `    ${JSON.stringify(en)}: ${JSON.stringify(zh)}`).join(',\n')}
  };

  root.GoldAgeZhSaved = dictionary;
})(window);
`);
report.savedTranslations = { kept: kept.length, droppedProductOnly: dropped.length };

// ---------------------------------------------------------------- images: keep what the site uses
const referenced = textFiles().map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const removedImages = [];
let removedBytes = 0;
for (const file of walk(path.join(dst, 'images'))) {
  const r = rel(file);
  const keepAnyway = r.startsWith('images/banners/') || /logo|favicon|social/i.test(path.basename(r));
  if (keepAnyway || referenced.includes(r)) continue;
  removedBytes += fs.statSync(file).size;
  fs.rmSync(file);
  removedImages.push(r);
}
for (const dir of walk(path.join(dst, 'images')).map((f) => path.dirname(f))) void dir;
(function prune(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) prune(path.join(dir, e.name));
  if (dir !== path.join(dst, 'images') && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
})(path.join(dst, 'images'));
report.images = { removed: removedImages.length, removedMB: +(removedBytes / 1048576).toFixed(1), kept: walk(path.join(dst, 'images')).map(rel) };

// ---------------------------------------------------------------- package notes for this version
fs.copyFileSync(path.join(__dirname, 'backend-ready-START-HERE.txt'), path.join(dst, 'START-HERE.txt'));

// ---------------------------------------------------------------- what is left that mentions a removed product
const leftovers = [];
for (const f of textFiles()) {
  const r = rel(f);
  if (r.startsWith('supabase/') || r === 'SETUP-BACKEND.md') continue;
  const content = fs.readFileSync(f, 'utf8');
  for (const p of demoProducts) {
    if (content.includes(p.name)) leftovers.push(`${r}: name "${p.name}"`);
    if (new RegExp(`\\b${p.sku}\\b`).test(content)) leftovers.push(`${r}: sku ${p.sku}`);
  }
}
report.mentionsOfRemovedProducts = leftovers;
console.log(JSON.stringify(report, null, 1));
