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

/*!
 * p5-background.js — ambient canvas, isolated from the page's main thread.
 *
 * Preferred path: the canvas is handed to a Worker as an OffscreenCanvas, so
 * all drawing and the animation loop run off the main thread. Calculator
 * inputs, DOM updates and the currency API never wait on a frame.
 *
 * Fallback path (no OffscreenCanvas / Worker / blob: allowed by CSP): the same
 * scene runs on the main thread at 15 fps, one frame per animation callback,
 * and pauses whenever the tab is hidden or the user is typing/scrolling heavily.
 *
 * The worker is built from a Blob so no extra file is needed.
 */
(function () {
  'use strict';

  /* ---------- scene factory: pure drawing code, no DOM access ---------- */
  // Stringified into the worker, so it must not reference anything outside itself.
  function createScene() {
    const palette = {
      deep: [7, 63, 62], turquoise: [13, 139, 134], tiffany: [188, 233, 228],
      yellow: [230, 184, 63], warm: [255, 241, 191]
    };
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    let ctx = null, width = 0, height = 0, particles = [], reduced = false;
    const pointer = { x: 0, y: 0 };
    let scrollY = 0;

    function resetParticles() {
      const count = width < 640 ? 18 : 34;
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width, y: Math.random() * height,
        size: 1.5 + Math.random() * 3, speed: 0.08 + Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2, gold: i % 4 === 0
      }));
    }
    function glow(x, y, radius, color, alpha) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, rgba(color, alpha));
      g.addColorStop(0.45, rgba(color, alpha * 0.38));
      g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    function ribbon(baseY, amplitude, phase, color, alpha) {
      ctx.beginPath();
      let prev = null;
      for (let x = -80; x <= width + 80; x += 72) {
        const y = baseY + Math.sin(x * 0.0047 + phase) * amplitude + Math.sin(x * 0.0018 + phase * 0.31) * amplitude * 0.38;
        if (!prev) ctx.moveTo(x, y);
        else ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + x) / 2, (prev.y + y) / 2);
        prev = { x, y };
      }
      ctx.strokeStyle = rgba(color, alpha);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    return {
      init(context, w, h, ratio, isReduced) { ctx = context; reduced = isReduced; this.resize(w, h, ratio); pointer.x = w * 0.72; pointer.y = h * 0.3; },
      resize(w, h, ratio) { width = w; height = h; if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0); resetParticles(); },
      pointer(x, y) { pointer.x += (x - pointer.x) * 0.24; pointer.y += (y - pointer.y) * 0.24; },
      scroll(y) { scrollY = y; },
      draw(ms) {
        if (!ctx) return;
        const t = reduced ? 0.75 : ms * 0.00016;
        const px = Math.max(0, Math.min(pointer.x, width));
        const py = Math.max(0, Math.min(pointer.y, height));
        const shift = scrollY * 0.055;
        ctx.clearRect(0, 0, width, height);
        glow(width * 0.1 + Math.sin(t * 1.2) * 55, height * 0.2 + shift % 120, Math.max(280, width * 0.28), palette.tiffany, 0.3);
        glow(width * 0.88 + Math.cos(t) * 42, height * 0.72 - shift % 90, Math.max(250, width * 0.23), palette.warm, 0.26);
        glow(px + Math.sin(t * 2) * 24, py + Math.cos(t * 1.5) * 18, 230, palette.turquoise, 0.11);
        ribbon(height * 0.28, 34, t * 6.2, palette.turquoise, 0.1);
        ribbon(height * 0.62, 46, t * 5.1 + 2.2, palette.deep, 0.07);
        ribbon(height * 0.8, 27, t * 7.4 + 4.1, palette.yellow, 0.11);
        for (const p of particles) {
          if (!reduced) {
            p.y -= p.speed;
            p.x += Math.sin(t * 12 + p.phase) * 0.08;
            if (p.y < -12) { p.y = height + 12; p.x = Math.random() * width; }
          }
          const shimmer = 0.55 + Math.sin(t * 18 + p.phase) * 0.28;
          ctx.beginPath();
          ctx.fillStyle = rgba(p.gold ? palette.yellow : palette.turquoise, (38 + shimmer * 42) / 255);
          ctx.arc(p.x, p.y, p.size * (0.85 + shimmer * 0.35) / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
  }

  /* ---------- worker body: owns the loop when OffscreenCanvas is used ---------- */
  function workerMain() {
    const scene = createScene();           // eslint-disable-line no-undef
    const FRAME = 1000 / 15;
    let timer = 0, running = false, started = 0;
    function loop() {
      if (!running) return;
      scene.draw(Date.now() - started);
      timer = setTimeout(loop, FRAME);
    }
    self.onmessage = (event) => {
      const m = event.data;
      if (m.type === 'init') {
        const ctx = m.canvas.getContext('2d', { alpha: true });
        m.canvas.__dpr = m.ratio; self.__canvas = m.canvas;
        scene.init(ctx, m.width, m.height, m.ratio, m.reduced);
        started = Date.now();
        if (m.reduced) scene.draw(750); else { running = true; loop(); }
      } else if (m.type === 'resize') {
        self.__canvas.width = Math.round(m.width * m.ratio);
        self.__canvas.height = Math.round(m.height * m.ratio);
        scene.resize(m.width, m.height, m.ratio);
        if (!running) scene.draw(750);
      } else if (m.type === 'pointer') scene.pointer(m.x, m.y);
      else if (m.type === 'scroll') scene.scroll(m.y);
      else if (m.type === 'pause') { running = false; clearTimeout(timer); }
      else if (m.type === 'resume') { if (!running) { running = true; loop(); } }
    };
  }

  /* ---------- main-thread controller ---------- */
  let activeTarget = null, canvas = null, worker = null, workerUrl = '';
  let fallbackScene = null, rafId = 0, lastFrame = 0, resizeTimer = 0, pointerFrame = 0, reduced = false;
  let pendingPointer = null;
  const FRAME = 1000 / 15;
  const ratio = () => Math.min(window.devicePixelRatio || 1, 1.5);

  function sizeCanvas(w, h, r) {
    if (!worker) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
  }

  function fallbackLoop(ms) {
    rafId = 0;
    if (document.hidden || reduced || !fallbackScene) return;
    if (ms - lastFrame >= FRAME) { lastFrame = ms; fallbackScene.draw(ms); }
    rafId = requestAnimationFrame(fallbackLoop);
  }
  function startFallback() { if (!rafId && !reduced && !document.hidden && fallbackScene) rafId = requestAnimationFrame(fallbackLoop); }
  function stopFallback() { if (rafId) cancelAnimationFrame(rafId); rafId = 0; }

  function post(message) { if (worker) worker.postMessage(message); }

  function onPointerMove(e) {
    pendingPointer = { x: e.clientX, y: e.clientY };
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {      // coalesce to one message per frame
      pointerFrame = 0;
      if (!pendingPointer) return;
      if (worker) post({ type: 'pointer', x: pendingPointer.x, y: pendingPointer.y });
      else if (fallbackScene) fallbackScene.pointer(pendingPointer.x, pendingPointer.y);
    });
  }
  let scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      if (worker) post({ type: 'scroll', y: window.scrollY || 0 });
      else if (fallbackScene) fallbackScene.scroll(window.scrollY || 0);
    });
  }
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const w = window.innerWidth, h = window.innerHeight, r = ratio();
      sizeCanvas(w, h, r);
      if (worker) post({ type: 'resize', width: w, height: h, ratio: r });
      else if (fallbackScene) { fallbackScene.resize(w, h, r); if (reduced) fallbackScene.draw(750); }
    }, 150);
  }
  function onVisibility() {
    if (document.hidden) { post({ type: 'pause' }); stopFallback(); }
    else if (!reduced) { post({ type: 'resume' }); startFallback(); }
  }

  function destroyGoldAgeBackground() {
    stopFallback();
    clearTimeout(resizeTimer);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    if (worker) { worker.terminate(); worker = null; }
    if (workerUrl) { URL.revokeObjectURL(workerUrl); workerUrl = ''; }
    if (canvas) canvas.remove();
    if (activeTarget) activeTarget.classList.remove('is-ready');
    activeTarget = canvas = fallbackScene = null;
  }

  function tryWorker(w, h, r) {
    if (!('OffscreenCanvas' in window) || !canvas.transferControlToOffscreen || typeof Worker !== 'function') return false;
    try {
      const source = `${createScene.toString()}\n(${workerMain.toString()})();`;
      workerUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
      worker = new Worker(workerUrl);
      worker.addEventListener('error', () => {           // CSP or runtime failure → fall back cleanly
        if (!worker) return;
        worker.terminate(); worker = null;
        const fresh = document.createElement('canvas');
        fresh.setAttribute('aria-hidden', 'true');
        canvas.replaceWith(fresh); canvas = fresh;
        startMainThread(window.innerWidth, window.innerHeight, ratio());
      });
      const offscreen = canvas.transferControlToOffscreen();
      worker.postMessage({ type: 'init', canvas: offscreen, width: w, height: h, ratio: r, reduced }, [offscreen]);
      return true;
    } catch (error) {
      if (worker) { worker.terminate(); worker = null; }
      return false;
    }
  }

  function startMainThread(w, h, r) {
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
    fallbackScene = createScene();
    fallbackScene.init(ctx, w, h, r, reduced);
    if (reduced) fallbackScene.draw(750); else startFallback();
  }

  function initGoldAgeBackground(target) {
    if (!target || (activeTarget === target && canvas)) return;
    destroyGoldAgeBackground();
    activeTarget = target;
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const w = window.innerWidth, h = window.innerHeight, r = ratio();
    sizeCanvas(w, h, r);
    target.appendChild(canvas);
    if (!tryWorker(w, h, r)) startMainThread(w, h, r);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    target.classList.add('is-ready');
  }

  window.initGoldAgeBackground = initGoldAgeBackground;
  window.destroyGoldAgeBackground = destroyGoldAgeBackground;
  const autoStart = () => {
    const target = document.getElementById('p5-background');
    if (!target) return;
    // start after first paint so the background never competes with initial render
    (window.requestIdleCallback || ((fn) => setTimeout(fn, 200)))(() => initGoldAgeBackground(target), { timeout: 800 });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoStart, { once: true });
  else autoStart();
})();
