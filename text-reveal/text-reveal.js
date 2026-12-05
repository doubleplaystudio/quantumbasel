/*!
 * Text Reveal – QuantumBasel
 * Dieselben Text-/Box-Animationen wie auf der Home, für alle Seiten (ohne Three.js).
 * Global im Footer laden, VOR logo-particles.js – die Home übernimmt dann diese Logik.
 *
 * Beim Reinscrollen:
 *   data-lp-inview="words"   Headline Wort für Wort
 *   data-lp-inview           ganzes Element (Box, Bild, Button, Karte)
 *   data-lp-inview-repeat    erneut beim Zurückscrollen
 *   data-lp-inview-out="0.6" auf einer Section: Inhalte blenden beim Weiterscrollen nach oben aus
 *
 * Beim Laden der Seite (z. B. Hero einer Unterseite):
 *   data-lp-onload="words"   Headline Wort für Wort
 *   data-lp-onload           ganzes Element
 *
 * Für beide: data-lp-delay="300" setzt den Start dieses Elements (ms), Reihenfolge sonst = DOM-Reihenfolge.
 *
 * Head-Snippet (verhindert Aufblitzen vor dem Script):
 *   <style>html:not(.lp-tr-on) [data-lp-onload],html:not(.lp-tr-on) [data-lp-inview]{visibility:hidden}</style>
 *   <script>setTimeout(function(){document.documentElement.classList.add('lp-tr-on')},3000)</script>
 */
(function () {
  if (window.LPTextReveal) return;
  window.LPTextReveal = true;

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ON = '[data-lp-inview],[data-lp-onload]';
  const BLOCK = '[data-lp-inview]:not([data-lp-inview="words"]),[data-lp-onload]:not([data-lp-onload="words"])';
  const EASE = 'cubic-bezier(.2,.7,.2,1)';

  const css = document.createElement('style');
  css.textContent = `
    html.lp-tr-init [data-lp-inview],html.lp-tr-init [data-lp-onload],html.lp-tr-init .lp-iword{transition:none!important}
    ${BLOCK},.lp-iword{transition:opacity 1.1s ${EASE},transform 1.1s ${EASE},filter 1.1s ${EASE};transition-delay:var(--lp-id,0ms)}
    .lp-iword{display:inline-block}
    ${BLOCK.split(',').map(s => `html.lp-iv-ready ${s}:not(.lp-iv-in)`).join(',')}{opacity:0;transform:translateY(24px);filter:blur(8px)}
    html.lp-iv-ready [data-lp-inview="words"]:not(.lp-iv-in) .lp-iword,html.lp-iv-ready [data-lp-onload="words"]:not(.lp-iv-in) .lp-iword{opacity:0;transform:translateY(.45em);filter:blur(8px)}
    .lp-iv-back:not([data-lp-inview="words"]),.lp-iv-back .lp-iword{transition-delay:var(--lp-iod,0ms)}
    [data-lp-inview].lp-iv-out:not([data-lp-inview="words"]),[data-lp-inview="words"].lp-iv-out .lp-iword{opacity:0;filter:blur(8px);pointer-events:none;
      transition-duration:.6s;transition-delay:var(--lp-iod,0ms)}
    [data-lp-inview].lp-iv-out:not([data-lp-inview="words"]){transform:translateY(-14px)}
    [data-lp-inview="words"].lp-iv-out .lp-iword{transform:translateY(-.35em)}`;
  document.head.appendChild(css);

  const isWords = el => el.getAttribute('data-lp-inview') === 'words' || el.getAttribute('data-lp-onload') === 'words';
  const inactivePanel = el => el.closest('[data-bouncy-tabs-panel]:not([data-active]), [role="tabpanel"][hidden]');
  const byDom = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;

  function splitWords(el) {
    if (el.dataset.lpIwords) return;
    el.dataset.lpIwords = '1';
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const frag = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const w = document.createElement('span'); w.className = 'lp-iword'; w.textContent = part; frag.appendChild(w);
      });
      n.parentNode.replaceChild(frag, n);
    });
  }

  // reveal a group of elements, staggered in DOM order
  function reveal(list, start) {
    let t = start || 0;
    list.sort(byDom).forEach(el => {
      if (inactivePanel(el)) {   // hidden tab panels reveal silently
        el.querySelectorAll('.lp-iword').forEach(w => w.style.setProperty('--lp-id', '0ms'));
        el.style.setProperty('--lp-id', '0ms'); el.classList.add('lp-iv-in'); return;
      }
      const own = el.getAttribute('data-lp-delay'); if (own) t = parseFloat(own);
      if (isWords(el)) { el.querySelectorAll('.lp-iword').forEach(w => { w.style.setProperty('--lp-id', t + 'ms'); t += 70; }); t += 90; }
      else { el.style.setProperty('--lp-id', t + 'ms'); t += 160; }
      el.classList.add('lp-iv-in');
    });
  }

  function init() {
    const all = [...document.querySelectorAll(ON)];
    if (!all.length || reduced || !('IntersectionObserver' in window)) { root.classList.add('lp-tr-on'); return; }

    // hidden start state without a fade-out flash
    root.classList.add('lp-tr-init');
    all.forEach(el => { if (isWords(el)) splitWords(el); });
    root.classList.add('lp-iv-ready');
    void document.body.offsetWidth;
    root.classList.remove('lp-tr-init');
    root.classList.add('lp-tr-on');

    // on load
    const onload = all.filter(el => el.hasAttribute('data-lp-onload'));
    if (onload.length) {
      const go = () => requestAnimationFrame(() => reveal(onload, 120));
      const fonts = document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 600))]) : Promise.resolve();
      fonts.then(go);
    }

    // in view
    const inview = all.filter(el => el.hasAttribute('data-lp-inview') && !el.hasAttribute('data-lp-onload'));
    const io = new IntersectionObserver(entries => {
      const entering = entries.filter(e => e.isIntersecting && !e.target.classList.contains('lp-iv-in')).map(e => e.target);
      reveal(entering, 0);
      entering.forEach(el => { if (!el.hasAttribute('data-lp-inview-repeat')) io.unobserve(el); });
      entries.forEach(e => {
        if (!e.isIntersecting && e.target.hasAttribute('data-lp-inview-repeat') && e.boundingClientRect.top > 0) e.target.classList.remove('lp-iv-in');
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    inview.forEach(el => io.observe(el));

    // scroll-out per section (data-lp-inview-out="0.6")
    const groups = [...document.querySelectorAll('[data-lp-inview-out]')].map(g => ({
      g, th: parseFloat(g.getAttribute('data-lp-inview-out')) || 0.6, out: false,
      els: g.matches('[data-lp-inview]') ? [g] : [...g.querySelectorAll('[data-lp-inview]')]
    }));
    if (!groups.length) return;
    let lastY = scrollY, raf = 0;
    const update = () => {
      raf = 0;
      const y = scrollY, dir = Math.sign(y - lastY), vh = innerHeight; lastY = y;
      for (const G of groups) {
        let b = -Infinity;
        for (const el of G.els) if (!inactivePanel(el)) b = Math.max(b, el.getBoundingClientRect().bottom);
        if (b === -Infinity) b = G.g.getBoundingClientRect().bottom;
        b /= vh;
        if (!G.out && b < G.th && dir > 0) {
          G.out = true; let t = 0;
          for (const el of G.els) {
            if (!el.classList.contains('lp-iv-in')) continue;
            if (inactivePanel(el)) { el.style.setProperty('--lp-iod', '0ms'); el.classList.add('lp-iv-out'); continue; }
            if (isWords(el)) el.querySelectorAll('.lp-iword').forEach(w => { w.style.setProperty('--lp-iod', t + 'ms'); t += 22; });
            else { el.style.setProperty('--lp-iod', t + 'ms'); t += 60; }
            el.classList.remove('lp-iv-back'); el.classList.add('lp-iv-out');
          }
        } else if (G.out && ((dir < 0 && b > 0.2) || b > G.th + 0.05)) {
          G.out = false;
          for (const el of G.els) {
            if (!el.classList.contains('lp-iv-out')) continue;
            el.classList.remove('lp-iv-out'); el.classList.add('lp-iv-back');
            clearTimeout(el._lpBackT); el._lpBackT = setTimeout(() => el.classList.remove('lp-iv-back'), 1400);
          }
        }
      }
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
