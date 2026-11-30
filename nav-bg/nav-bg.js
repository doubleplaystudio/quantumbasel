/*!
 * Nav BG – QuantumBasel (projektlokal, ergänzt Baseline nav-theme)
 * Wechselt die Hintergrundfarbe der Nav-Leiste je nach Section dahinter.
 *
 * Markup:
 *   [data-nav-bg="#ffffff"]  auf einer Section: solange sie hinter der Nav liegt, wird die Leiste #ffffff
 *   Sections ohne Attribut   -> Default #fbfbfb (anpassbar per data-nav-bg-default auf [data-nav])
 *   [data-nav-transparent]   bleibt wie gehabt (Baseline) und hat Vorrang
 * Erwartet die Baseline-Struktur: [data-nav] mit [data-nav-bar] darin.
 */
(function () {
  function init() {
    const nav = document.querySelector('[data-nav]');
    const bar = nav && nav.querySelector('[data-nav-bar]');
    if (!nav || !bar) return;
    const def = nav.getAttribute('data-nav-bg-default') || '#fbfbfb';

    const css = document.createElement('style');
    css.textContent =
      '[data-nav] [data-nav-bar]{background-color:var(--nav-bar-bg,' + def + ')}' +
      // Baseline-Transparenz behält Vorrang
      '[data-nav][data-nav-theme="transparent"]:not([data-nav-open]) [data-nav-bar]{background-color:transparent}';
    document.head.appendChild(css);

    let zones = [], ticking = false, current = null;
    const collect = () => { zones = Array.from(document.querySelectorAll('[data-nav-bg]')); };

    function update() {
      ticking = false;
      const r = bar.getBoundingClientRect();
      const y = r.top + r.height / 2;               // Mitte der Leiste
      let color = null;
      for (const z of zones) {
        const zr = z.getBoundingClientRect();
        if (zr.top <= y && zr.bottom > y) { color = z.getAttribute('data-nav-bg'); break; }
      }
      if (color === current) return;
      current = color;
      if (color) nav.style.setProperty('--nav-bar-bg', color);
      else nav.style.removeProperty('--nav-bar-bg');
      nav.toggleAttribute('data-nav-bg-active', !!color);
    }
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

    collect(); update();
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', () => { collect(); request(); });
    // Lenis feuert native Scroll-Events; zusätzlich absichern, falls vorhanden
    if (window.lenis && window.lenis.on) window.lenis.on('scroll', request);
    window.NavBg = { refresh: () => { collect(); current = undefined; update(); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
