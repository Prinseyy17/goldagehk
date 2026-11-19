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

// POST /api/rfq — the RFQ basket on the homepage catalogue.
import { endpoint, validator, cleanText, cleanRecord, humanize, SKU_PATTERN, reference, composeEmail, deliver, COMPANY_FOOTER } from '../lib/core.mjs';

export default endpoint(async (body) => {
  const v = validator(body);
  const company = v.text('company', { label: 'company name', required: true, max: 200 });
  const email = v.email('email', { label: 'buyer email' });
  const notes = v.text('notes', { max: 3000 });
  const language = v.oneOf('language', ['en', 'zh-Hant']) || 'en';

  const items = (Array.isArray(body.items) ? body.items.slice(0, 100) : []).map((item) => ({
    sku: cleanText(item?.sku, 20).toUpperCase(),
    name: cleanText(item?.name, 200),
    quantity: Number(item?.quantity),
    preferences: cleanRecord(item?.configuration)
  }));
  if (!items.length) v.fail('at least one design');
  if (items.some((item) => !SKU_PATTERN.test(item.sku))) v.fail('design references');
  if (items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 9999)) v.fail('quantities (whole numbers 1–9999)');
  v.done();

  const ref = reference('RFQ');
  const units = items.reduce((sum, item) => sum + item.quantity, 0);
  const preferenceText = (prefs) => Object.entries(prefs).map(([key, value]) => `${humanize(key)}: ${value}`).join('; ') || '—';

  const staff = composeEmail({
    heading: `New RFQ ${ref}`,
    intro: `${company} requested a quotation for ${items.length} design${items.length === 1 ? '' : 's'} (${units} units).`,
    blocks: [
      { title: 'Buyer', rows: [['Company', company], ['Email', email], ['Website language', language === 'zh-Hant' ? 'Traditional Chinese' : 'English']] },
      { title: 'Designs', table: { head: ['Reference', 'Design', 'Qty', 'Buyer preferences'], rows: items.map((i) => [i.sku, i.name, String(i.quantity), preferenceText(i.preferences)]) } },
      ...(notes ? [{ title: 'Order notes', rows: [['Notes', notes]] }] : [])
    ],
    footer: 'Reply to this email to answer the buyer directly. Website prices are indicative; confirm specifications and pricing in the formal quotation.'
  });

  const buyer = composeEmail({
    heading: 'We have received your RFQ',
    intro: `Thank you, ${company}. Your request ${ref} for ${items.length} design${items.length === 1 ? '' : 's'} (${units} units) is with our Hong Kong sales team.`,
    blocks: [
      { title: 'Your designs', table: { head: ['Reference', 'Design', 'Qty'], rows: items.map((i) => [i.sku, i.name, String(i.quantity)]) } },
      { paragraph: 'What happens next: our team reviews the specifications and replies with a formal quotation. Reply to this email to add details or ask a question.' }
    ],
    footer: COMPANY_FOOTER
  });

  return deliver({
    reference: ref,
    table: 'rfqs',
    row: { reference: ref, company, email, notes: notes || null, language, items, total_designs: items.length, total_units: units },
    staffEmail: { subject: `New RFQ ${ref} · ${company} · ${units} units`, replyTo: email, ...staff },
    buyerEmail: { to: [email], subject: `GoldAge RFQ ${ref} received`, ...buyer }
  });
});

export const config = { path: '/api/rfq' };
