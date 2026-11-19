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

// GoldAge website ↔ backend bridge.
// Online submissions switch on automatically when /api/health reports a configured backend
// (Netlify Functions + Supabase and/or Resend). Until then — drag-and-drop deploys, local previews,
// or before the accounts exist — every form keeps its browser-only demo behaviour.
(function (root) {
  'use strict';

  const NETWORK_ERROR = "We couldn't reach GoldAge just now. Check your connection and try again, or contact us on WhatsApp (+852 9844 6313).";
  const MAX_FILE_BYTES = 4 * 1024 * 1024;
  let statusPromise = null;

  /** Resolves to { live, storage, email, translate }. Cached for the page view. */
  function status() {
    if (!statusPromise) {
      statusPromise = (async () => {
        try {
          if (location.protocol === 'file:') return { live: false, translate: false };
          const response = await fetch('/api/health', { headers: { Accept: 'application/json' }, cache: 'no-store' });
          const type = response.headers.get('content-type') || '';
          if (!response.ok || !type.includes('application/json')) return { live: false, translate: false };
          const data = await response.json();
          return {
            live: Boolean(data && data.live && (data.storage || data.email)),
            storage: Boolean(data?.storage),
            email: Boolean(data?.email),
            translate: Boolean(data?.translate)   // automatic 繁中 translation (used by i18n.js)
          };
        } catch {
          return { live: false, translate: false };
        }
      })();
    }
    return statusPromise;
  }

  /**
   * POSTs a form payload to /api/<path>.
   * Returns { mode: 'live', reference, confirmationSent } | { mode: 'demo' } | { mode: 'error', message, fields }.
   */
  async function submit(path, payload) {
    const state = await status();
    if (!state.live) return { mode: 'demo' };
    let response;
    try {
      response = await fetch(`/api/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch {
      return { mode: 'error', message: NETWORK_ERROR };
    }
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.ok) return { mode: 'live', reference: String(data.reference || ''), confirmationSent: Boolean(data.confirmationSent) };
    if (response.status === 404 || data.error === 'not_configured') return { mode: 'demo' };
    return { mode: 'error', message: data.message || NETWORK_ERROR, fields: Array.isArray(data.fields) ? data.fields : [] };
  }

  /** Reads a File into { name, type, data(base64) } for upload, rejecting files over 4 MB. */
  function readFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) { resolve(null); return; }
      if (file.size > MAX_FILE_BYTES) { reject(new Error('That file is larger than 4 MB. Please send a smaller file, or share a link in your notes.')); return; }
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, type: file.type, data: String(reader.result).split(',').pop() });
      reader.onerror = () => reject(new Error('That file could not be read. Please try another file.'));
      reader.readAsDataURL(file);
    });
  }

  /** Shows [data-backend-live] copy and hides [data-backend-demo] copy once the backend is confirmed. */
  function syncCopy(live) {
    document.documentElement.classList.toggle('backend-live', live);
    document.querySelectorAll('[data-backend-live]').forEach((element) => { element.hidden = !live; });
    document.querySelectorAll('[data-backend-demo]').forEach((element) => { element.hidden = live; });
  }

  status().then(({ live }) => {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => syncCopy(live), { once: true });
    else syncCopy(live);
  });

  root.GoldAgeBackend = Object.freeze({ status, submit, readFile, MAX_FILE_BYTES });
})(window);
