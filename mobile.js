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

// GoldAge — phone layout helpers (screens up to 760px wide; the styles are in mobile.css).
// - Menu: each product category gets a row that folds open to its styles (plus "View all"), menu sections and
//   categories fold open and closed smoothly, and the page behind an open menu stays still.
// - Homepage hero: the two hero photos become a slideshow (dots, swipe, and a change every few seconds).
// - Animations: sections rise into view as the page scrolls, each homepage carousel has a progress bar and
//   (once per visit) a small swipe hint, the header gains a shadow once the page scrolls, and the basket pops
//   when its count changes.
// Nothing here changes larger screens, and the animations are skipped when the phone asks for reduced motion.
(() => {
  'use strict';
  const phone = window.matchMedia('(max-width: 760px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimate = () => phone.matches && !reducedMotion.matches && typeof Element.prototype.animate === 'function';
  const html = document.documentElement;
  const nav = document.querySelector('#primary-navigation');
  const EASE = 'cubic-bezier(.2, .7, .2, 1)';

  /* ---------------------------------------------------------------- folding panels */
  // Height animations for the menu sections and product categories. Each panel runs one animation at a time;
  // tapping again part-way turns it round from wherever it has got to.
  const running = new WeakMap();
  const FOLD_MS = 300;
  function run(panel, from, to, done) {
    running.get(panel)?.cancel();
    panel.style.overflow = 'hidden';
    const animation = panel.animate(
      [{ height: `${from}px`, opacity: from ? 1 : 0 }, { height: `${to}px`, opacity: to ? 1 : 0 }],
      { duration: FOLD_MS, easing: EASE, fill: 'forwards' }
    );
    running.set(panel, animation);
    const complete = () => {
      if (running.get(panel) !== animation) return; // turned round part-way; the newer animation finishes the job
      running.delete(panel);
      done();
      animation.cancel(); // drop the held end frame now the panel is in its final state
      panel.style.overflow = '';
    };
    animation.onfinish = complete;
    // Also finish on a timer, in case the browser pauses animations (battery saver, a tab in the background).
    const timer = window.setTimeout(complete, FOLD_MS + 80);
    animation.oncancel = () => window.clearTimeout(timer);
  }
  // show() makes the panel take its full height; it then grows from its current height to that.
  function unfold(panel, show, done = () => {}) {
    const busy = running.get(panel);
    const from = busy ? panel.getBoundingClientRect().height : 0;
    busy?.cancel();
    running.delete(panel);
    show();
    run(panel, from, panel.getBoundingClientRect().height, done);
  }
  // hide() is called once the panel has shrunk to nothing.
  function fold(panel, hide) {
    run(panel, panel.getBoundingClientRect().height, 0, hide);
  }

  /* ---------------------------------------------------------------- menu */
  // English names; i18n.js translates them in 繁中 like the rest of the menu.
  const CATEGORY_NAMES = { Ring: 'Rings', Necklace: 'Necklaces', Bracelet: 'Bracelets', Bangle: 'Bangles', Earring: 'Earrings', Pendant: 'Pendants' };

  if (nav) {
    const syncOpen = () => html.classList.toggle('ga-nav-open', phone.matches && nav.classList.contains('open'));
    new MutationObserver(syncOpen).observe(nav, { attributes: true, attributeFilter: ['class'] });
    phone.addEventListener?.('change', syncOpen);
    // A link in the menu closes it; let the page scroll again before the browser jumps to the link.
    nav.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a[href]')) html.classList.remove('ga-nav-open');
    }, true);

    // Product categories: a row each that folds open to its styles.
    const toggles = [];
    nav.querySelectorAll('.jp-mega-col').forEach((col, index) => {
      const tile = col.querySelector('.jp-mega-tile');
      const links = col.querySelector('.jp-mega-links');
      const name = CATEGORY_NAMES[tile?.querySelector('[data-mega-count]')?.dataset.megaCount];
      if (!tile || !links || !name) return;
      if (!links.id) links.id = `ga-menu-category-${index + 1}`;

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'ga-m-cat';
      toggle.textContent = name;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', links.id);
      col.prepend(toggle);
      toggles.push(toggle);

      const allItem = document.createElement('li');
      allItem.className = 'ga-m-cat-all';
      const allLink = document.createElement('a');
      allLink.href = tile.getAttribute('href');
      allLink.textContent = 'View all';
      allItem.append(allLink);
      links.prepend(allItem);

      toggle.addEventListener('click', (event) => {
        event.stopPropagation(); // the homepage closes the menu on any button press inside it
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggles.forEach((other) => {
          const show = other === toggle && open;
          if ((other.getAttribute('aria-expanded') === 'true') === show) return;
          other.setAttribute('aria-expanded', String(show));
          const otherCol = other.parentElement;
          const list = otherCol.querySelector('.jp-mega-links');
          if (!canAnimate()) { otherCol.classList.toggle('is-open', show); return; }
          if (show) unfold(list, () => otherCol.classList.add('is-open'));
          else fold(list, () => otherCol.classList.remove('is-open'));
        });
      });
    });

    // Product, Manufacturing, Contact and About fold open and closed, one at a time.
    // nav-menus.js keeps one open at a time, so the browser's own exclusive <details name> (which would snap the
    // previous one shut) is not needed; toggles made here are kept from nav-menus.js so it doesn't snap them either.
    const sections = [...nav.querySelectorAll(':scope > details')];
    sections.forEach((section) => section.removeAttribute('name'));
    const wanted = new WeakMap(); // where each section is heading while it animates
    const quiet = new WeakSet();
    nav.addEventListener('toggle', (event) => {
      if (quiet.has(event.target)) { quiet.delete(event.target); event.stopPropagation(); }
    }, true);
    const isOpen = (section) => (wanted.has(section) ? wanted.get(section) : section.open);
    const panelOf = (section) => section.querySelector(':scope > .jp-mega, :scope > .jp-dropdown');
    const openSection = (section) => {
      wanted.set(section, true);
      unfold(panelOf(section), () => { if (!section.open) { quiet.add(section); section.open = true; } }, () => wanted.delete(section));
    };
    const closeSection = (section) => {
      wanted.set(section, false);
      fold(panelOf(section), () => { section.open = false; wanted.delete(section); });
    };
    nav.addEventListener('click', (event) => {
      const summary = event.target instanceof Element ? event.target.closest('#primary-navigation > details > summary') : null;
      const section = summary?.parentElement;
      if (!section || !panelOf(section) || !canAnimate()) return;
      event.preventDefault();
      if (isOpen(section)) { closeSection(section); return; }
      sections.forEach((other) => { if (other !== section && isOpen(other) && panelOf(other)) closeSection(other); });
      openSection(section);
    }, true);
  }

  /* ---------------------------------------------------------------- homepage hero: photo slideshow */
  // On phones mobile.css shows the hero photos one at a time in the same frame; this picks which one shows.
  // On larger screens both photos stay side by side and only the "is-active" class changes, which they ignore.
  const hero = document.querySelector('.jp-hero');
  const heroPanels = hero ? [...hero.querySelectorAll(':scope > .jp-reference-panel')] : [];
  if (hero && heroPanels.length > 1) {
    hero.classList.add('ga-m-slideshow');
    const dots = document.createElement('div');
    dots.className = 'ga-m-hero-dots';
    heroPanels.forEach((panel) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      const caption = panel.querySelector('.ga-m-hero-caption');
      if (caption?.id) dot.setAttribute('aria-labelledby', caption.id); // the caption names the photo, in either language
      dots.append(dot);
    });
    hero.append(dots);
    const dotButtons = [...dots.children];
    let current = 0;
    let timer = 0;
    const show = (index) => {
      current = (index + heroPanels.length) % heroPanels.length;
      heroPanels.forEach((panel, n) => panel.classList.toggle('is-active', n === current));
      dotButtons.forEach((dot, n) => dot.setAttribute('aria-current', String(n === current)));
    };
    // Moves on every 6 seconds on phones, not while the page is hidden or the phone asks for reduced motion.
    const schedule = () => {
      window.clearTimeout(timer);
      if (!canAnimate() || document.hidden) return;
      timer = window.setTimeout(() => { show(current + 1); schedule(); }, 6000);
    };
    dots.addEventListener('click', (event) => {
      const index = dotButtons.indexOf(event.target instanceof Element ? event.target.closest('button') : null);
      if (index >= 0) { show(index); schedule(); }
    });
    // Swipe left or right across the photo.
    let start = null;
    hero.addEventListener('touchstart', (event) => {
      start = event.target instanceof Element && event.target.closest('.jp-reference-center, .ga-m-hero-dots') ? null
        : { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }, { passive: true });
    hero.addEventListener('touchend', (event) => {
      if (!start || !phone.matches) return;
      const dx = event.changedTouches[0].clientX - start.x;
      const dy = event.changedTouches[0].clientY - start.y;
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { show(current + (dx < 0 ? 1 : -1)); schedule(); }
    }, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    phone.addEventListener?.('change', schedule);
    reducedMotion.addEventListener?.('change', schedule);
    show(0);
    schedule();
  }

  /* ---------------------------------------------------------------- header shadow once the page scrolls */
  let scrollFrame = 0;
  const syncScrolled = () => { scrollFrame = 0; html.classList.toggle('ga-m-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = window.requestAnimationFrame(syncScrolled); }, { passive: true });
  syncScrolled();

  /* ---------------------------------------------------------------- basket pops when its count changes (long counts get smaller type) */
  document.querySelectorAll('.quote-button :is(#quote-count, [data-shell-rfq-count])').forEach((count) => {
    let last = count.textContent;
    const button = count.closest('.quote-button');
    const syncLength = () => button?.classList.toggle('ga-m-long-count', count.textContent.trim().length > 3);
    syncLength();
    new MutationObserver(() => {
      if (count.textContent === last) return;
      last = count.textContent;
      syncLength();
      if (canAnimate()) count.closest('.quote-button')?.animate([{ scale: '1' }, { scale: '1.2' }, { scale: '1' }], { duration: 450, easing: EASE });
    }).observe(count, { childList: true, characterData: true, subtree: true });
  });

  /* ---------------------------------------------------------------- homepage carousels: progress bar */
  const tracks = [...document.querySelectorAll('.ga-category-row .ga-sku-track')];
  tracks.forEach((track) => {
    const bar = document.createElement('div');
    bar.className = 'ga-m-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.append(document.createElement('span'));
    track.after(bar);
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = track.scrollWidth - track.clientWidth;
      bar.hidden = max <= 2;
      bar.style.setProperty('--size', (track.scrollWidth ? Math.min(1, track.clientWidth / track.scrollWidth) : 1).toFixed(4));
      bar.style.setProperty('--pos', (max > 0 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0).toFixed(4));
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    track.addEventListener('scroll', schedule, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(track);
    new MutationObserver(schedule).observe(track, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    update();
  });

  /* ---------------------------------------------------------------- once the catalogue is on the page */
  (window.GoldAgeCatalogueReady || Promise.resolve()).then(() => window.setTimeout(() => {
    if (!canAnimate() || !('IntersectionObserver' in window)) return;

    // Sections below the first screen rise into view as they are scrolled to.
    const candidates = [...document.querySelectorAll('.ga-category-row, main > section, .site-footer .footer-cta, .site-footer .footer-main')];
    const targets = candidates.filter((element) => !candidates.some((other) => other !== element && element.contains(other)))
      .filter((element) => {
        const box = element.getBoundingClientRect();
        if (!box.height || box.top < window.innerHeight * 0.92) return false; // on screen already, or not shown
        // Leave alone anything holding a pinned or sticky element, which the rise would carry with it.
        return ![...element.querySelectorAll('*')].some((child) => /^(fixed|sticky)$/.test(getComputedStyle(child).position));
      });
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      reveal.unobserve(entry.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((element) => { element.classList.add('ga-m-reveal'); reveal.observe(element); });
    // Safety net, so a section can never stay invisible: after scrolling stops, show anything that has reached the
    // screen even if the observer above hasn't reported it.
    let settleTimer = 0;
    const showReached = () => targets.forEach((element) => {
      if (!element.classList.contains('is-in') && element.getBoundingClientRect().top < window.innerHeight) {
        element.classList.add('is-in');
        reveal.unobserve(element);
      }
    });
    window.addEventListener('scroll', () => { window.clearTimeout(settleTimer); settleTimer = window.setTimeout(showReached, 250); }, { passive: true });
    window.addEventListener('hashchange', () => window.setTimeout(showReached, 250));
    window.addEventListener('beforeprint', () => targets.forEach((element) => element.classList.add('is-in')));

    // Once per visit, the first carousel that can scroll nudges sideways to show it can be swiped.
    let hinted = false;
    try { hinted = sessionStorage.getItem('goldage-swipe-hint') === '1'; } catch { /* storage unavailable */ }
    const first = tracks.find((track) => !track.closest('[hidden]') && track.scrollWidth > track.clientWidth + 2);
    if (hinted || !first) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      try { sessionStorage.setItem('goldage-swipe-hint', '1'); } catch { /* storage unavailable */ }
      if (first.scrollLeft > 2) return;
      [...first.children].slice(0, 3).forEach((card) => card.animate(
        [{ translate: '0 0' }, { translate: '-42px 0' }, { translate: '0 0' }],
        { duration: 1100, delay: 700, easing: 'cubic-bezier(.45, 0, .25, 1)' }
      ));
    }, { threshold: 0.6 });
    watch.observe(first);
  }, 60));
})();
