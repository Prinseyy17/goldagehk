# GoldAge HK — switching on the backend (enquiries, catalogue, translation)

**Who this is for:** whoever sets up GoldAge's hosting and accounts.
**Time needed:** about an hour, plus waiting for the email domain to verify.

## What this does

The website already contains the code to send four forms to GoldAge:

| Form | Page | What GoldAge receives |
|---|---|---|
| RFQ basket | Homepage catalogue | Designs, quantities and buyer preferences |
| Batch RFQ | Manufacturing → Build a multi-size batch | Every line: design, metal, gemstone, size, qty, indicative price |
| Manufacturing review request | Manufacturing → Request a Manufacturing Review | Brief plus an optional file (CAD, sketch or photo, max 4 MB) |
| Buyer application | Registration | Company profile, person in charge, business type and interests |

Once it's switched on, each submission:

- is saved to a database
- is emailed to GoldAge's sales inbox (replying goes straight to the buyer)
- sends the buyer a confirmation email with a reference number such as `RFQ-261112-7K3QP`

**Until it's switched on, nothing changes.** The forms keep working as a browser-only demo, and the site detects the switch by itself. No code edits are needed at any step.

The same setup also runs the **product catalogue from the database** when `catalogue-data.js` is set to `source: 'database'` (Step 2b), and can switch on **automatic Chinese translation** for the 繁中 button (Step 3b). Once it's on, any English text without a saved translation (new products, edited wording, new pages) is translated automatically the first time someone views it in 繁中, and nobody has to translate it by hand.

## What you need

| Service | Used for | Notes |
|---|---|---|
| **Netlify** | Hosting (already in use) | Deploy method must change; see Step 1 |
| **Supabase** (supabase.com) | Database, product catalogue and file storage | Free plan to start. Free projects can pause when idle, so use a paid plan once the site is live |
| **Resend** (resend.com) | Sending email | Needs access to the company domain's DNS settings |
| **A sales inbox** | Receives every enquiry | For example sales@ or enquiries@ on GoldAge's domain |
| **DeepL** (deepl.com/pro-api) *or* **Google Cloud Translation** | *Optional.* Automatic 繁中 translation | DeepL API Free covers 500,000 characters a month at no cost, which is far more than this site needs |

> **Smallest working setup:** Resend on its own. Enquiries then arrive by email but aren't stored. The recommended setup is both Resend and Supabase.

---

## Step 1: Deploy from Git or the Netlify CLI (required)

Netlify **does not deploy server functions from drag-and-drop uploads**. Switch to one of these:

**A. Git (recommended)**
1. Put this folder in a private GitHub repository. Its top level should hold `index.html`, `netlify.toml`, `netlify/`, `supabase/` and the rest.
2. In Netlify, go to *Site configuration → Build & deploy → Link repository* and choose that repository.
3. Set **Base directory** to empty, **Build command** to empty, and **Publish directory** to `.`.

`netlify.toml` already holds the rest of the settings. From then on, every push to the repository redeploys the site.

**B. Netlify CLI**
```bash
npm install -g netlify-cli
netlify login
netlify link
netlify deploy --prod
```
Run the last three commands inside this folder.

## Step 2: Supabase (database and files)

1. Create a project. Pick the region closest to Hong Kong, such as Singapore.
2. Go to *SQL Editor → New query*, paste in all of `supabase/schema.sql`, and click **Run**. This creates six tables (four for enquiries, `products` for the catalogue, `site_translations` for saved translations), a private file bucket `enquiry-files` and a public bucket `product-images` for product photos.
3. Go to *Project Settings → API* and copy two values:
   - **Project URL**
   - the **`service_role`** key (secret)

## Step 2b: Product catalogue (when `catalogue-data.js` says `source: 'database'`)

The backend-ready package ships with **no products**. The site reads the catalogue from the `products` table through `/api/catalogue`: the homepage carousels, search, product pages, shortlist, RFQ basket and the manufacturing batch-order table all use it. Until products are added (or before the backend is connected) the catalogue shows "New designs are being added".

**Add a product**
1. Upload its photo(s) in Supabase *Storage → `product-images`*. Square photos (about 1100 × 1100 px, WebP or JPG, under 5 MB) look best. Click the file and **Copy URL**.
2. Go to *Table Editor → `products` → Insert row* and fill in at least:

| Column | Example | Notes |
|---|---|---|
| `sku` | `GA-RG-1001` | `GA-` + category code + up to 10 letters/digits. Codes: RG ring, NK necklace, BR bracelet, BG bangle, ER earring, PD pendant |
| `name` | Oval Halo Ring | Shown on cards and in search |
| `category` | Ring | One of Ring, Necklace, Bracelet, Bangle, Earring, Pendant |
| `image_url` | the copied photo URL | Main photo |

3. Optional columns fill in the product page: `short_description`, `description`, `design_notes` and `tags` (lists), `stone`, `theme`, `metal`, `finish`, `origin`, `quality`, `diamond_weight`, `reference_size`, `moq`, `lead_time`, `full_image_url` and `extra_image_urls` (more photos), `image_alt`, `sort_order` (lower shows first).
4. **Indicative prices** appear when `metal_weight_g` is filled in (plus `diamond_ct` and `colorstone_ct` if it has stones). Without a weight the product shows "Request a quotation" and isn't offered in the manufacturing batch-order table.
5. **Chinese:** leave `name_zh`, `short_description_zh` and `description_zh` empty to have them machine-translated (Step 3b), or fill them in to use your own wording.

The product appears on the site within about two minutes (the catalogue is cached briefly). Untick `published` to hide a product without deleting it.

**Adding many products at once:** fill in `supabase/products-template.csv` (one row per product; list columns use the format `{"Bridal","Diamond"}`), then in *Table Editor → `products` → Insert → Import data from CSV*.

**Diamond setting (optional):** fill `setting` with how the stones are set, for example Halo, Pavé, Claw, Bezel, Channel or Tennis line. It shows in the product details, the shortlist comparison and the full catalogue (`/?catalogue=all`). Leave it empty when it is not known.

**3D view (optional):** a product can also show its interactive 3D model from [iJewel3D](https://ijewel3d.com) (the free plan includes embedding). No links are pasted anywhere: GoldAge keeps all catalogue models in **one iJewel3D Drive folder**, and the site finds each model by its SKU. In iJewel, upload the model (best as `.3dm` from Rhino or MatrixGold, one layer per material), right-click it → **Make Public**, then right-click → **Edit Tags** and add the product's SKU exactly as it is in `sku` (e.g. `GA-RG-001`); each SKU on one model only. For the model to start without a second click, turn on **Autoplay** in its Share → Embed → Embed settings. Then: (1) once, add the Netlify setting `IJEWEL_FOLDER_ID` (Step 4) with the folder's ID, the text after `/drive/folders/` in its address, or the whole address; (2) tick `has_3d` on each product whose model is in that folder. Tick it only once the model is tagged: if iJewel finds no model for the SKU, the viewer shows "Error: Project not found." Those products get a "3D" badge on their card and a **3D view** button beside their photos; the viewer loads from iJewel only when a buyer taps it. With no folder set, no 3D views appear even if `has_3d` is ticked. If the database was set up before this column existed, run `supabase/schema.sql` again (it only adds what's missing); until then the catalogue loads without 3D views.

**Photos from elsewhere:** `image_url` can also be a path inside the website (for example `images/products/ring.webp` if you add the file to the site), or any `https://` link on a Supabase domain. Other domains are blocked by the site's security settings; add them to `img-src` in `_headers` if needed.

## Step 3: Resend (email)

1. Create an account, then go to *Domains → Add domain* and enter GoldAge's domain.
2. Add the DNS records Resend shows at the domain registrar, then wait until the domain shows **Verified**.
3. Go to *API Keys → Create API key* and give it sending access.

## Step 3b: Translation API (optional, for the 繁中 button)

Pick **one** provider:

- **DeepL (recommended):** sign up for the *DeepL API Free* plan, then copy the key from *Account → API Keys*. Free keys end in `:fx`. When the monthly allowance runs out, DeepL just stops translating until the next month; it never charges for it.
- **Google Cloud Translation:** create a project, enable the *Cloud Translation API*, then create an API key under *APIs & Services → Credentials*. Restrict the key to the Cloud Translation API and set a quota or budget alert.

How it works:

- The wording in `i18n-saved.js` (everything already on the site today) is used first and is never sent to the provider.
- Any other English text is sent once from the server to the provider. The result is stored in the `site_translations` table (if Supabase is set up) and in each visitor's browser, so the same sentence is never paid for twice.
- Only the website's own text is sent. Text visitors type, email addresses, links and phone numbers are never sent.
- **To fix a machine translation**, edit `translated_text` in the `site_translations` table, or add the sentence to `i18n-saved.js` (that file always wins). Visitors who already saw the old wording keep it in their browser until they clear site data.
- Without a key (or when the site is opened from disk, or uploaded by drag-and-drop), text that isn't in `i18n-saved.js` simply stays in English.

## Step 4: Add the settings to Netlify

In Netlify, go to *Site configuration → Environment variables*, add each of these, and make sure the **Functions** scope is included:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Project URL from Step 2 |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key from Step 2 (**secret**) |
| `RESEND_API_KEY` | API key from Step 3 (**secret**) |
| `MAIL_FROM` | `GoldAge HK <enquiries@your-domain.com>` (must use the verified domain) |
| `MAIL_TO_SALES` | Sales inbox. Separate several addresses with commas |
| `MAIL_REPLY_TO` | *Optional.* Where buyers' replies go. Defaults to the first sales inbox |
| `SEND_BUYER_CONFIRMATIONS` | *Optional.* Set to `false` to stop automatic confirmation emails |
| `DEEPL_API_KEY` | *Optional.* DeepL key from Step 3b (**secret**) |
| `GOOGLE_TRANSLATE_API_KEY` | *Optional.* Google key from Step 3b (**secret**). Used only if no DeepL key is set |
| `IJEWEL_FOLDER_ID` | *Optional.* GoldAge's iJewel3D Drive folder of 3D models, which switches on 3D views (see "3D view" in Step 2b). The folder ID or its address |

Then go to *Deploys → Trigger deploy → Deploy site* so the functions pick up the new settings.

`.env.example` lists the same variables. Never put real keys in any file in this folder.

## Step 5: Test

1. Open `https://<your-site>/api/catalogue`. You should see `{"ok":true,"products":[…]}` listing the published products (an empty list until you add some).
2. Open `https://<your-site>/api/health`. You should see `{"live":true,"storage":true,"email":true,"translate":true}` (`translate` is `false` if you skipped Step 3b).
3. On the homepage, add a design to the RFQ basket. The button should now read **Send RFQ to GoldAge**. Submit it using your own email address.
4. Check that all of these happened:
   - an email arrived in the sales inbox
   - a confirmation email arrived at your address
   - a new row appeared in Supabase under *Table Editor → `rfqs`*
5. Repeat for each of the other three:
   - the batch RFQ (a contact form pops up)
   - the manufacturing review request (try attaching a file)
   - a buyer registration

If a form shows an error, check *Netlify → Logs → Functions*. Each failure is logged with its reference number.

**Translation:** on any page, type a new English sentence somewhere temporary (or add a product), switch to 繁中 and reload. The sentence should appear in Chinese within a second or two, and a row should appear in *Table Editor → `site_translations`*. If it stays in English, check the function logs for `translation failed`.

---

## Day to day for GoldAge staff

- **Reply by email.** Every notification's reply-to address is the buyer.
- **Track progress in Supabase** (*Table Editor*). Change the `status` column and use `staff_notes` for internal notes:
  - RFQs and batch quotes: `submitted → under_review → quote_ready → sample → production → qc → dispatched` (or `closed`)
  - Buyer applications: `pending → approved / declined / more_info_requested`
- **Attachments** are in *Storage → `enquiry-files`*. If storage fails, the file is attached to the notification email instead.

## Security, as built

- The `service_role` key only ever lives in Netlify's environment settings. The website never sees it.
- Every table has Row Level Security switched on with no public access, so only the server functions can write.
- Requests from other websites are refused, every field is validated and size-limited, and a hidden honeypot field catches simple spam bots.
- `netlify.toml` blocks public download of the server code, the database schema and this guide.
- If spam becomes a problem, add Cloudflare Turnstile or Netlify rate limiting. That's a small follow-up.

## Before launch: content checklist (GoldAge to approve)

- [ ] **Privacy policy** (`privacy.html`). The site now stores business and personal details. State what's collected and why, who can see it, how long it's kept, and that Supabase (storage) and Resend (email) process it. Section 11 names DeepL as the translation provider (it receives website text only, no personal data). If you use Google instead, change that sentence. This is required under Hong Kong's Personal Data (Privacy) Ordinance.
- [ ] **Terms** (`terms.html`). Confirm that RFQs and website prices are indicative and not binding offers.
- [ ] **Search engines.** Every page currently has `noindex, nofollow`. Remove it when the site should appear on Google.
- [ ] **Prototype wording.** The buyer login and dashboard are still demos until Phase 2.

## What's not built yet

| Phase | Adds |
|---|---|
| **2: Buyer accounts** | Real logins for approved applicants (Supabase Auth); a dashboard showing real RFQ statuses; prices for approved buyers only; pricing calculated on the server |
| **3: Payments** | Deposit and sample invoices through Stripe or Airwallex hosted invoices; payment confirmations update order status automatically; bank-transfer details on quotations |
| **4: Operations** | A staff admin page, catalogue editing without code, and a live gold-price feed |

## Files

| File | Purpose |
|---|---|
| `netlify/functions/health.mjs` | `GET /api/health`: tells the site whether online sending is on |
| `netlify/functions/catalogue.mjs` | `GET /api/catalogue`: published products from the `products` table |
| `netlify/lib/catalogue.mjs` | Turns database rows into the product format the site uses |
| `netlify/functions/rfq.mjs` | `POST /api/rfq`: homepage RFQ basket |
| `netlify/functions/bulk-quote.mjs` | `POST /api/bulk-quote`: manufacturing batch RFQ |
| `netlify/functions/project-request.mjs` | `POST /api/project-request`: manufacturing review request plus file |
| `netlify/functions/register.mjs` | `POST /api/register`: buyer application |
| `netlify/functions/translate.mjs` | `POST /api/translate`: automatic 繁中 translation (DeepL or Google) |
| `netlify/lib/translate.mjs` | Translation providers and the shared translation cache |
| `netlify/lib/core.mjs` | Shared validation, database, storage and email code (no npm packages) |
| `supabase/schema.sql` | Database tables, security settings and file bucket |
| `backend.js` | Browser side: detects the backend and sends the forms |
| `catalogue-data.js` / `catalogue-loader.js` | Browser side: where the catalogue comes from (`source: 'static'` products in the file, or `source: 'database'`) |
| `supabase/products-template.csv` | Column headings for importing products in bulk |
| `i18n.js` / `i18n-saved.js` | Browser side: the 繁中 switch, and the translations already done |
| `.env.example` | List of settings |

**Local testing for developers:** copy `.env.example` to `.env`, fill in test keys, and run `netlify dev` in this folder. With no keys set, `/api/health` reports nothing configured and the site stays in demo mode.
