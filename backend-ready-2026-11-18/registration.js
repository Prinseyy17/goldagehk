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

const form = document.querySelector('#kyc-form');
const checkEmailButton = document.querySelector('[data-check-email]');
const otherInterestToggle = document.querySelector('[data-other-interest-toggle]');
const otherInterestInput = document.querySelector('#other-interest');

const requiredChoiceGroups = [
  { name: 'businessNature', message: 'Select at least one nature of business.' },
  { name: 'focus', message: 'Select at least one product interest.' },
  { name: 'purity', message: 'Select at least one purity or Silver.' }
];

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
}

checkEmailButton.addEventListener('click', () => {
  const email = document.querySelector('#company-email');
  const status = document.querySelector('#email-status');
  if (!email.value.trim() || !email.checkValidity()) {
    status.textContent = 'Enter a valid company email first.';
    email.focus();
    return;
  }
  status.textContent = 'Email format is valid. Account availability is confirmed during business review.';
});

otherInterestToggle.addEventListener('change', () => {
  otherInterestInput.hidden = !otherInterestToggle.checked;
  otherInterestInput.required = otherInterestToggle.checked;
  if (!otherInterestToggle.checked) otherInterestInput.value = '';
});

form.addEventListener('reset', () => {
  requestAnimationFrame(() => {
    otherInterestInput.hidden = true;
    otherInterestInput.required = false;
    document.querySelector('#email-status').textContent = '';
  });
});

form.addEventListener('change', (event) => {
  const group = requiredChoiceGroups.find((item) => item.name === event.target.name);
  if (group) form.querySelectorAll(`[name="${group.name}"]`).forEach((input) => input.setCustomValidity(''));
});

function collectApplication() {
  const data = new FormData(form);
  const text = (key) => String(data.get(key) || '').trim();
  return {
    company: text('company'), email: text('email'), office: text('office'), address: text('address'), city: text('city'),
    state: text('state'), postal: text('postal'), country: text('country'), website: text('website'),
    title: text('title'), firstName: text('firstName'), familyName: text('familyName'), contactEmail: text('contactEmail'),
    mobile: text('mobile'), whatsapp: text('whatsapp'), shopCount: text('shopCount'), focusOther: text('focusOther'),
    businessNature: data.getAll('businessNature'), focus: data.getAll('focus'), purity: data.getAll('purity'),
    consent: Boolean(form.elements.consent?.checked),
    appointmentRequest: new URLSearchParams(window.location.search).get('request') || '',
    contact_fax: text('contact_fax')
  };
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  for (const group of requiredChoiceGroups) {
    const inputs = [...form.querySelectorAll(`[name="${group.name}"]`)];
    if (!inputs.some((input) => input.checked)) {
      inputs[0].setCustomValidity(group.message);
      inputs[0].reportValidity();
      return;
    }
    inputs.forEach((input) => input.setCustomValidity(''));
  }

  const companyEmail = form.elements.email.value.trim();
  const statusOutput = document.querySelector('#registration-status');
  const submitButton = form.querySelector('[type="submit"]');

  // Send to the backend when it is switched on (backend.js); otherwise keep the browser-only demo.
  let result = { mode: 'demo' };
  if (window.GoldAgeBackend) {
    submitButton.disabled = true;
    if (statusOutput) statusOutput.textContent = '';
    submitButton.textContent = 'Sending…';
    result = await window.GoldAgeBackend.submit('register', collectApplication());
    submitButton.disabled = false;
    submitButton.textContent = 'Submit application';
  }
  if (result.mode === 'error') {
    if (statusOutput) statusOutput.textContent = result.message;
    statusOutput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  try {
    localStorage.setItem('goldage-kyc-preview', 'submitted');
    localStorage.setItem('goldage-buyer-email', companyEmail);
  } catch { /* storage unavailable */ }

  if (result.mode === 'live') {
    form.innerHTML = `
    <div class="success-panel">
      <div class="success-icon">✓</div>
      <h3>Application received</h3>
      <p>Your reference is <b>${escapeHtml(result.reference)}</b>. ${result.confirmationSent ? `A confirmation email is on its way to <b>${escapeHtml(companyEmail)}</b>.` : 'Our team will contact you by email.'}</p>
      <div class="success-next-steps">
        <strong>What happens next</strong>
        <ol><li>GoldAge reviews your business information.</li><li>After approval, your buyer login details are emailed to <b>${escapeHtml(companyEmail)}</b>.</li></ol>
      </div>
      <div class="success-actions"><a class="primary-button" href="index.html#gallery">Browse the catalogue</a><a class="secondary-button" href="https://wa.me/85298446313" target="_blank" rel="noopener noreferrer">WhatsApp GoldAge ↗</a></div>
    </div>`;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  form.innerHTML = `
    <div class="success-panel">
      <div class="success-icon">✓</div>
      <h3>Business profile received</h3>
      <p>Your application is marked as under review in this prototype.</p>
      <div class="success-next-steps">
        <strong>Production email sequence</strong>
        <ol><li>An application acknowledgement is sent to <b>${escapeHtml(companyEmail)}</b>.</li><li>GoldAge reviews the business information.</li><li>After approval, the buyer password is delivered to the same email.</li></ol>
        <small>No real email is sent by this prototype. A secure backend and email service are required for launch.</small>
      </div>
      <div class="success-actions"><a class="primary-button" href="index.html">Return to GoldAge</a><a class="secondary-button" href="https://wa.me/85298446313?text=GoldAgeHK%20prototype%20feedback%3A%20" target="_blank" rel="noopener">Send prototype feedback</a></div>
    </div>`;
});

document.querySelector('#year').textContent = new Date().getFullYear();
