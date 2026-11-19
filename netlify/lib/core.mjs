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

// Shared helpers for GoldAge Netlify Functions.
// No npm dependencies: Supabase (database + file storage) and Resend (email) are called over plain HTTPS.
// Every integration is optional and switched on by environment variables — see SETUP-BACKEND.md.

export const env = (key, fallback = '') => String(process.env[key] ?? fallback).trim();

/** Machine translation for the 繁中 switch: DeepL if its key is set, otherwise Google Cloud Translation. */
export const translationProvider = () => (env('DEEPL_API_KEY') ? 'deepl' : env('GOOGLE_TRANSLATE_API_KEY') ? 'google' : null);

export function backendStatus() {
  return {
    storage: Boolean(env('SUPABASE_URL') && env('SUPABASE_SERVICE_ROLE_KEY')),
    email: Boolean(env('RESEND_API_KEY') && env('MAIL_FROM') && salesInbox().length),
    translate: Boolean(translationProvider())
  };
}

export const salesInbox = () => env('MAIL_TO_SALES').split(',').map((address) => address.trim()).filter(Boolean);

/* ---------------------------------------------------------------- responses */
export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
  });
}

const FRIENDLY_FAILURE = "We couldn't send your request just now. Please try again in a moment, or contact GoldAge on WhatsApp (+852 9844 6313).";

export class InputError extends Error {
  constructor(fields) { super('invalid_input'); this.fields = fields; }
}

/* ---------------------------------------------------------------- request handling */
export function sameOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return true; // non-browser clients; the honeypot and validation still apply
  try { return new URL(origin).host === new URL(req.url).host; } catch { return false; }
}

export async function readJson(req, maxBytes) {
  const declared = Number(req.headers.get('content-length') || 0);
  if (declared > maxBytes) throw Object.assign(new Error('too_large'), { status: 413 });
  const text = await req.text();
  if (text.length > maxBytes) throw Object.assign(new Error('too_large'), { status: 413 });
  try {
    const body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not_object');
    return body;
  } catch {
    throw Object.assign(new Error('bad_json'), { status: 400 });
  }
}

/** Wraps a POST handler with method/origin/size checks, the spam honeypot and consistent error replies. */
export function endpoint(handle, { maxBytes = 200_000 } = {}) {
  return async (req) => {
    if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
    if (!sameOrigin(req)) return json(403, { error: 'forbidden' });
    const status = backendStatus();
    if (!status.storage && !status.email) return json(503, { error: 'not_configured' });

    let body;
    try { body = await readJson(req, maxBytes); }
    catch (error) {
      return error.status === 413
        ? json(413, { error: 'too_large', message: 'That upload is too large. Please keep attachments under 4 MB.' })
        : json(400, { error: 'bad_request', message: FRIENDLY_FAILURE });
    }

    // Honeypot: a hidden field real visitors never fill in. Pretend success so bots learn nothing.
    if (String(body.contact_fax ?? '').trim()) return json(200, { ok: true, reference: reference('REF') });

    try {
      return await handle(body, req);
    } catch (error) {
      if (error instanceof InputError) {
        return json(422, { error: 'invalid', message: `Please check: ${error.fields.join(', ')}.`, fields: error.fields });
      }
      console.error('[goldage] unexpected error', error?.message || error);
      return json(500, { error: 'server_error', message: FRIENDLY_FAILURE });
    }
  };
}

/* ---------------------------------------------------------------- validation */
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
export const cleanText = (value, max = 500) => String(value ?? '').replace(CONTROL_CHARS, '').trim().slice(0, max);
export const isEmail = (value) => value.length <= 254 && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(value);
export const SKU_PATTERN = /^GA-[A-Z]{2}-[A-Z0-9]{1,10}$/;
/** "metalPurity" -> "Metal purity" for emails. */
export const humanize = (key) => String(key).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase()).replace(/ ([A-Z])/g, (m) => m.toLowerCase());
export const COMPANY_FOOTER = 'GoldAge Jewellery Limited · Focal Industrial Centre, 21 Man Lok Street, Hunghom, Kowloon, Hong Kong · WhatsApp +852 9844 6313';

/** Collects field errors so a reply can list everything that needs fixing at once. */
export function validator(body) {
  const errors = [];
  const fail = (label) => { if (!errors.includes(label)) errors.push(label); };
  return {
    errors,
    fail,
    text(key, { label = key, max = 500, required = false } = {}) {
      const value = cleanText(body[key], max);
      if (required && !value) fail(label);
      return value;
    },
    email(key, { label = 'email address', required = true } = {}) {
      const value = cleanText(body[key], 254).toLowerCase();
      if ((required || value) && !isEmail(value)) fail(label);
      return value;
    },
    oneOf(key, options, { label = key, required = false } = {}) {
      const value = cleanText(body[key], 100);
      if ((required || value) && !options.includes(value)) fail(label);
      return value;
    },
    list(key, options, { label = key, required = false, max = 20 } = {}) {
      const raw = Array.isArray(body[key]) ? body[key] : body[key] ? [body[key]] : [];
      const value = [...new Set(raw.map((item) => cleanText(item, 60)).filter((item) => options.includes(item)))].slice(0, max);
      if (required && !value.length) fail(label);
      return value;
    },
    done() { if (errors.length) throw new InputError(errors); }
  };
}

/** Flattens a small object of buyer preferences into safe strings. */
export function cleanRecord(value, { maxKeys = 30, maxValue = 300 } = {}) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).slice(0, maxKeys)
    .map(([key, item]) => [cleanText(key, 60), cleanText(item, maxValue)])
    .filter(([key, item]) => key && item));
}

const ALLOWED_UPLOADS = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf', stl: 'model/stl', '3dm': 'application/octet-stream', obj: 'model/obj', zip: 'application/zip' };
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Validates an optional { name, data(base64) } attachment and returns { filename, contentType, bytes }. */
export function readAttachment(raw, fail) {
  if (!raw) return null;
  const name = cleanText(raw.name, 120);
  const extension = name.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_UPLOADS[extension]) { fail('attachment type (JPG, PNG, WEBP, PDF, STL, 3DM, OBJ or ZIP)'); return null; }
  const base64 = String(raw.data || '').replace(/^data:[^,]*,/, '');
  if (!/^[A-Za-z0-9+/=\s]+$/.test(base64)) { fail('attachment'); return null; }
  const bytes = Buffer.from(base64, 'base64');
  if (!bytes.length || bytes.length > MAX_UPLOAD_BYTES) { fail('attachment size (max 4 MB)'); return null; }
  const filename = name.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+/, '').slice(-100) || `attachment.${extension}`;
  return { filename, contentType: ALLOWED_UPLOADS[extension], bytes };
}

/* ---------------------------------------------------------------- references */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function reference(prefix) {
  const now = new Date();
  const date = `${String(now.getUTCFullYear()).slice(-2)}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}`;
  const random = Array.from(crypto.getRandomValues(new Uint8Array(5)), (byte) => ALPHABET[byte % ALPHABET.length]).join('');
  return `${prefix}-${date}-${random}`;
}

/* ---------------------------------------------------------------- Supabase */
function supabaseHeaders(extra = {}) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  return { apikey: key, Authorization: `Bearer ${key}`, ...extra };
}

/** Calls the Supabase REST API with the server key, e.g. supabaseFetch('/rest/v1/site_translations?select=id'). */
export function supabaseFetch(path, { headers = {}, ...init } = {}) {
  return fetch(`${env('SUPABASE_URL').replace(/\/$/, '')}${path}`, { ...init, headers: supabaseHeaders(headers) });
}

async function insertRow(table, row) {
  const response = await fetch(`${env('SUPABASE_URL').replace(/\/$/, '')}/rest/v1/${table}`, {
    method: 'POST',
    headers: supabaseHeaders({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
    body: JSON.stringify(row)
  });
  if (!response.ok) throw new Error(`database insert into ${table} failed (${response.status}): ${(await response.text()).slice(0, 300)}`);
}

async function uploadFile(path, file) {
  const bucket = env('SUPABASE_FILES_BUCKET', 'enquiry-files');
  const response = await fetch(`${env('SUPABASE_URL').replace(/\/$/, '')}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: supabaseHeaders({ 'Content-Type': file.contentType, 'x-upsert': 'false' }),
    body: file.bytes
  });
  if (!response.ok) throw new Error(`file upload failed (${response.status}): ${(await response.text()).slice(0, 300)}`);
  return `${bucket}/${path}`;
}

/* ---------------------------------------------------------------- email (Resend) */
async function sendEmail({ to, subject, html, text, replyTo, attachments = [] }) {
  const response = await fetch(env('RESEND_API_URL', 'https://api.resend.com/emails'), {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('MAIL_FROM'),
      to,
      subject,
      html,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
      ...(attachments.length ? { attachments: attachments.map((file) => ({ filename: file.filename, content: file.bytes.toString('base64') })) } : {})
    })
  });
  if (!response.ok) throw new Error(`email send failed (${response.status}): ${(await response.text()).slice(0, 300)}`);
}

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Builds a simple, email-client-safe HTML message plus a plain-text twin.
 * blocks: [{ title, rows: [[label, value], …] } | { title, table: { head: [...], rows: [[...], …] } } | { paragraph }]
 */
export function composeEmail({ heading, intro, blocks = [], footer }) {
  const cell = 'padding:8px 10px;border-bottom:1px solid #e4e8e6;font:14px/1.45 Arial,Helvetica,sans-serif;color:#22302e;vertical-align:top;';
  const head = 'padding:8px 10px;border-bottom:2px solid #087a77;font:bold 12px Arial,Helvetica,sans-serif;color:#075657;text-align:left;';
  const htmlBlocks = blocks.map((block) => {
    const title = block.title ? `<h3 style="margin:24px 0 8px;font:bold 15px Arial,Helvetica,sans-serif;color:#075657;">${escapeHtml(block.title)}</h3>` : '';
    if (block.paragraph) return `<p style="margin:16px 0;font:14px/1.6 Arial,Helvetica,sans-serif;color:#22302e;">${escapeHtml(block.paragraph)}</p>`;
    if (block.rows) {
      const rows = block.rows.filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
        .map(([label, value]) => `<tr><td style="${cell}width:38%;color:#5f6f6c;">${escapeHtml(label)}</td><td style="${cell}white-space:pre-wrap;">${escapeHtml(value)}</td></tr>`).join('');
      return `${title}<table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;">${rows}</table>`;
    }
    if (block.table) {
      const thead = `<tr>${block.table.head.map((h) => `<th style="${head}">${escapeHtml(h)}</th>`).join('')}</tr>`;
      const rows = block.table.rows.map((row) => `<tr>${row.map((value) => `<td style="${cell}">${escapeHtml(value)}</td>`).join('')}</tr>`).join('');
      return `${title}<table cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;">${thead}${rows}</table>`;
    }
    return '';
  }).join('');
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f4f7f6;">
<div style="max-width:680px;margin:0 auto;padding:28px 30px;background:#ffffff;border-top:3px solid #087a77;">
<p style="margin:0 0 6px;font:bold 11px Arial,Helvetica,sans-serif;letter-spacing:.12em;color:#91610b;">GOLDAGE JEWELLERY LIMITED</p>
<h2 style="margin:0 0 12px;font:22px Georgia,serif;color:#075657;">${escapeHtml(heading)}</h2>
${intro ? `<p style="margin:0 0 8px;font:14px/1.6 Arial,Helvetica,sans-serif;color:#22302e;">${escapeHtml(intro)}</p>` : ''}
${htmlBlocks}
${footer ? `<p style="margin:28px 0 0;font:12px/1.6 Arial,Helvetica,sans-serif;color:#6f7875;">${escapeHtml(footer)}</p>` : ''}
</div></body></html>`;
  const text = [
    'GOLDAGE JEWELLERY LIMITED', heading, '', intro || '',
    ...blocks.flatMap((block) => {
      if (block.paragraph) return ['', block.paragraph];
      if (block.rows) return ['', block.title ? `${block.title}:` : '', ...block.rows.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '').map(([l, v]) => `- ${l}: ${v}`)];
      if (block.table) return ['', block.title ? `${block.title}:` : '', block.table.head.join(' | '), ...block.table.rows.map((row) => row.join(' | '))];
      return [];
    }),
    '', footer || ''
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return { html, text };
}

/* ---------------------------------------------------------------- delivery */
/**
 * Saves the record (when Supabase is configured) and emails the sales team plus a buyer confirmation
 * (when Resend is configured). Succeeds if at least one channel worked, so nothing is silently lost.
 */
export async function deliver({ reference: ref, table, row, attachment = null, staffEmail, buyerEmail }) {
  const status = backendStatus();
  const outcome = { stored: false, emailed: false, buyerConfirmed: false };
  let storedPath = null;

  if (status.storage) {
    try {
      if (attachment) storedPath = await uploadFile(`${table}/${ref}/${attachment.filename}`, attachment);
      await insertRow(table, { ...row, ...(attachment ? { attachment_path: storedPath, attachment_name: attachment.filename } : {}) });
      outcome.stored = true;
    } catch (error) {
      console.error(`[goldage] ${ref} storage failed:`, error.message);
    }
  }

  if (status.email) {
    try {
      await sendEmail({
        to: salesInbox(),
        ...staffEmail,
        // If the file could not be stored, attach it so the team still receives it.
        attachments: attachment && !storedPath ? [attachment] : []
      });
      outcome.emailed = true;
    } catch (error) {
      console.error(`[goldage] ${ref} staff email failed:`, error.message);
    }
    if (buyerEmail?.to?.length && env('SEND_BUYER_CONFIRMATIONS', 'true') !== 'false') {
      try {
        await sendEmail({ replyTo: env('MAIL_REPLY_TO') || salesInbox()[0], ...buyerEmail });
        outcome.buyerConfirmed = true;
      } catch (error) {
        console.error(`[goldage] ${ref} buyer confirmation failed:`, error.message);
      }
    }
  }

  if (!outcome.stored && !outcome.emailed) return json(502, { error: 'delivery_failed', message: FRIENDLY_FAILURE });
  return json(200, { ok: true, reference: ref, confirmationSent: outcome.buyerConfirmed });
}
