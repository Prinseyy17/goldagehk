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

// POST /api/bulk-quote — the multi-size batch order matrix on the manufacturing page.
import { endpoint, validator, cleanText, SKU_PATTERN, reference, composeEmail, deliver, COMPANY_FOOTER } from '../lib/core.mjs';

const money = (amount, currency) => `${currency} ${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default endpoint(async (body) => {
  const v = validator(body);
  const company = v.text('company', { label: 'company name', required: true, max: 200 });
  const email = v.email('email', { label: 'buyer email' });
  const contactName = v.text('contactName', { max: 120 });
  const phone = v.text('phone', { max: 60 });
  const notes = v.text('notes', { max: 3000 });
  const currency = v.oneOf('currency', ['HKD', 'USD'], { label: 'currency', required: true });
  const clientReference = v.text('clientReference', { max: 40 });
  const hkdPerUsd = Number(body.hkdPerUsd);

  const lines = (Array.isArray(body.lines) ? body.lines.slice(0, 500) : []).map((line) => ({
    sku: cleanText(line?.sku, 20).toUpperCase(),
    name: cleanText(line?.name, 200),
    purity: cleanText(line?.purity, 20),
    gemstone: cleanText(line?.gemstone, 80),
    size: cleanText(line?.size, 30),
    qty: Number(line?.qty),
    unitPrice: Math.round(Number(line?.unitPrice) * 100) / 100
  }));
  if (!lines.length) v.fail('at least one quantity');
  if (lines.some((line) => !SKU_PATTERN.test(line.sku))) v.fail('design references');
  if (lines.some((line) => !Number.isInteger(line.qty) || line.qty < 1 || line.qty > 9999)) v.fail('quantities (whole numbers 1–9999)');
  if (lines.some((line) => !Number.isFinite(line.unitPrice) || line.unitPrice < 0)) v.fail('unit prices');
  v.done();

  const ref = reference('BQ');
  const totalQty = lines.reduce((sum, line) => sum + line.qty, 0);
  const total = Math.round(lines.reduce((sum, line) => sum + line.qty * line.unitPrice, 0) * 100) / 100;
  const shown = lines.slice(0, 200);
  const tableRows = shown.map((l) => [l.sku, l.name, l.purity, l.gemstone, l.size, String(l.qty), money(l.unitPrice, currency), money(l.qty * l.unitPrice, currency)]);
  const more = lines.length > shown.length ? [{ paragraph: `${lines.length - shown.length} more lines are stored with this request.` }] : [];

  const staff = composeEmail({
    heading: `New batch RFQ ${ref}`,
    intro: `${company} sent a batch order request: ${totalQty} pieces across ${lines.length} lines, indicative total ${money(total, currency)}.`,
    blocks: [
      { title: 'Buyer', rows: [['Company', company], ['Contact', contactName], ['Email', email], ['Phone / WhatsApp', phone], ['Website reference', clientReference]] },
      { title: 'Order lines', table: { head: ['SKU', 'Design', 'Metal', 'Gemstone', 'Size', 'Qty', 'Unit', 'Line total'], rows: tableRows } },
      ...more,
      { title: 'Pricing basis', rows: [['Currency', currency], ['Exchange rate', Number.isFinite(hkdPerUsd) ? `1 USD = ${hkdPerUsd} HKD (${cleanText(body.rateSource, 80)})` : '—'], ['Indicative total', money(total, currency)]] },
      ...(notes ? [{ title: 'Notes', rows: [['Notes', notes]] }] : [])
    ],
    footer: 'Prices were calculated in the buyer’s browser from the website formula and are indicative only. Reply to this email to answer the buyer directly.'
  });

  const buyer = composeEmail({
    heading: 'We have received your batch order request',
    intro: `Thank you, ${company}. Your batch request ${ref} (${totalQty} pieces, indicative total ${money(total, currency)}) is with our Hong Kong sales team.`,
    blocks: [
      { title: 'Your order lines', table: { head: ['SKU', 'Design', 'Metal', 'Size', 'Qty'], rows: shown.map((l) => [l.sku, l.name, l.purity, l.size, String(l.qty)]) } },
      ...more,
      { paragraph: 'Website prices are indicative. Our team will confirm specifications, pricing and production timing in a formal quotation. Reply to this email with any changes.' }
    ],
    footer: COMPANY_FOOTER
  });

  return deliver({
    reference: ref,
    table: 'bulk_quotes',
    row: {
      reference: ref, client_reference: clientReference || null, company, email, contact_name: contactName || null, phone: phone || null,
      notes: notes || null, currency, hkd_per_usd: Number.isFinite(hkdPerUsd) ? hkdPerUsd : null, total_qty: totalQty, indicative_total: total, lines
    },
    staffEmail: { subject: `New batch RFQ ${ref} · ${company} · ${totalQty} pcs`, replyTo: email, ...staff },
    buyerEmail: { to: [email], subject: `GoldAge batch RFQ ${ref} received`, ...buyer }
  });
});

export const config = { path: '/api/bulk-quote' };
