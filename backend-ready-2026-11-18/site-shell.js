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

// GoldAge site shell — shared header and footer behaviour on every page.
// The homepage (body[data-shell="home"]) runs its own header controls in script.js, so there this file
// only keeps the header-height variable and the year up to date.
(function () {
  'use strict';
  const html = document.documentElement;
  const header = document.querySelector('.header-shell');
  const isHome = document.body.dataset.shell === 'home';

  // Sticky bars and in-page anchors use the real header height (it changes between desktop and mobile).
  // Sticky bars under the header: the manufacturing section bar, and the catalogue tabs on small screens.
  const subBars = [...document.querySelectorAll('.manufacturing-section-nav, .ga-category-tabs')];
  const syncHeaderHeight = () => {
    if (header) html.style.setProperty('--ga-header-h', Math.round(header.getBoundingClientRect().height) + 'px');
    const sub = subBars.find((bar) => getComputedStyle(bar).display !== 'none' && getComputedStyle(bar).position === 'sticky');
    html.style.setProperty('--ga-subnav-h', (sub ? Math.round(sub.getBoundingClientRect().height) : 0) + 'px');
  };
  syncHeaderHeight();
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(syncHeaderHeight); if (header) ro.observe(header); subBars.forEach((bar) => ro.observe(bar)); }
  window.addEventListener('resize', syncHeaderHeight, { passive: true });

  document.querySelectorAll('#year, [data-current-year]').forEach((node) => { node.textContent = String(new Date().getFullYear()); });

  if (isHome) return;

  const store = { get(key) { try { return localStorage.getItem(key); } catch { return null; } } };

  /* ---------------------------------------------------------------- mobile menu */
  const menuButton = document.querySelector('.menu-button');
  const nav = document.querySelector('#primary-navigation');
  const closeNavigation = () => {
    if (!nav || !menuButton) return;
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = '☰';
  };
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? '×' : '☰';
  });
  nav?.addEventListener('click', (event) => { if (event.target.closest('a')) closeNavigation(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeNavigation(); });
  document.addEventListener('click', (event) => {
    if (nav?.classList.contains('open') && !nav.contains(event.target) && !menuButton.contains(event.target)) closeNavigation();
  });
  window.matchMedia('(min-width: 1251px)').addEventListener?.('change', (event) => { if (event.matches) closeNavigation(); });

  /* ---------------------------------------------------------------- buyer state + RFQ count */
  function syncBuyerControls() {
    let units = 0;
    try { units = (JSON.parse(store.get('goldage-rfq-basket') || '[]') || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0); } catch { units = 0; }
    document.querySelectorAll('[data-shell-rfq-count]').forEach((node) => { node.textContent = String(units); });
    document.querySelectorAll('[data-shell-rfq]').forEach((link) => link.setAttribute('aria-label', `RFQ basket, ${units} units`));
    const signedIn = store.get('goldage-buyer-preview') === 'approved';
    document.querySelectorAll('[data-shell-buyer]').forEach((link) => { link.textContent = signedIn ? 'Buyer portal' : 'Buyer login'; });
  }
  syncBuyerControls();
  window.addEventListener('storage', syncBuyerControls);
  window.addEventListener('pageshow', syncBuyerControls);

  /* ---------------------------------------------------------------- "/" and Ctrl+K search the catalogue */
  const searchHref = document.querySelector('[data-shell-search]')?.getAttribute('href') || 'index.html#search';
  document.addEventListener('keydown', (event) => {
    const target = event.target;
    const typing = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    const shortcut = (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey)
      || ((event.key === 'k' || event.key === 'K') && (event.ctrlKey || event.metaKey) && !event.altKey);
    if (!shortcut || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    window.location.href = searchHref;
  });
})();
