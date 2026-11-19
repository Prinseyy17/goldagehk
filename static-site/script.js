const products = [
  { sku: 'GA-TN-2418', name: 'Classic Tennis Necklace', category: 'Necklace', metal: '18K Gold', stone: 'Diamond', theme: 'Tennis', diamondWeight: '12.48 ct', image: 'images/goldage-tennis-set.png' },
  { sku: 'GA-RG-1437', name: 'Emerald Halo Ring', category: 'Ring', metal: '14K Gold', stone: 'Emerald', theme: 'Classic', diamondWeight: '0.72 ct', image: 'images/goldage-emerald-ring.png' },
  { sku: 'GA-ER-1826', name: 'Pear Drop Earrings', category: 'Earring', metal: '18K Gold', stone: 'Diamond', theme: 'Bridal', diamondWeight: '4.16 ct', image: 'images/goldage-whitegold-set.png' },
  { sku: 'GA-BG-1812', name: 'Slim Pavé Bangle', category: 'Bangle', metal: '18K Gold', stone: 'Diamond', theme: 'Everyday', diamondWeight: '2.36 ct', image: 'images/goldage-whitegold-set.png' },
  { sku: 'GA-BR-1809', name: 'Graduated Tennis Bracelet', category: 'Bracelet', metal: '18K Gold', stone: 'Diamond', theme: 'Tennis', diamondWeight: '5.82 ct', image: 'images/goldage-tennis-set.png' },
  { sku: 'GA-RG-1419', name: 'Colorstone Statement Ring', category: 'Ring', metal: '14K Gold', stone: 'Colorstone', theme: 'Statement', diamondWeight: '0.64 ct', image: 'images/goldage-emerald-ring.png' }
];

const state = { query: '', category: 'All', stone: 'All', theme: 'All', metal: 'All' };
const grid = document.querySelector('#product-grid');
const count = document.querySelector('#product-count');
const empty = document.querySelector('#empty-state');
const loginModal = document.querySelector('#login-modal');
const productModal = document.querySelector('#product-modal');
const productModalContent = document.querySelector('#product-modal-content');
const accessStatus = document.querySelector('#access-status');

function isApproved() {
  return localStorage.getItem('goldage-buyer-preview') === 'approved';
}

function updateAccessUi() {
  const approved = isApproved();
  accessStatus.textContent = approved ? '✓ Buyer access active' : '▣ Specifications protected';
  accessStatus.classList.toggle('approved', approved);
  document.querySelectorAll('[data-open-login]').forEach((button) => {
    button.textContent = approved ? 'Buyer approved' : button.dataset.originalText || button.textContent;
    if (!button.dataset.originalText) button.dataset.originalText = button.textContent;
  });
  renderProducts();
}

function optionValues(key) {
  return ['All', ...new Set(products.map((product) => product[key]))];
}

document.querySelectorAll('[data-filter]').forEach((select) => {
  const key = select.dataset.filter;
  select.innerHTML = optionValues(key).map((value) => `<option value="${value}">${value}</option>`).join('');
  select.addEventListener('change', () => { state[key] = select.value; renderProducts(); });
});

function filteredProducts() {
  const query = state.query.trim().toLowerCase();
  return products.filter((product) => {
    const matchesQuery = `${product.name} ${product.sku}`.toLowerCase().includes(query);
    return matchesQuery && ['category', 'stone', 'theme', 'metal'].every((key) => state[key] === 'All' || product[key] === state[key]);
  });
}

function renderProducts() {
  const visible = filteredProducts();
  const approved = isApproved();
  grid.innerHTML = visible.map((product, index) => `
    <button class="product-card" type="button" data-sku="${product.sku}" aria-label="View ${product.name}">
      <span class="product-image">
        <img src="${product.image}" alt="${product.name}">
        <span class="product-number">${String(index + 1).padStart(2, '0')}</span>
        <span class="view-cue">${approved ? '◉' : '▣'} View piece</span>
      </span>
      <span class="product-info">
        <span>${product.category} · ${product.metal}</span>
        <h3>${product.name}</h3>
        <dl><div><dt>SKU</dt><dd>${product.sku}</dd></div><div><dt>Diamond</dt><dd>${product.diamondWeight}</dd></div></dl>
      </span>
    </button>`).join('');
  count.textContent = `${visible.length} ${visible.length === 1 ? 'piece' : 'pieces'}`;
  empty.hidden = visible.length !== 0;
}

function openDialog(dialog) {
  dialog.showModal();
  document.body.classList.add('modal-open');
}

function closeDialog(dialog) {
  dialog.close();
  if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
}

document.querySelectorAll('[data-open-login]').forEach((button) => button.addEventListener('click', () => {
  if (isApproved()) {
    localStorage.removeItem('goldage-buyer-preview');
    updateAccessUi();
  } else openDialog(loginModal);
}));

document.querySelectorAll('.modal-close').forEach((button) => button.addEventListener('click', () => closeDialog(button.closest('dialog'))));
document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog(dialog);
}));
document.querySelectorAll('[data-close-dialog]').forEach((link) => link.addEventListener('click', () => closeDialog(link.closest('dialog'))));

document.querySelector('#login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  localStorage.setItem('goldage-buyer-preview', 'approved');
  closeDialog(loginModal);
  updateAccessUi();
});

grid.addEventListener('click', (event) => {
  const card = event.target.closest('[data-sku]');
  if (!card) return;
  const product = products.find((item) => item.sku === card.dataset.sku);
  if (!isApproved()) {
    productModalContent.innerHTML = `<div class="locked-detail"><div class="modal-icon">▣</div><h2>Protected product view</h2><p>Full specifications and additional product views are available only to verified buyers.</p><button class="primary-button" type="button" data-modal-login>Buyer login →</button><a class="modal-link" href="#kyc" data-product-close>Request business access</a></div>`;
  } else {
    productModalContent.innerHTML = `<div class="product-detail"><img src="${product.image}" alt="${product.name}"><div><span class="sku">${product.sku}</span><h2>${product.name}</h2><p>Verified buyer product view</p><dl><div><dt>Category</dt><dd>${product.category}</dd></div><div><dt>Metal</dt><dd>${product.metal}</dd></div><div><dt>Stone</dt><dd>${product.stone}</dd></div><div><dt>Theme</dt><dd>${product.theme}</dd></div><div><dt>Diamond weight</dt><dd>${product.diamondWeight}</dd></div></dl><a class="primary-button" href="#kyc" data-product-close>Request specifications →</a></div></div>`;
  }
  openDialog(productModal);
});

productModalContent.addEventListener('click', (event) => {
  if (event.target.closest('[data-modal-login]')) { closeDialog(productModal); openDialog(loginModal); }
  if (event.target.closest('[data-product-close]')) closeDialog(productModal);
});

document.querySelector('#catalogue-search').addEventListener('input', (event) => { state.query = event.target.value; renderProducts(); });
document.querySelectorAll('[data-focus-search]').forEach((button) => button.addEventListener('click', () => {
  document.querySelector('#gallery').scrollIntoView();
  setTimeout(() => document.querySelector('#catalogue-search').focus(), 450);
}));

const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('.nav-links');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? '×' : '☰';
});
nav.addEventListener('click', () => { nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.textContent = '☰'; });

document.querySelector('#kyc-form').addEventListener('submit', (event) => {
  event.preventDefault();
  localStorage.setItem('goldage-kyc-preview', 'submitted');
  event.currentTarget.innerHTML = `<div class="success-panel"><div class="success-icon">✓</div><h3>Business profile received</h3><p>Your preview submission is saved on this device.</p><button class="primary-button" type="button" data-success-login>Continue to buyer login</button></div>`;
  event.currentTarget.querySelector('[data-success-login]').addEventListener('click', () => openDialog(loginModal));
});

document.querySelector('#year').textContent = new Date().getFullYear();
updateAccessUi();
