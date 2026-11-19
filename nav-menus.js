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

// GoldAge header menus: one open at a time, hover-intent on desktop, click to pin, Escape / outside click to close.
// On the homepage, product sub-links filter the catalogue in place instead of reloading the page.
(() => {
  'use strict';
  const nav = document.querySelector('#primary-navigation');
  if (!nav) return;
  const menus = [...nav.querySelectorAll(':scope > details')];
  if (!menus.length) return;

  const wideLayout = window.matchMedia('(min-width: 1251px)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const hoverEnabled = () => wideLayout.matches && finePointer.matches;
  let openTimer = 0;
  let closeTimer = 0;

  const closeAll = (except = null) => menus.forEach((menu) => {
    if (menu !== except && menu.open) { menu.open = false; delete menu.dataset.hoverOpen; }
  });
  const openMenu = (menu, viaHover) => {
    closeAll(menu);
    if (viaHover) menu.dataset.hoverOpen = 'true'; else delete menu.dataset.hoverOpen;
    menu.open = true;
  };

  menus.forEach((menu) => {
    const summary = menu.querySelector(':scope > summary');

    // Keep exactly one menu open, even in browsers without exclusive <details name>.
    menu.addEventListener('toggle', () => {
      if (menu.open) closeAll(menu);
      else delete menu.dataset.hoverOpen;
    });

    menu.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || !hoverEnabled()) return;
      clearTimeout(closeTimer);
      clearTimeout(openTimer);
      if (menu.open) return;
      const anotherOpen = menus.some((other) => other !== menu && other.open);
      openTimer = setTimeout(() => openMenu(menu, true), anotherOpen ? 0 : 110);
    });

    menu.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse' || !hoverEnabled()) return;
      clearTimeout(openTimer);
      if (menu.dataset.hoverOpen !== 'true') return;
      closeTimer = setTimeout(() => { menu.open = false; }, 240);
    });

    // A click on a hover-opened menu pins it open instead of closing it.
    summary?.addEventListener('click', (event) => {
      if (!wideLayout.matches) return;
      clearTimeout(openTimer);
      if (menu.open && menu.dataset.hoverOpen === 'true') {
        event.preventDefault();
        delete menu.dataset.hoverOpen;
      }
    });

    // Tabbing out of a desktop menu closes it.
    menu.addEventListener('focusout', (event) => {
      if (!wideLayout.matches || !event.relatedTarget || menu.contains(event.relatedTarget)) return;
      menu.open = false;
    });
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (!nav.contains(event.target)) { closeAll(); return; }
    if (event.target.closest('details a')) closeAll();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = menus.find((menu) => menu.open);
    if (!open) return;
    open.open = false;
    open.querySelector(':scope > summary')?.focus();
  });

  wideLayout.addEventListener?.('change', () => closeAll());

  // Homepage extras: live design counts and in-place catalogue filtering (once the catalogue has loaded).
  (window.GoldAgeCatalogueReady || Promise.resolve()).then(() => {
  const catalogue = window.GoldAgeCatalogue;
  if (catalogue) {
    // Menu translations live in i18n.js with the rest of the site text.
    nav.querySelectorAll('[data-mega-count]').forEach((node) => {
      const count = catalogue.categoryCount?.(node.dataset.megaCount) || 0;
      node.innerHTML = count ? `${count} <span>${count === 1 ? 'design' : 'designs'}</span>` : '';
    });
    // script.js translated the page before these strings existed, so translate the menu again now.
    catalogue.applyLanguage?.(nav);
    nav.addEventListener('click', (event) => {
      const link = event.target instanceof Element ? event.target.closest('[data-catalogue-query]') : null;
      if (!link) return;
      event.preventDefault();
      catalogue.filterCatalogue(link.dataset.catalogueQuery, link.dataset.catalogueCategory || 'All');
    });
  }
  });
})();
