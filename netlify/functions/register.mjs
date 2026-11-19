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

// POST /api/register — buyer registration (business profile / KYC application) from registration.html.
// Applications are stored as "pending"; approving buyers and issuing logins is Phase 2 (see SETUP-BACKEND.md).
import { endpoint, validator, reference, composeEmail, deliver, COMPANY_FOOTER } from '../lib/core.mjs';

const BUSINESS_TYPES = ['retailer', 'importer', 'exporter', 'manufacturer', 'wholesaler', 'buying-agent', 'chain-store', 'designer', 'online-shop', 'other'];
const SHOP_COUNTS = ['1-5', '6-10', '11-20', '20-plus'];
const INTERESTS = ['gold', 'diamond', 'colorstone', 'pearl', 'silver', 'other'];
const PURITIES = ['24K', '21K', '18K', '14K', '10K', '9K', 'Silver'];
const TITLES = ['Mr', 'Ms', 'Miss', 'Mrs', 'Dr'];
const APPOINTMENTS = { showroom: 'Hong Kong showroom appointment', 'trade-fair': 'Trade-fair meeting', 'virtual-review': 'Virtual collection review' };

export default endpoint(async (body) => {
  const v = validator(body);
  const company = v.text('company', { label: 'company name', required: true, max: 200 });
  const email = v.email('email', { label: 'company email' });
  const office = v.text('office', { label: 'office number', required: true, max: 60 });
  const address = v.text('address', { label: 'address', required: true, max: 300 });
  const city = v.text('city', { label: 'city', required: true, max: 120 });
  const state = v.text('state', { label: 'state / province', required: true, max: 120 });
  const postal = v.text('postal', { label: 'postal code', required: true, max: 30 });
  const country = v.text('country', { label: 'country', required: true, max: 120 });
  const website = v.text('website', { max: 300 });
  const title = v.oneOf('title', TITLES, { label: 'title', required: true });
  const firstName = v.text('firstName', { label: 'first name', required: true, max: 120 });
  const familyName = v.text('familyName', { label: 'family name', required: true, max: 120 });
  const contactEmail = v.email('contactEmail', { label: 'contact email' });
  const mobile = v.text('mobile', { label: 'mobile number', required: true, max: 60 });
  const whatsapp = v.text('whatsapp', { label: 'WhatsApp number', required: true, max: 60 });
  const businessNature = v.list('businessNature', BUSINESS_TYPES, { label: 'nature of business', required: true });
  const shopCount = v.oneOf('shopCount', SHOP_COUNTS, { label: 'number of shops', required: true });
  const interests = v.list('focus', INTERESTS, { label: 'products of interest', required: true });
  const otherInterest = v.text('focusOther', { max: 200 });
  if (interests.includes('other') && !otherInterest) v.fail('other product interest');
  const purities = v.list('purity', PURITIES, { label: 'purity', required: true });
  const appointmentKey = v.oneOf('appointmentRequest', Object.keys(APPOINTMENTS), { label: 'appointment type' });
  if (body.consent !== true) v.fail('agreement to the terms and privacy policy');
  v.done();

  const ref = reference('APP');
  const contactName = `${title} ${firstName} ${familyName}`;
  const appointment = APPOINTMENTS[appointmentKey] || '';
  const details = [
    { title: 'Company', rows: [['Company', company], ['Company email', email], ['Office number', office], ['Address', [address, city, state, postal, country].join(', ')], ['Website', website]] },
    { title: 'Person in charge', rows: [['Name', contactName], ['Email', contactEmail], ['Mobile', mobile], ['WhatsApp', whatsapp]] },
    { title: 'Business profile', rows: [['Nature of business', businessNature.join(', ')], ['Number of shops', shopCount], ['Products of interest', [...interests.filter((i) => i !== 'other'), ...(otherInterest ? [`other: ${otherInterest}`] : [])].join(', ')], ['Purities', purities.join(', ')], ['Appointment requested', appointment]] }
  ];

  const staff = composeEmail({
    heading: `New buyer application ${ref}`,
    intro: `${company} (${country}) applied for wholesale buyer access${appointment ? ` and requested a ${appointment.toLowerCase()}` : ''}.`,
    blocks: details,
    footer: 'Review the business details, then approve or decline. Buyer logins are issued in Phase 2; until then, reply to this email to welcome the buyer.'
  });

  const buyer = composeEmail({
    heading: 'Your GoldAge buyer application has been received',
    intro: `Dear ${contactName}, thank you for applying for GoldAge wholesale buyer access on behalf of ${company}. Your application reference is ${ref}.`,
    blocks: [
      { paragraph: 'What happens next: our team reviews your business details. Once your application is approved, we will email your buyer login details to this address.' },
      ...(appointment ? [{ paragraph: `You also asked for a ${appointment.toLowerCase()}. We will reply to arrange a time.` }] : [])
    ],
    footer: COMPANY_FOOTER
  });

  return deliver({
    reference: ref,
    table: 'buyer_applications',
    row: {
      reference: ref, company, email, office_phone: office, address, city, state, postal_code: postal, country, website: website || null,
      contact_title: title, first_name: firstName, family_name: familyName, contact_email: contactEmail, mobile, whatsapp,
      business_nature: businessNature, shop_count: shopCount, product_interests: interests, other_interest: otherInterest || null,
      purities, appointment_request: appointmentKey || null, consent_at: new Date().toISOString()
    },
    staffEmail: { subject: `New buyer application ${ref} · ${company} · ${country}`, replyTo: contactEmail, ...staff },
    buyerEmail: { to: [...new Set([email, contactEmail])], subject: `GoldAge buyer application ${ref} received`, ...buyer }
  });
});

export const config = { path: '/api/register' };
