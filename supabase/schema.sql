-- GoldAge HK — database schema for Supabase (Postgres).
-- Run once in the Supabase dashboard: SQL Editor → New query → paste this file → Run.
-- Safe to run again: everything uses "if not exists" / "on conflict do nothing".
--
-- Security model: Row Level Security is ON for every table and no public policies are defined,
-- so the browser-facing "anon" key cannot read or write anything. Only the Netlify Functions,
-- which use the secret service_role key, can insert rows. Staff work in the Supabase dashboard.

-- ------------------------------------------------------------------ shared
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ------------------------------------------------------------------ buyer applications (registration.html)
create table if not exists public.buyer_applications (
  id                  bigint generated always as identity primary key,
  reference           text unique not null,
  status              text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'more_info_requested')),
  company             text not null,
  email               text not null,
  office_phone        text not null,
  address             text not null,
  city                text not null,
  state               text not null,
  postal_code         text not null,
  country             text not null,
  website             text,
  contact_title       text not null,
  first_name          text not null,
  family_name         text not null,
  contact_email       text not null,
  mobile              text not null,
  whatsapp            text not null,
  business_nature     text[] not null default '{}',
  shop_count          text not null,
  product_interests   text[] not null default '{}',
  other_interest      text,
  purities            text[] not null default '{}',
  appointment_request text,
  consent_at          timestamptz not null,
  staff_notes         text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ------------------------------------------------------------------ RFQ basket (homepage catalogue)
-- status mirrors the buyer dashboard tracker: Submitted → Under review → Quote ready → Sample → Production → QC → Dispatched
create table if not exists public.rfqs (
  id             bigint generated always as identity primary key,
  reference      text unique not null,
  status         text not null default 'submitted' check (status in ('submitted', 'under_review', 'quote_ready', 'sample', 'production', 'qc', 'dispatched', 'closed')),
  company        text not null,
  email          text not null,
  notes          text,
  language       text not null default 'en',
  items          jsonb not null,             -- [{ sku, name, quantity, preferences: {…} }]
  total_designs  integer not null,
  total_units    integer not null,
  staff_notes    text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ------------------------------------------------------------------ batch order matrix (manufacturing.html)
create table if not exists public.bulk_quotes (
  id                bigint generated always as identity primary key,
  reference         text unique not null,
  status            text not null default 'submitted' check (status in ('submitted', 'under_review', 'quote_ready', 'sample', 'production', 'qc', 'dispatched', 'closed')),
  client_reference  text,
  company           text not null,
  email             text not null,
  contact_name      text,
  phone             text,
  notes             text,
  currency          text not null check (currency in ('HKD', 'USD')),
  hkd_per_usd       numeric,
  total_qty         integer not null,
  indicative_total  numeric(14, 2) not null,  -- calculated in the buyer's browser; not a binding price
  lines             jsonb not null,           -- [{ sku, name, purity, gemstone, size, qty, unitPrice }]
  staff_notes       text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ------------------------------------------------------------------ manufacturing review requests (manufacturing.html)
create table if not exists public.project_requests (
  id               bigint generated always as identity primary key,
  reference        text unique not null,
  status           text not null default 'submitted' check (status in ('submitted', 'under_review', 'cad', 'quote_ready', 'sample', 'production', 'closed')),
  company          text not null,
  email            text not null,
  request_type     text not null,
  reference_sku    text,
  notes            text not null,
  attachment_path  text,                      -- "<bucket>/<path>" in Supabase Storage
  attachment_name  text,
  staff_notes      text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ------------------------------------------------------------------ indexes, triggers, security
do $$
declare t text;
begin
  foreach t in array array['buyer_applications', 'rfqs', 'bulk_quotes', 'project_requests'] loop
    execute format('create index if not exists %I on public.%I (created_at desc)', t || '_created_idx', t);
    execute format('create index if not exists %I on public.%I (lower(email))', t || '_email_idx', t);
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_at()', t || '_touch', t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ------------------------------------------------------------------ private file storage for project attachments
insert into storage.buckets (id, name, public, file_size_limit)
values ('enquiry-files', 'enquiry-files', false, 4194304)
on conflict (id) do nothing;

-- ------------------------------------------------------------------ product catalogue
-- The website's catalogue (homepage, search, product pages, manufacturing batch orders) is read from this
-- table through /api/catalogue when catalogue-data.js is set to source: 'database'. Add and edit products in
-- Supabase → Table Editor → products. A product appears on the site when published = true (within ~2 minutes).
-- Required: sku (format GA-XX-NNNN: RG ring, NK necklace, BR bracelet, BG bangle, ER earring, PD pendant),
-- name, category and image_url. Everything else is optional and shows "To be confirmed" when empty.
create table if not exists public.products (
  sku                   text primary key check (sku ~ '^GA-[A-Z]{2}-[A-Z0-9]{1,10}$'),
  name                  text not null,
  category              text not null check (category in ('Ring', 'Necklace', 'Bracelet', 'Bangle', 'Earring', 'Pendant')),
  published             boolean not null default true,      -- untick to hide a product without deleting it
  sort_order            integer not null default 0,         -- lower numbers show first
  stone                 text,                               -- e.g. Diamond, Emerald, Multicolour accents
  theme                 text,                               -- e.g. Bridal, Everyday, High Jewellery
  short_description     text,                               -- one line on the product card
  description           text,                               -- full text in the product view
  design_notes          text[] not null default '{}',       -- short bullet points
  tags                  text[] not null default '{}',       -- search keywords and filters
  image_url             text not null,                      -- main photo: https link from the product-images bucket
  full_image_url        text,                               -- optional larger photo for the product view
  extra_image_urls      text[] not null default '{}',       -- optional extra angles
  image_alt             text,                               -- photo description for screen readers (defaults to name)
  image_position        text not null default 'center' check (image_position in ('center', 'top', 'bottom', 'left', 'right')),
  metal                 text,                               -- e.g. 18K Yellow Gold
  finish                text,                               -- e.g. Golden tone
  origin                text,                               -- stone origin, e.g. Natural, Lab-grown
  quality               text,                               -- e.g. VS / G-H
  diamond_weight        text,                               -- shown as written, e.g. 0.45 ct
  reference_size        text,                               -- e.g. US 6
  moq                   integer check (moq is null or moq > 0),   -- minimum order quantity (empty = 1)
  moq_unit              text not null default 'pieces',
  lead_time             text,                               -- e.g. 4–6 weeks
  metal_weight_g        numeric(8, 2) check (metal_weight_g is null or metal_weight_g > 0),  -- grams per piece; needed for indicative prices
  diamond_ct            numeric(8, 2) not null default 0 check (diamond_ct >= 0),
  colorstone_ct         numeric(8, 2) not null default 0 check (colorstone_ct >= 0),
  name_zh               text,                               -- optional Traditional Chinese; otherwise translated automatically
  short_description_zh  text,
  description_zh        text,
  setting               text,                               -- diamond setting, e.g. Halo, Pavé, Claw, Tennis line (leave empty if not known)
  has_3d                boolean not null default false,     -- tick when its 3D model is in GoldAge's iJewel folder, tagged with the SKU (SETUP-BACKEND.md)
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
-- Databases created from an earlier version of this file: add the 3D view column.
alter table public.products add column if not exists has_3d boolean not null default false;
alter table public.products add column if not exists setting text;
create index if not exists products_listing_idx on public.products (published, sort_order, sku);
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
alter table public.products enable row level security;

-- Public bucket for product photos: upload in Storage → product-images, then copy the file's public URL into
-- products.image_url. Public so the website can show the photos; nothing else is stored here.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

-- ------------------------------------------------------------------ automatic 繁中 translations (shared cache)
-- Filled by /api/translate: each English sentence on the website is machine-translated once and kept here,
-- so visitors never trigger a second paid translation of the same text. To correct a wording, edit
-- translated_text here (or add the sentence to i18n-saved.js, which always wins). Deleting rows is safe:
-- they are simply translated again the next time someone views them in 繁中.
create table if not exists public.site_translations (
  id               text primary key,          -- sha256 of target language + English text
  target_lang      text not null default 'zh-Hant',
  source_text      text not null,
  translated_text  text not null,
  provider         text not null,             -- deepl | google
  created_at       timestamptz not null default now()
);
alter table public.site_translations enable row level security;

-- ------------------------------------------------------------------ Phase 2 (later): buyer accounts
-- When buyer logins are added, link approved applications to Supabase Auth users, e.g.:
--   alter table public.buyer_applications add column user_id uuid references auth.users(id);
--   alter table public.rfqs add column user_id uuid references auth.users(id);
--   create policy "buyers read own rfqs" on public.rfqs for select using (auth.uid() = user_id);
