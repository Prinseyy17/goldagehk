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

// POST /api/project-request — "Request a Manufacturing Review" form, with an optional reference file (max 4 MB).
import { endpoint, validator, SKU_PATTERN, readAttachment, reference, composeEmail, deliver, COMPANY_FOOTER } from '../lib/core.mjs';

const REQUEST_TYPES = ['Custom development', 'OEM production', 'CAD review', 'Quotation review'];

export default endpoint(async (body) => {
  const v = validator(body);
  const company = v.text('company', { label: 'business name', required: true, max: 200 });
  const email = v.email('email', { label: 'business email' });
  const requestType = v.oneOf('requestType', REQUEST_TYPES, { label: 'request type', required: true });
  const referenceSku = v.text('referenceSku', { max: 20 }).toUpperCase();
  if (referenceSku && !SKU_PATTERN.test(referenceSku)) v.fail('reference SKU (for example GA-RG-1001)');
  const notes = v.text('notes', { label: 'project notes', required: true, max: 5000 });
  const attachment = readAttachment(body.attachment, v.fail);
  v.done();

  const ref = reference('PRJ');
  const staff = composeEmail({
    heading: `New project request ${ref}`,
    intro: `${company} requested ${requestType.toLowerCase()}.`,
    blocks: [
      { title: 'Request', rows: [['Company', company], ['Email', email], ['Request type', requestType], ['Reference SKU', referenceSku], ['Attachment', attachment ? `${attachment.filename} (${Math.round(attachment.bytes.length / 1024)} KB)` : '']] },
      { title: 'Project notes', rows: [['Notes', notes]] }
    ],
    footer: 'Reply to this email to answer the buyer directly. If file storage is set up, the attachment is saved with the request; otherwise it is attached to this email.'
  });

  const buyer = composeEmail({
    heading: 'We have received your project request',
    intro: `Thank you, ${company}. Your ${requestType.toLowerCase()} request ${ref} is with our manufacturing team.`,
    blocks: [
      { rows: [['Request type', requestType], ['Reference SKU', referenceSku], ['Attachment', attachment ? attachment.filename : '']] },
      { paragraph: 'What happens next: our team reviews your brief and replies with questions, CAD or a quotation. Reply to this email to send more references.' }
    ],
    footer: COMPANY_FOOTER
  });

  return deliver({
    reference: ref,
    table: 'project_requests',
    row: { reference: ref, company, email, request_type: requestType, reference_sku: referenceSku || null, notes },
    attachment,
    staffEmail: { subject: `New project request ${ref} · ${company} · ${requestType}`, replyTo: email, ...staff },
    buyerEmail: { to: [email], subject: `GoldAge project request ${ref} received`, ...buyer }
  });
}, { maxBytes: 5_800_000 });

export const config = { path: '/api/project-request' };
