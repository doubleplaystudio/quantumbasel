/*!
 * Logo Wall Cycle – QuantumBasel (basiert auf Osmo "Logo Wall Cycle")
 * Logos in einem Raster tauschen sich nacheinander aus (rein von unten, raus nach oben).
 *
 * Markup:
 *   [data-logo-wall-cycle-init]         Wrapper
 *     [data-logo-wall-list]             Liste
 *       [data-logo-wall-item]           Slot (ab Slot 9 versteckt, unter 992 px ab Slot 7)
 *         [data-logo-wall-target-parent] optional – Element, in das das Logo kommt
 *           [data-logo-wall-target]     das Logo (Bild/SVG). Mehr Items als sichtbare Slots = Logo-Pool
 *
 * Optionen auf dem Wrapper:
 *   data-logo-wall-shuffle="false"  Startreihenfolge wie im DOM (Default: zufällig)
 *   data-logo-wall-delay="1.5"      Pause zwischen zwei Wechseln (s)
 *   data-logo-wall-duration="0.9"   Dauer eines Wechsels (s)
 *
 * Läuft nur, solange die Wand sichtbar ist: im Viewport, Tab aktiv und – falls sie im
 * Text-Layer des Kryostaten liegt ([data-logo-particles="morph-text"]) – solange dieser eingeblendet ist.
 * Braucht GSAP (kommt über Baseline).
 */
(function () {
  const css = document.createElement('style');
  css.textContent =
    '[data-logo-wall-list] [data-logo-wall-item]:nth-child(n+9){display:none}' +
    '@media screen and (max-width:991px){[data-logo-wall-list] [data-logo-wall-item]:nth-child(n+7){display:none}}';
  document.head.appendChild(css);

  function initLogoWallCycle() {
    if (typeof gsap === 'undefined') { console.warn('[LogoWall] GSAP fehlt'); return; }

    document.querySelectorAll('[data-logo-wall-cycle-init]').forEach(root => {
      const loopDelay = parseFloat(root.getAttribute('data-logo-wall-delay')) || 1.5;
      const duration = parseFloat(root.getAttribute('data-logo-wall-duration')) || 0.9;
      const list = root.querySelector('[data-logo-wall-list]');
      if (!list) return;
      const items = Array.from(list.querySelectorAll('[data-logo-wall-item]'));
      const shuffleFront = root.getAttribute('data-logo-wall-shuffle') !== 'false';
      const originalTargets = items.map(item => item.querySelector('[data-logo-wall-target]')).filter(Boolean);

      let visibleItems = [], visibleCount = 0, pool = [], pattern = [], patternIndex = 0, tl;

      const isVisible = el => getComputedStyle(el).display !== 'none';
      const shuffleArray = arr => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
      };
      const parentOf = container =>
        container.querySelector('[data-logo-wall-target-parent]') ||
        container.querySelector('*:has(> [data-logo-wall-target])') || container;

      function setup() {
        if (tl) tl.kill();
        visibleItems = items.filter(isVisible);
        visibleCount = visibleItems.length;
        pattern = shuffleArray(Array.from({ length: visibleCount }, (_, i) => i));
        patternIndex = 0;

        items.forEach(item => item.querySelectorAll('[data-logo-wall-target]').forEach(old => old.remove()));
        pool = originalTargets.map(n => n.cloneNode(true));

        let front, rest;
        if (shuffleFront) {
          const all = shuffleArray(pool);
          front = all.slice(0, visibleCount); rest = shuffleArray(all.slice(visibleCount));
        } else {
          front = pool.slice(0, visibleCount); rest = shuffleArray(pool.slice(visibleCount));
        }
        pool = front.concat(rest);

        for (let i = 0; i < visibleCount && pool.length; i++) {
          const el = pool.shift();
          gsap.set(el, { clearProps: 'all' });
          (visibleItems[i].querySelector('[data-logo-wall-target-parent]') || visibleItems[i]).appendChild(el);
        }

        tl = gsap.timeline({ repeat: -1, repeatDelay: loopDelay, paused: !running });
        tl.call(swapNext);
      }

      function swapNext() {
        if (items.filter(isVisible).length !== visibleCount) { setup(); return; }
        if (!pool.length || !visibleCount) return;

        const parent = parentOf(visibleItems[pattern[patternIndex % visibleCount]]);
        patternIndex++;
        if (parent.querySelectorAll('[data-logo-wall-target]').length > 1) return;

        const current = parent.querySelector('[data-logo-wall-target]');
        const incoming = pool.shift();
        gsap.set(incoming, { yPercent: 50, autoAlpha: 0 });
        parent.appendChild(incoming);

        if (current) {
          gsap.to(current, {
            yPercent: -50, autoAlpha: 0, duration, ease: 'expo.inOut',
            onComplete: () => { current.remove(); pool.push(current); }
          });
        }
        gsap.to(incoming, { yPercent: 0, autoAlpha: 1, duration, delay: 0.1, ease: 'expo.inOut' });
      }

      // Play / pause: viewport + tab + (optional) Kryostat-Text-Layer
      let inView = true, running = false;
      const layer = root.closest('[data-logo-particles="morph-text"]');
      function sync() {
        const should = inView && !document.hidden && (!layer || layer.classList.contains('lp-mt-in'));
        if (should === running) return;
        running = should;
        if (tl) running ? tl.play() : tl.pause();
      }

      setup();
      sync();

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }).observe(root);
      }
      document.addEventListener('visibilitychange', sync);
      if (layer) new MutationObserver(sync).observe(layer, { attributes: true, attributeFilter: ['class'] });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initLogoWallCycle);
  else initLogoWallCycle();
})();
