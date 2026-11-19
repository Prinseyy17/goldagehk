(function () {
  'use strict';

  const palette = {
    deep: [7, 63, 62],
    turquoise: [13, 139, 134],
    tiffany: [188, 233, 228],
    yellow: [230, 184, 63],
    warm: [255, 241, 191],
  };
  const frameInterval = 1000 / 15;
  let activeTarget = null;
  let canvas = null;
  let context = null;
  let particles = [];
  let animationFrame = 0;
  let lastFrame = 0;
  let resizeTimer = 0;
  let reducedMotion = false;
  let pointer = { x: window.innerWidth * 0.72, y: window.innerHeight * 0.3 };

  function rgba(color, alpha) {
    return `rgba(${color[0]},${color[1]},${color[2]},${alpha})`;
  }

  function resetParticles() {
    const count = window.innerWidth < 640 ? 18 : 34;
    particles = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 1.5 + Math.random() * 3,
      speed: 0.08 + Math.random() * 0.24,
      phase: Math.random() * Math.PI * 2,
      gold: index % 4 === 0,
    }));
  }

  function resizeCanvas() {
    if (!canvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    resetParticles();
    if (reducedMotion) drawScene(750);
  }

  function drawGlow(x, y, radius, color, alpha) {
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, rgba(color, alpha));
    gradient.addColorStop(0.45, rgba(color, alpha * 0.38));
    gradient.addColorStop(1, rgba(color, 0));
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function drawRibbon(baseY, amplitude, phase, color, alpha) {
    const points = [];
    for (let x = -80; x <= window.innerWidth + 80; x += 72) {
      const wave = Math.sin(x * 0.0047 + phase) * amplitude;
      const drift = Math.sin(x * 0.0018 + phase * 0.31) * amplitude * 0.38;
      points.push({ x, y: baseY + wave + drift });
    }
    if (points.length < 2) return;
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    for (let index = 1; index < points.length - 1; index += 1) {
      const current = points[index];
      const next = points[index + 1];
      context.quadraticCurveTo(current.x, current.y, (current.x + next.x) / 2, (current.y + next.y) / 2);
    }
    const last = points[points.length - 1];
    context.lineTo(last.x, last.y);
    context.strokeStyle = rgba(color, alpha);
    context.lineWidth = 1;
    context.stroke();
  }

  function drawScene(milliseconds) {
    if (!context || !canvas) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const time = reducedMotion ? 0.75 : milliseconds * 0.00016;
    const px = Math.max(0, Math.min(pointer.x, width));
    const py = Math.max(0, Math.min(pointer.y, height));
    const scrollShift = (window.scrollY || 0) * 0.055;
    context.clearRect(0, 0, width, height);
    drawGlow(width * 0.1 + Math.sin(time * 1.2) * 55, height * 0.2 + scrollShift % 120, Math.max(280, width * 0.28), palette.tiffany, 0.3);
    drawGlow(width * 0.88 + Math.cos(time) * 42, height * 0.72 - scrollShift % 90, Math.max(250, width * 0.23), palette.warm, 0.26);
    drawGlow(px + Math.sin(time * 2) * 24, py + Math.cos(time * 1.5) * 18, 230, palette.turquoise, 0.11);
    drawRibbon(height * 0.28, 34, time * 6.2, palette.turquoise, 0.1);
    drawRibbon(height * 0.62, 46, time * 5.1 + 2.2, palette.deep, 0.07);
    drawRibbon(height * 0.8, 27, time * 7.4 + 4.1, palette.yellow, 0.11);
    particles.forEach((particle) => {
      if (!reducedMotion) {
        particle.y -= particle.speed;
        particle.x += Math.sin(time * 12 + particle.phase) * 0.08;
        if (particle.y < -12) {
          particle.y = height + 12;
          particle.x = Math.random() * width;
        }
      }
      const shimmer = 0.55 + Math.sin(time * 18 + particle.phase) * 0.28;
      const color = particle.gold ? palette.yellow : palette.turquoise;
      context.beginPath();
      context.fillStyle = rgba(color, (38 + shimmer * 42) / 255);
      context.arc(particle.x, particle.y, particle.size * (0.85 + shimmer * 0.35) / 2, 0, Math.PI * 2);
      context.fill();
    });
  }

  function animate(milliseconds) {
    if (document.hidden || reducedMotion || !canvas) return;
    if (milliseconds - lastFrame >= frameInterval) {
      lastFrame = milliseconds;
      drawScene(milliseconds);
    }
    animationFrame = window.requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (!canvas || reducedMotion || document.hidden || animationFrame) return;
    lastFrame = 0;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }

  function onPointerMove(event) {
    pointer.x += (event.clientX - pointer.x) * 0.24;
    pointer.y += (event.clientY - pointer.y) * 0.24;
  }

  function onResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resizeCanvas, 120);
  }

  function onVisibilityChange() {
    if (document.hidden) stopAnimation();
    else startAnimation();
  }

  function destroyGoldAgeBackground() {
    stopAnimation();
    window.clearTimeout(resizeTimer);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (canvas) canvas.remove();
    if (activeTarget) activeTarget.classList.remove('is-ready');
    activeTarget = null;
    canvas = null;
    context = null;
    particles = [];
  }

  function initGoldAgeBackground(target) {
    if (!target || (activeTarget === target && canvas)) return;
    destroyGoldAgeBackground();
    activeTarget = target;
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    context = canvas.getContext('2d', { alpha: true });
    if (!context) return;
    target.appendChild(canvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    resizeCanvas();
    target.classList.add('is-ready');
    if (reducedMotion) drawScene(750);
    else startAnimation();
  }

  window.initGoldAgeBackground = initGoldAgeBackground;
  window.destroyGoldAgeBackground = destroyGoldAgeBackground;
  const autoStart = () => {
    const target = document.getElementById('p5-background');
    if (target) initGoldAgeBackground(target);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoStart, { once: true });
  else autoStart();
})();
