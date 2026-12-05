/*!
 * Logo Particles – Double Play
 * WebGL-Partikel-Hero: Logo-Form aus Partikeln, Intro, zähe Maus-/Drag-Interaktion,
 * Scroll-Tilt und Auflösung in ein Partikelfeld.
 *
 * Benötigt:  window.LOGO_PARTICLES_DATA  (aus <projekt>.data.js, vorher laden)
 * Markup:    [data-logo-particles="hero"]    Hero-Section (100vh), Drag-Fläche + Optionen
 *            [data-logo-particles="chrome"]  optional – fixed Overlay, blendet beim Scrollen aus
 *            [data-logo-particles="split"]   optional – Text, wird buchstabenweise eingeblendet
 *            [data-logo-particles="replay"]  optional – Button: Intro neu abspielen
 *            [data-logo-particles="hint"]    optional – Hinweis, blendet nach Intro ein
 *            [data-logo-particles="intro-hide"] optional – z. B. Nav: versteckt, bis sich das Logo gebildet hat
 *                                             (kommt sofort zurück bei Scroll / Touch / Taste)
 *            [data-logo-particles="reveal"]  optional – Element blendet nach dem Intro weich von unten ein (z. B. Subline, Button)
 *            [data-logo-particles="reveal-words"] optional – Text blendet Wort für Wort ein (z. B. Headline)
 *                                             Reihenfolge = DOM-Reihenfolge, gestaffelt; data-lp-delay="ms" überschreibt
 *            [data-logo-particles="morph-text"] optional – Text-Layer zum Kryostaten (z. B. position:fixed rechts):
 *                                             blendet ein, sobald der Kryostat steht, und aus, sobald die Explosion
 *                                             beginnt (raus nach oben; rückwärts beim Hochscrollen). Darin: data-lp-mt="words" =
 *                                             Wort für Wort, data-lp-mt = ganzes Element; ohne markierte Kinder
 *                                             blendet der ganze Layer. data-lp-mt-at="0.85" = ab welchem Morph-Anteil
 *            [data-lp-inview="words"] / [data-lp-inview]  beliebige Elemente außerhalb des Heros: gleicher Stil,
 *                                             startet beim Reinscrollen (data-lp-inview-repeat = erneut beim Zurückscrollen)
 *            [data-lp-inview-out="0.6"]      auf einer Section: alle data-lp-inview-Elemente darin blenden nach oben aus,
 *                                             sobald das unterste davon 60 % der Bildschirmhöhe nach oben passiert
 * Optionen (Attribute auf der Hero-Section, alle optional):
 *   data-lp-viscosity="1"  data-lp-size="1"  data-lp-glow="1"  data-lp-flow="1"
 *   data-lp-shimmer="1"    data-lp-shimmer-speed="1"  data-lp-pulse="1"
 *   data-lp-dissolve-start="0.9"  data-lp-dissolve-length="1"  (in Bildschirmhöhen)
 *   data-lp-reveal-at="0.8"  (Anteil des Intros, ab dem intro-hide-Elemente einblenden)
 *   Kein Drag auf Links/Buttons/Formularfeldern; weitere Bereiche mit data-lp-no-drag ausnehmen
 *   data-lp-cursor="false"   Partikel-Cursor abschalten (nur Desktop mit Maus aktiv)
 *   data-lp-cursor-label=""    optional – Text neben der Wolke (Default: kein Text)
 *   data-lp-cursor-trail="1"   wie stark die Wolke dem Zeiger nachzieht (höher = träger)
 *   data-lp-cursor-size="1"     Größe der Cursor-Wolke
 *   data-lp-cursor-count="320"  Anzahl Partikel der Cursor-Wolke
 *   data-lp-cursor-fade="true"  Cursor beim Scrollen wie früher ausblenden (Default: bleibt über dem ganzen Hero)
 *   [data-lp-cursor-area]       auf beliebigen Sections/Elementen: Partikel-Cursor auch dort zeigen
 *   data-lp-blend="1"           wie stark Loop-Partikel unter dem Cursor verschwimmen (0 = nur ausweichen)
 *   data-lp-tilt-length="1"     Scroll-Strecke (vh), über die das Logo kippt und schrumpft
 *   data-lp-text-out-at="0.03"  ab dieser Scroll-Distanz (vh) blenden reveal-Texte aus; "off" = nie
 *   data-lp-dissolve-trigger="0.3"  Auflösung startet ab dieser Scroll-Distanz (vh) und läuft zeitbasiert ab
 *                                  (statt scroll-gekoppelt); ersetzt dissolve-start/-length
 *   data-lp-dissolve-duration="1.4" Dauer dieser Auflösung in Sekunden
 *   Morph (optional, z. B. Kryostat): window.LOGO_PARTICLES_MORPH aus <form>.data.js vor dem Modul laden.
 *     Trigger-Modus: data-lp-morph-duration="1.2" (s), data-lp-morph-hold="0.8" (s) – danach Explosion
 *     Scroll-Modus:  data-lp-morph-start / data-lp-morph-length (vh)
 *     data-lp-morph-scale="0.78" (Größe der Zielform; Mobile: -mobile, Default 1.1), data-lp-morph="false" (aus)
 *     data-lp-cycle-mobile="5"  Mobile: statt Scroll-Ablauf wechseln Logo und Kryostat alle 5 s (Hero-Text ↔ morph-text);
 *       zwei Werte = eigene Dauer je Zustand, z. B. "5 7" (Logo 5 s, Kryostat 7 s);
 *       [data-logo-particles="cycle-indicator"] (leerer Div) zeigt pro Zustand einen Balken, der sich füllt; Tippen springt
 *       zum Zustand. Farben: --lp-ci-fill / --lp-ci-track, Größe über .lp-ci-seg. data-lp-label-1/-2 = Screenreader-Texte;
 *       beim Scrollen lösen sich die Partikel direkt auf (Strecke: data-lp-cycle-dissolve-length-mobile, Default 0.6 vh).
 *       data-lp-cycle="5" macht dasselbe auf Desktop.
 *     data-lp-morph-y="0" vertikale Position der Zielform, Anteil der Viewport-Höhe (positiv = nach unten);
 *       Mobile: data-lp-morph-y-mobile (Default 0.15 → Platz für Text oben)
 *     data-lp-morph-x="-0.25" horizontale Position der Zielform, Anteil der Viewport-Breite
 *       (-0.25 = Mitte bei 25 % von links, 0 = zentriert); Mobile: data-lp-morph-x-mobile (Default 0)
 *   data-lp-size-mobile         Partikelgröße auf Mobile (Default: 70 % von data-lp-size)
 *   data-lp-offset-y="0"  (Logo verschieben, Anteil der Bildschirmhöhe, + = nach oben)
 *   data-lp-scale="1"     (Logo-Größe)
 *   Beide auch mit eigenem Mobile-Wert: data-lp-offset-y-mobile, data-lp-scale-mobile (< 768 px)
 *   data-lp-mouse="1" data-lp-count="20000" data-lp-count-mobile="9000"
 *   data-lp-tints="#b6f5a0,#6fe3d6,#6f95dc"  (Farben des Hintergrund-Sternenfelds)
 * Tuning:    ?lp-tune an die URL hängen -> Regler-Panel inkl. "Attribute kopieren"
 * API:       window.LogoParticles.replay() / .destroy()
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

function init() {
  const hero = document.querySelector('[data-logo-particles="hero"]');
  const src = window.LOGO_PARTICLES_DATA;
  if (!hero || !src) { console.warn('[logo-particles] hero element or LOGO_PARTICLES_DATA missing'); return; }

  const opt = (name, def) => { const v = hero.getAttribute('data-lp-' + name); return v === null || v === '' ? def : parseFloat(v); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = matchMedia('(max-width: 767px)').matches || (navigator.maxTouchPoints > 1 && innerWidth < 1000);
  const optR = (name, def) => { const m = isMobile ? hero.getAttribute('data-lp-' + name + '-mobile') : null;
    return m !== null && m !== '' ? parseFloat(m) : opt(name, def); };
  const COUNT = Math.round(isMobile ? opt('count-mobile', 9000) : opt('count', 20000));
  const STARS = isMobile ? 900 : 2200;
  const hexToRgb = h => { const n = parseInt(h.trim().replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const tintAttr = hero.getAttribute('data-lp-tints');
  const tints = (tintAttr ? tintAttr.split(',').map(hexToRgb) : [[.71, .96, .63], [.44, .89, .84], [.44, .58, .86]]).concat([[1, 1, 1], [1, 1, 1]]);

  /* ---------- styles the module needs (layout/typo stays in Webflow) ---------- */
  const css = document.createElement('style');
  css.textContent = `
    .lp-canvas{position:fixed;inset:0;z-index:0;pointer-events:none}
    .lp-cursor-canvas{position:fixed;inset:0;z-index:9997;pointer-events:none}
    .lp-canvas canvas{display:block;width:100%;height:100%}
    [data-logo-particles="hero"]{touch-action:pan-y;-webkit-user-select:none;user-select:none}
    .lp-cursor-label{position:fixed;left:0;top:0;z-index:9998;pointer-events:none;opacity:0;will-change:transform;
      font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#fff;white-space:nowrap;mix-blend-mode:difference}
    [data-logo-particles="chrome"]{pointer-events:none}
    [data-logo-particles="replay"]{pointer-events:auto}
    .lp-letter{display:inline-block;opacity:0;transform:translateY(.35em);filter:blur(6px);
      transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1),filter .9s}
    .lp-in .lp-letter{opacity:1;transform:none;filter:none}
    [data-logo-particles="hint"]{opacity:0}
    [data-logo-particles="intro-hide"]{transition:opacity .9s cubic-bezier(.2,.7,.2,1),visibility .9s}
    html:not(.lp-intro-done) [data-logo-particles="intro-hide"]{opacity:0;visibility:hidden;pointer-events:none}
    [data-logo-particles="reveal"],.lp-word{transition:opacity 1.1s cubic-bezier(.2,.7,.2,1),transform 1.1s cubic-bezier(.2,.7,.2,1),filter 1.1s cubic-bezier(.2,.7,.2,1)}
    .lp-word{display:inline-block}
    html.lp-intro-done [data-logo-particles="reveal"],html.lp-intro-done .lp-word{transition-delay:var(--lp-d,0ms)}
    html:not(.lp-intro-done) [data-logo-particles="reveal"]{opacity:0;transform:translateY(24px);filter:blur(8px);pointer-events:none}
    html:not(.lp-intro-done) .lp-word{opacity:0;transform:translateY(.45em);filter:blur(8px)}
    html.lp-text-return [data-logo-particles="reveal"],html.lp-text-return .lp-word{transition-delay:var(--lp-od,0ms)}
    html.lp-text-out [data-logo-particles="reveal"],html.lp-text-out .lp-word{opacity:0;filter:blur(8px);pointer-events:none;
      transition-duration:.6s;transition-delay:var(--lp-od,0ms)}
    html.lp-text-out .lp-word{transform:translateY(-.35em)}
    html.lp-text-out [data-logo-particles="reveal"]{transform:translateY(-14px)}
    [data-logo-particles="cycle-indicator"]{display:flex;gap:6px}
    [data-logo-particles="cycle-indicator"].lp-ci-off{opacity:0;pointer-events:none}
    html:not(.lp-intro-done) [data-logo-particles="cycle-indicator"]{opacity:0;translate:0 6px}
    [data-logo-particles="cycle-indicator"]{transition:opacity .9s ease .35s,translate .9s cubic-bezier(.2,.7,.2,1) .35s}
    [data-logo-particles="cycle-indicator"].lp-ci-off{transition-delay:0s}
    .lp-ci-seg{position:relative;width:28px;height:14px;padding:6px 0;box-sizing:border-box;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
    .lp-ci-seg::before,.lp-ci-seg::after{content:"";position:absolute;left:0;right:0;top:6px;height:2px;border-radius:2px;background:var(--lp-ci-track,rgba(255,255,255,.25))}
    .lp-ci-seg::after{background:var(--lp-ci-fill,#fff);transform-origin:left;transform:scaleX(var(--p,0))}
    [data-logo-particles="morph-text"]{pointer-events:none}
    html.lp-mt-init [data-logo-particles="morph-text"],html.lp-mt-init .lp-mt-el,html.lp-mt-init .lp-mword{transition:none!important}
    [data-logo-particles="morph-text"].lp-mt-in{pointer-events:auto}
    .lp-mt-el,.lp-mword{transition:opacity 1.1s cubic-bezier(.2,.7,.2,1),transform 1.1s cubic-bezier(.2,.7,.2,1),filter 1.1s cubic-bezier(.2,.7,.2,1);transition-delay:var(--lp-md,0ms)}
    .lp-mword{display:inline-block}
    [data-logo-particles="morph-text"]:not(.lp-mt-in) .lp-mt-el,[data-logo-particles="morph-text"]:not(.lp-mt-in) .lp-mword{opacity:0;filter:blur(8px);
      transition-duration:.6s;transition-delay:var(--lp-mod,0ms)}
    [data-logo-particles="morph-text"]:not(.lp-mt-in) .lp-mword{transform:translateY(.45em)}
    [data-logo-particles="morph-text"]:not(.lp-mt-in) .lp-mt-el,[data-logo-particles="morph-text"].lp-mt-el:not(.lp-mt-in){transform:translateY(24px)}
    [data-logo-particles="morph-text"].lp-mt-el:not(.lp-mt-in){opacity:0;filter:blur(8px);transition-duration:.6s}
    [data-logo-particles="morph-text"].lp-mt-up:not(.lp-mt-in) .lp-mword{transform:translateY(-.45em)}
    [data-logo-particles="morph-text"].lp-mt-up:not(.lp-mt-in) .lp-mt-el,[data-logo-particles="morph-text"].lp-mt-el.lp-mt-up:not(.lp-mt-in){transform:translateY(-24px)}
    [data-lp-inview]:not([data-lp-inview="words"]),.lp-iword{transition:opacity 1.1s cubic-bezier(.2,.7,.2,1),transform 1.1s cubic-bezier(.2,.7,.2,1),filter 1.1s cubic-bezier(.2,.7,.2,1);transition-delay:var(--lp-id,0ms)}
    .lp-iword{display:inline-block}
    html.lp-iv-ready [data-lp-inview]:not([data-lp-inview="words"]):not(.lp-iv-in){opacity:0;transform:translateY(24px);filter:blur(8px)}
    html.lp-iv-ready [data-lp-inview="words"]:not(.lp-iv-in) .lp-iword{opacity:0;transform:translateY(.45em);filter:blur(8px)}
    .lp-iv-back:not([data-lp-inview="words"]),.lp-iv-back .lp-iword{transition-delay:var(--lp-iod,0ms)}
    [data-lp-inview].lp-iv-out:not([data-lp-inview="words"]),[data-lp-inview="words"].lp-iv-out .lp-iword{opacity:0;filter:blur(8px);pointer-events:none;
      transition-duration:.6s;transition-delay:var(--lp-iod,0ms)}
    [data-lp-inview].lp-iv-out:not([data-lp-inview="words"]){transform:translateY(-14px)}
    [data-lp-inview="words"].lp-iv-out .lp-iword{transform:translateY(-.35em)}
    .lp-tune{position:fixed;left:16px;bottom:16px;z-index:9999;width:260px;padding:14px;border-radius:12px;
      background:rgba(8,11,18,.9);border:1px solid rgba(255,255,255,.12);color:#eef4f6;font:12px/1.3 system-ui,sans-serif;backdrop-filter:blur(12px)}
    .lp-tune label{display:grid;grid-template-columns:1fr auto;gap:3px 8px;margin-bottom:9px;opacity:.85}
    .lp-tune input{grid-column:1/-1;width:100%}
    .lp-tune button{width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;cursor:pointer}`;
  document.head.appendChild(css);

  const wrap = document.createElement('div');
  wrap.className = 'lp-canvas';
  wrap.setAttribute('aria-hidden', 'true');
  document.body.prepend(wrap);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.documentElement.classList.add('lp-no-webgl');   // -> in Webflow ein statisches Fallback zeigen
    document.documentElement.classList.add('lp-intro-done');
    wrap.remove(); return;
  }
  const DPR = Math.min(devicePixelRatio, isMobile ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 4.2);

  /* ---------- logo particles ---------- */
  const SN = src.length / 6;
  const aTarget = new Float32Array(COUNT * 3), aStart = new Float32Array(COUNT * 3), aScatter = new Float32Array(COUNT * 3);
  const aColor = new Float32Array(COUNT * 3), aT = new Float32Array(COUNT), aRand = new Float32Array(COUNT * 4);
  const rnd = (() => { let s = 1337; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const sphere = (r0, r1) => {
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = r0 + (r1 - r0) * Math.cbrt(rnd()), s = Math.sqrt(1 - u * u);
    return [r * s * Math.cos(th), r * s * Math.sin(th), r * u];
  };
  for (let i = 0; i < COUNT; i++) {
    const k = Math.floor(rnd() * SN) * 6;
    const t = src[k + 5] / 999;
    const x = (src[k] - 220 + (rnd() - .5) * 1.2) / 220;
    const y = -(src[k + 1] - 222 + (rnd() - .5) * 1.2) / 220;
    const z = 0.16 * Math.cos(t * Math.PI * 2) + (rnd() - .5) * 0.03;   // strands cross at different depth
    aTarget.set([x, y + 0.03, z], i * 3);
    aStart.set(sphere(2.2, 5.5), i * 3);
    aScatter.set(sphere(2.5, 9), i * 3);
    aColor.set([src[k + 2] / 255, src[k + 3] / 255, src[k + 4] / 255], i * 3);
    aT[i] = t;
    aRand.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(aTarget, 3));
  geo.setAttribute('aStart', new THREE.BufferAttribute(aStart, 3));
  geo.setAttribute('aScatter', new THREE.BufferAttribute(aScatter, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(aColor, 3));
  geo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  geo.setAttribute('aRand', new THREE.BufferAttribute(aRand, 4));

  // Optional morph target (e.g. Kryostat): window.LOGO_PARTICLES_MORPH = [x,y, ...] normalised to height -1000..1000.
  // Particles keep their colour; mapping along the loop path (t) to the height of the target turns the
  // logo gradient into bands from top to bottom.
  const morphSrc = window.LOGO_PARTICLES_MORPH;
  const HAS_MORPH = Array.isArray(morphSrc) && morphSrc.length > 20 && hero.getAttribute('data-lp-morph') !== 'false';
  const aMorph = new Float32Array(COUNT * 3);
  if (HAS_MORPH) {
    const MS = optR('morph-scale', isMobile ? 1.1 : 0.78);
    const mp = [];
    for (let j = 0; j < morphSrc.length; j += 2) mp.push([morphSrc[j] / 1000 * MS, morphSrc[j + 1] / 1000 * MS]);
    mp.sort((a, b) => b[1] - a[1]);                       // top -> bottom
    for (let i = 0; i < COUNT; i++) {
      const q = Math.min(0.9999, Math.max(0, aT[i] * 0.94 + rnd() * 0.06));
      const m = mp[Math.floor(q * mp.length)];
      aMorph.set([m[0] + (rnd() - .5) * 0.006, m[1] + (rnd() - .5) * 0.006, (rnd() - .5) * 0.04], i * 3);
    }
  } else {
    aMorph.set(aTarget);
  }
  geo.setAttribute('aMorph', new THREE.BufferAttribute(aMorph, 3));

  const settings = {
    // mobile: finer particles by default (70 % of the desktop size), own value via data-lp-size-mobile
    size: isMobile ? opt('size-mobile', opt('size', 1) * 0.7) : opt('size', 1), glow: opt('glow', 1), flow: reduced ? 0 : opt('flow', 1),
    shimmer: reduced ? 0 : opt('shimmer', 1), shimmerSpeed: opt('shimmer-speed', 1), pulse: opt('pulse', 1),
    mouse: opt('mouse', 1), viscosity: opt('viscosity', 1),
    cursorScrollFade: hero.getAttribute('data-lp-cursor-fade') === 'true', offsetY: optR('offset-y', 0), scale: optR('scale', 1), blend: opt('blend', 1),
    tiltLength: Math.max(0.05, opt('tilt-length', 1)), textOutAt: opt('text-out-at', 0.03),
    // "5" = 5 s per state, "5 7" / "5,7" = 5 s logo, 7 s target shape
    cycle: (() => { const v = hero.getAttribute(isMobile ? 'data-lp-cycle-mobile' : 'data-lp-cycle');
      const n = (v || '').split(/[\s,;]+/).map(parseFloat).filter(x => x > 0);
      return n.length ? [n[0], n[1] || n[0]] : null; })(), cycleDissolveLength: Math.max(0.1, optR('cycle-dissolve-length', 0.6)),
    dissolveTrigger: opt('dissolve-trigger', NaN), dissolveDuration: Math.max(0.1, opt('dissolve-duration', 1.4)),
    morphDuration: Math.max(0.1, opt('morph-duration', 1.2)), morphHold: Math.max(0, opt('morph-hold', 0.8)),
    morphStart: opt('morph-start', NaN), morphLength: Math.max(0.05, opt('morph-length', 0.3)),
    dissolveStart: opt('dissolve-start', 0.9), dissolveLength: Math.max(0.05, opt('dissolve-length', 1))
  };
  const uniforms = {
    uTime: { value: 0 }, uIntro: { value: reduced ? 1 : 0 }, uDissolve: { value: 0 }, uMorphX: { value: HAS_MORPH ? optR('morph-x', isMobile ? 0 : -0.25) : 0 }, uMorphY: { value: HAS_MORPH ? optR('morph-y', isMobile ? 0.15 : 0) : 0 },
    uMouse: { value: new THREE.Vector2(0, 0) }, uMouseB: { value: new THREE.Vector2(0, 0) }, uMousePresence: { value: 0 },
    uMouseAmt: { value: settings.mouse }, uAspect: { value: 1 }, uScale: { value: DPR }, uSize: { value: settings.size },
    uGlow: { value: settings.glow }, uJitter: { value: settings.shimmer }, uFlowTime: { value: 0 },
    uShimmerTime: { value: 0 }, uPulse: { value: settings.pulse }, uBlend: { value: settings.blend }, uMorph: { value: 0 }
  };

  const logoMat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: /* glsl */`
      attribute vec3 aStart; attribute vec3 aScatter; attribute vec3 aColor; attribute float aT; attribute vec4 aRand; attribute vec3 aMorph;
      uniform float uTime, uIntro, uDissolve, uAspect, uScale, uSize, uMouseAmt, uJitter, uFlowTime, uLayer, uShimmerTime, uPulse, uMorph, uMorphX, uMorphY;
      uniform vec2 uMouse, uMouseB; uniform float uMousePresence, uBlend;
      varying vec3 vColor; varying float vAlpha; varying float vPulse; varying float vBlur;
      float ease(float x){ return 1.0 - pow(1.0 - clamp(x,0.,1.), 3.0); }
      void main(){
        // Intro: particles collapse from a diffuse cloud onto the loop, staggered along the path (t)
        float local = ease((uIntro * 1.9 - aT * 0.6 - aRand.z * 0.3));
        // morph: staggered per particle so the shape flows instead of snapping
        float mo = smoothstep(aRand.z * 0.35, aRand.z * 0.35 + 0.65, uMorph);
        vec3 shape = mix(position, aMorph, mo);
        float ph = aRand.y * 6.2831;
        shape += 0.0045 * uJitter * vec3(sin(uShimmerTime*1.7+ph), cos(uShimmerTime*1.3+ph*1.7), sin(uShimmerTime*1.1+ph*2.3));
        vec3 swirl = aStart;
        float a = (1.0 - local) * 2.2;
        swirl.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * swirl.xz;
        vec3 p = mix(swirl, shape, local);

        // Scroll dissolve into ambient field
        float d = smoothstep(aRand.w * 0.55, aRand.w * 0.55 + 0.45, uDissolve);
        p = mix(p, aScatter, d);

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        // morph shape sits horizontally offset (share of viewport width), released again on dissolve
        mv.x += 2.0 * uMorphX * mo * (1.0 - d) * (-mv.z) / projectionMatrix[0][0];
        mv.y -= 2.0 * uMorphY * mo * (1.0 - d) * (-mv.z) / projectionMatrix[1][1];   // positive = down
        vec4 clip = projectionMatrix * mv;

        // Mouse: local "uncertainty" – particles near the cursor get pushed apart
        vec2 ndc = clip.xy / clip.w;
        vec2 m = mix(uMouse, uMouseB, aRand.y);            // staggered, viscous follow
        vec2 dir = (ndc - m) * vec2(uAspect, 1.0);
        float dist = length(dir);
        float push = exp(-dist*dist / 0.03) * uMouseAmt * uMousePresence * (1.0 - d) * local;
        float bl = push * uBlend;                          // "blend": particles swirl and soften into each other
        vec2 nd = normalize(dir + 1e-5);
        mv.xy += nd * push * 0.12 * (0.6 + aRand.x) * (1.0 - 0.45 * min(uBlend, 1.0));
        mv.xy += vec2(-nd.y, nd.x) * bl * 0.07 * (aRand.z - 0.35);
        mv.z += push * 0.15 * (aRand.y - 0.5);
        gl_Position = projectionMatrix * mv;

        // Light pulses travelling along the loop
        float f1 = fract(aT - uFlowTime) ; float g1 = exp(-pow(min(f1, 1.0-f1), 2.0) / 0.0016);
        float f2 = fract(aT - uFlowTime - 0.5); float g2 = exp(-pow(min(f2, 1.0-f2), 2.0) / 0.0016);
        vPulse = max(g1, g2) * local * (1.0 - d) * uPulse;

        float big = step(0.985, aRand.x);
        float s = mix(1.0, 2.0, pow(aRand.x, 5.0)) + big * 2.5;
        s *= 1.0 + vPulse * 0.9 + push * 1.5 + bl * 2.2;
        vBlur = clamp(bl, 0.0, 1.0);
        s *= mix(1.0, 0.8, d);
        if (uLayer > 0.5) s = 26.0 * (0.6 + aRand.x) * (1.0 - d) * local * local;
        gl_PointSize = uSize * s * uScale * (3.6 / -mv.z);
        vColor = aColor;
        vAlpha = (0.35 + 0.65 * local) * mix(1.0, 0.75, d) * (0.8 + 0.2 * sin(uShimmerTime * (0.6 + aRand.z) + ph) * min(uJitter, 1.5)) / (1.0 + bl * 2.2);
      }`,
    fragmentShader: /* glsl */`
      uniform float uGlow, uLayer;
      varying vec3 vColor; varying float vAlpha; varying float vPulse; varying float vBlur;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        vec3 c = vColor;
        c = mix(vec3(dot(c, vec3(0.299,0.587,0.114))), c, 1.55);          // push the pastel gradient
        c = clamp(c, 0.0, 1.0);
        if (uLayer > 0.5) {                                               // soft nebula body
          float g = exp(-r * r * 3.5) * (1.0 - r);
          vec3 o = c * g * vAlpha * uGlow * 0.07;
          gl_FragColor = vec4(o, max(o.r, max(o.g, o.b)));
          return;
        }
        float core = exp(-r * r * mix(7.0, 1.8, vBlur));
        float halo = exp(-r * r * mix(2.2, 1.0, vBlur)) * 0.35;
        vec3 col = mix(c, vec3(1.0), 0.08 + vPulse * 0.35);
        vec3 o = col * (core + halo) * vAlpha * uGlow * (0.95 + vPulse * 1.3);
        gl_FragColor = vec4(o, max(o.r, max(o.g, o.b)));
      }`
  });
  const group = new THREE.Group();
  uniforms.uLayer = { value: 0 };
  const glowMat = logoMat.clone();
  glowMat.uniforms = { ...uniforms, uLayer: { value: 1 } };
  const glowPts = new THREE.Points(geo, glowMat);
  geo.setDrawRange(0, COUNT);
  const glowGeo = geo.clone(); glowGeo.setDrawRange(0, Math.floor(COUNT * 0.12));
  glowPts.geometry = glowGeo;
  group.add(glowPts);
  group.add(new THREE.Points(geo, logoMat));
  scene.add(group);

  /* ---------- ambient starfield ---------- */
  const sPos = new Float32Array(STARS * 3), sCol = new Float32Array(STARS * 3), sR = new Float32Array(STARS);
  for (let i = 0; i < STARS; i++) {
    sPos.set(sphere(4, 14), i * 3);
    sCol.set(tints[Math.floor(rnd() * tints.length)], i * 3);
    sR[i] = rnd();
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('aColor', new THREE.BufferAttribute(sCol, 3));
  sGeo.setAttribute('aR', new THREE.BufferAttribute(sR, 1));
  const starMat = new THREE.ShaderMaterial({
    uniforms: { uTime: uniforms.uTime, uScale: uniforms.uScale, uIntro: uniforms.uIntro, uDissolve: uniforms.uDissolve },
    transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `attribute vec3 aColor; attribute float aR; uniform float uTime,uScale,uIntro,uDissolve;
      varying vec3 vC; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.0 + pow(aR,8.)*3.0) * uScale * (6.0 / -mv.z) ;
        vC = aColor; vA = (0.25 + 0.5*aR) * (0.6 + 0.4*sin(uTime*(0.5+aR*1.5)+aR*40.)) * smoothstep(0.2,1.0,uIntro) * (1.0 + uDissolve*0.6); }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main(){ float r = length(gl_PointCoord-.5)*2.; if(r>1.)discard; vec3 o = vC*exp(-r*r*5.)*vA; gl_FragColor = vec4(o, max(o.r,max(o.g,o.b))); }`
  });
  const stars = new THREE.Points(sGeo, starMat);
  scene.add(stars);

  /* ---------- interaction ---------- */
  const rot = { x: 0, y: 0, tx: 0, ty: 0 };
  const mouseTarget = new THREE.Vector2(0, 0), curNDC = new THREE.Vector2();
  let mouseIn = 0, dragging = false, lastX = 0, lastY = 0;
  // Never start a drag on interactive content (links, buttons, inputs) or opt-out areas
  const NO_DRAG = 'a,button,input,textarea,select,label,[role="button"],[data-lp-no-drag]';
  let downX = 0, downY = 0, captured = false, pid = null;
  const onDown = e => {
    if (e.button > 0 || (e.target.closest && e.target.closest(NO_DRAG))) return;
    dragging = true; captured = false; pid = e.pointerId;
    lastX = downX = e.clientX; lastY = downY = e.clientY;
  };
  const onMove = e => {
    mouseTarget.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1));
    mouseIn = 1;
    if (!dragging) return;
    // capture the pointer only once it really moves, so plain clicks are never swallowed
    if (!captured && e.pointerType === 'mouse' && Math.hypot(e.clientX - downX, e.clientY - downY) > 4) {
      try { hero.setPointerCapture(pid); } catch (_) {}
      captured = true;
    }
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    rot.ty += dx * 0.005; rot.tx += (e.pointerType === 'mouse' ? dy : 0) * 0.005;
  };
  const onUp = () => { dragging = false; captured = false; };
  const onLeave = () => { mouseIn = 0; };
  hero.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  document.addEventListener('mouseleave', onLeave);


  /* ---------- particle cursor (desktop, fine pointer only) ----------
     Rendered in the same WebGL canvas with the same particle look as the loop.
     A short position history turns the round cloud into a comet tail on fast moves. */
  const CUR_FOLLOW = 5 / Math.max(0.2, opt('cursor-trail', 1));   // follow rate; lower = more trailing
  const CURSOR_ON = hero.getAttribute('data-lp-cursor') !== 'false' && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursorLabelText = hero.getAttribute('data-lp-cursor-label') || '';
  let cur = null;
  if (CURSOR_ON) {
    const CS = Math.max(0.3, opt('cursor-size', 1));
    const CN = Math.max(40, Math.round(opt('cursor-count', 320)));
    const HIST = 24;
    const cPos = new Float32Array(CN * 3), cCol = new Float32Array(CN * 3), cSize = new Float32Array(CN), cAlpha = new Float32Array(CN), cSoft = new Float32Array(CN);
    const P = [];
    for (let i = 0; i < CN; i++) {
      const k6 = Math.floor(rnd() * SN) * 6;                       // colours straight from the logo
      cCol.set([src[k6 + 2] / 255, src[k6 + 3] / 255, src[k6 + 4] / 255], i * 3);
      const ra = rnd();
      P.push({
        r: (3 + Math.pow(rnd(), 0.75) * 15) * CS,                  // orbit radius (px)
        a: rnd() * Math.PI * 2, w: (0.6 + rnd() * 1.4) * (rnd() < 0.5 ? -1 : 1), e: 0.6 + rnd() * 0.4,
        tail: rnd() < 0.4 ? 0 : Math.pow(rnd(), 1.3),              // 40 % form the head, the rest may stretch into the tail
        soft: i < CN * 0.1,                                        // soft glow body, like the loop's glow layer
        ph: rnd() * Math.PI * 2,
        s: 1 + Math.pow(ra, 5) + (ra > 0.985 ? 2.5 : 0)            // same size distribution as the loop
      });
    }
    const cGeo = new THREE.BufferGeometry();
    const aPos = new THREE.BufferAttribute(cPos, 3).setUsage(THREE.DynamicDrawUsage);
    const aSz = new THREE.BufferAttribute(cSize, 1).setUsage(THREE.DynamicDrawUsage);
    const aAl = new THREE.BufferAttribute(cAlpha, 1).setUsage(THREE.DynamicDrawUsage);
    cGeo.setAttribute('position', aPos); cGeo.setAttribute('aSize', aSz); cGeo.setAttribute('aAlpha', aAl);
    cGeo.setAttribute('aColor', new THREE.BufferAttribute(cCol, 3));
    for (let i = 0; i < CN; i++) cSoft[i] = P[i].soft ? 1 : 0;
    cGeo.setAttribute('aSoft', new THREE.BufferAttribute(cSoft, 1));
    const cMat = new THREE.ShaderMaterial({
      uniforms: { uSize: uniforms.uSize, uGlow: uniforms.uGlow, uScale: uniforms.uScale, uVis: { value: 0 } },
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: `attribute vec3 aColor; attribute float aSize; attribute float aAlpha; attribute float aSoft; uniform float uSize, uScale;
        varying vec3 vColor; varying float vAlpha; varying float vSoft;
        void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = (aSoft > 0.5 ? aSize : uSize * aSize * 0.86) * uScale; vColor = aColor; vAlpha = aAlpha; vSoft = aSoft; }`,
      fragmentShader: `uniform float uGlow, uVis; varying vec3 vColor; varying float vAlpha; varying float vSoft;
        void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
          vec3 c = clamp(mix(vec3(dot(vColor, vec3(0.299,0.587,0.114))), vColor, 1.55), 0.0, 1.0);
          if (vSoft > 0.5) { vec3 g = c * exp(-r * r * 3.5) * (1.0 - r) * vAlpha * uGlow * 0.09 * uVis;
            gl_FragColor = vec4(g, max(g.r, max(g.g, g.b))); return; }
          float core = exp(-r * r * 7.0); float halo = exp(-r * r * 2.2) * 0.35;
          vec3 o = mix(c, vec3(1.0), 0.08) * (core + halo) * vAlpha * uGlow * 0.95 * uVis;
          gl_FragColor = vec4(o, max(o.r, max(o.g, o.b))); }`
    });
    const cPts = new THREE.Points(cGeo, cMat); cPts.frustumCulled = false;
    const cScene = new THREE.Scene(); cScene.add(cPts);
    const cCam = new THREE.OrthographicCamera(0, innerWidth, 0, innerHeight, -1, 1);   // pixel space, y down
    // own canvas on top of the page, so the cursor sits above text (pointer-events: none)
    let cRenderer = null, cWrap = null;
    try {
      cRenderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
      cRenderer.setPixelRatio(DPR); cRenderer.setClearColor(0x000000, 0); cRenderer.autoClear = false;
      cRenderer.setSize(innerWidth, innerHeight);
      cWrap = document.createElement('div'); cWrap.className = 'lp-cursor-canvas'; cWrap.setAttribute('aria-hidden', 'true');
      cWrap.appendChild(cRenderer.domElement); document.body.appendChild(cWrap);
    } catch (e) { cRenderer = null; }   // fallback: draw into the main canvas (behind content)
    const label = document.createElement('span');
    label.className = 'lp-cursor-label'; label.setAttribute('aria-hidden', 'true'); label.textContent = cursorLabelText;
    if (cursorLabelText) document.body.append(label);
    const hx = new Float32Array(HIST), hy = new Float32Array(HIST);
    cur = { CS_: CS, P, CN, HIST, hx, hy, cPos, cSize, cAlpha, aPos, aSz, aAl, cGeo, cMat, cScene, cCam, label, cRenderer, drawn: false,
            x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2,
            vis: 0, want: 0, squeeze: 0, spin: 1, burst: 0, fresh: true };
    // cursor shows over the hero and over any element with data-lp-cursor-area (e.g. the next section)
    const updWant = t => {
      cur.want = (t && t.closest && t.closest('[data-logo-particles="hero"],[data-lp-cursor-area]') && !t.closest(NO_DRAG)) ? 1 : 0;
      if (cur.vis < 0.01 && cur.want) { cur.x = cur.tx; cur.y = cur.ty; cur.fresh = true; }   // appear at the mouse
    };
    // scrolling moves content under a resting mouse -> re-check what is under the pointer
    let hasPtr = false;
    const onCurScroll = () => { if (hasPtr) updWant(document.elementFromPoint(cur.tx, cur.ty)); };
    addEventListener('scroll', onCurScroll, { passive: true });
    const onCurMove = e => {
      if (e.pointerType !== 'mouse') return;
      cur.tx = e.clientX; cur.ty = e.clientY; hasPtr = true;
      updWant(e.target);
    };
    const onCurLeave = () => { cur.want = 0; };
    const onCurDown = e => { if (cur.want && e.pointerType === 'mouse') cur.burst = 1; };
    addEventListener('pointermove', onCurMove);
    addEventListener('pointerdown', onCurDown);
    document.addEventListener('mouseleave', onCurLeave);
    cur.resize = () => { cCam.right = innerWidth; cCam.bottom = innerHeight; cCam.updateProjectionMatrix();
      if (cRenderer) cRenderer.setSize(innerWidth, innerHeight); };
    cur.off = () => { removeEventListener('scroll', onCurScroll); removeEventListener('pointermove', onCurMove); removeEventListener('pointerdown', onCurDown);
      document.removeEventListener('mouseleave', onCurLeave); label.remove();
      if (cRenderer) { cRenderer.dispose(); cWrap.remove(); } cGeo.dispose(); cMat.dispose(); };
  }
  function drawCursor(dt, k, scrollFade) {
    if (!cur) return;
    const c = cur;
    c.x += (c.tx - c.x) * k(CUR_FOLLOW); c.y += (c.ty - c.y) * k(CUR_FOLLOW);
    // history of head positions -> tail
    if (c.fresh) { c.hx.fill(c.x); c.hy.fill(c.y); c.fresh = false; }
    c.hx.copyWithin(1, 0); c.hy.copyWithin(1, 0); c.hx[0] = c.x; c.hy[0] = c.y;
    c.vis += (c.want * scrollFade - c.vis) * (1 - Math.exp(-dt * 7));
    c.squeeze += ((dragging ? 1 : 0) - c.squeeze) * (1 - Math.exp(-dt * 6));
    c.spin += ((dragging ? 2.2 : 1) - c.spin) * (1 - Math.exp(-dt * 4));
    c.burst *= Math.exp(-dt * 5);
    c.cMat.uniforms.uVis.value = c.vis;
    if (cursorLabelText) {
      c.label.style.transform = `translate3d(${c.x + 26}px, ${c.y - 7}px, 0)`;
      c.label.style.opacity = (c.vis * (1 - c.squeeze * 0.85)).toFixed(3);
    }
    if (c.vis < 0.003) return;
    const t = performance.now() / 1000, H = c.HIST - 1, CS_ = c.CS_;
    const shrink = 1 - c.squeeze * 0.35 + c.burst * 0.8;
    const jit = Math.min(uniforms.uJitter.value, 1.5);
    for (let i = 0; i < c.CN; i++) {
      const p = c.P[i];
      const f = p.tail * H, i0 = Math.floor(f), i1 = Math.min(H, i0 + 1), fr = f - i0;
      const bx = c.hx[i0] + (c.hx[i1] - c.hx[i0]) * fr, by = c.hy[i0] + (c.hy[i1] - c.hy[i0]) * fr;
      p.a += p.w * dt * c.spin * (reduced ? 0.3 : 1);
      const r = p.r * (1 - p.tail * 0.8) * shrink;
      c.cPos[i * 3] = bx + Math.cos(p.a) * r + Math.sin(t * 1.7 + p.ph) * 0.8 * jit;
      c.cPos[i * 3 + 1] = by + Math.sin(p.a) * r * p.e + Math.cos(t * 1.3 + p.ph) * 0.8 * jit;
      c.cSize[i] = p.soft ? 26 * CS_ * (0.6 + p.e) * (1 - p.tail * 0.5) : p.s * (1 - p.tail * 0.3);
      c.cAlpha[i] = (1 - p.tail * 0.5) * (0.8 + 0.2 * Math.sin(t * (0.6 + p.ph * 0.2) + p.ph) * Math.min(jit, 1));
    }
    c.aPos.needsUpdate = true; c.aSz.needsUpdate = true; c.aAl.needsUpdate = true;
  }

  /* ---------- intro, labels, chrome ---------- */
  document.querySelectorAll('[data-logo-particles="split"]').forEach(el => {
    if (el.dataset.lpSplit) return; el.dataset.lpSplit = '1';
    const base = parseFloat(el.getAttribute('data-lp-delay') || '900');
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = [...el.textContent].map((c, i) =>
      `<span class="lp-letter" aria-hidden="true" style="transition-delay:${base + i * 60}ms">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  });
  // Headline / subline / button: staggered reveal once the logo has formed (DOM order)
  {
    let t = 0, to = 0;
    const WORD_STEP = 70, EL_STEP = 160, OUT_WORD = 22, OUT_EL = 60;
    document.querySelectorAll('[data-logo-particles="reveal"],[data-logo-particles="reveal-words"]').forEach(el => {
      const own = el.getAttribute('data-lp-delay');
      if (own !== null && own !== '') t = parseFloat(own);
      if (el.getAttribute('data-logo-particles') === 'reveal') {
        el.style.setProperty('--lp-d', t + 'ms'); t += EL_STEP;
        el.style.setProperty('--lp-od', to + 'ms'); to += OUT_EL; return;
      }
      if (!el.dataset.lpWords) {
        el.dataset.lpWords = '1';
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const nodes = []; while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
        nodes.forEach(n => {
          const frag = document.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'lp-word'; w.textContent = part; frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        });
      }
      el.querySelectorAll('.lp-word').forEach(w => { w.style.setProperty('--lp-d', t + 'ms'); t += WORD_STEP;
        w.style.setProperty('--lp-od', to + 'ms'); to += OUT_WORD; });
      t += EL_STEP - WORD_STEP;
    });
  }
  // Morph text: layer next to the cryostat, shown while the target shape stands (see frame loop)
  const morphTexts = [...document.querySelectorAll('[data-logo-particles="morph-text"]')];
  morphTexts.forEach(box => {
    let items = [...box.querySelectorAll('[data-lp-mt]')];
    if (!items.length) { box.classList.add('lp-mt-el'); items = []; }
    let t = 0, to = 0;
    items.forEach(el => {
      const own = el.getAttribute('data-lp-delay'); if (own) t = parseFloat(own);
      if (el.getAttribute('data-lp-mt') !== 'words') {
        el.classList.add('lp-mt-el'); el.style.setProperty('--lp-md', t + 'ms'); el.style.setProperty('--lp-mod', to + 'ms');
        t += 160; to += 60; return;
      }
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = []; while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
      nodes.forEach(n => {
        const frag = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'lp-mword'; w.textContent = part;
          w.style.setProperty('--lp-md', t + 'ms'); w.style.setProperty('--lp-mod', to + 'ms'); t += 70; to += 22;
          frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      });
      t += 90;
    });
  });
  // start hidden without transition (otherwise existing elements fade out visibly on load)
  if (morphTexts.length) {
    const html = document.documentElement;
    html.classList.add('lp-mt-init'); void document.body.offsetWidth;
    requestAnimationFrame(() => { html.classList.remove('lp-mt-init'); html.classList.add('lp-mt-ready'); });
  } else document.documentElement.classList.add('lp-mt-ready');
  const MT_AT = opt('mt-at', 0.85);
  // Cycle indicator: [data-logo-particles="cycle-indicator"] gets one segment per state (tap = jump to that state)
  const cycleInds = [...document.querySelectorAll('[data-logo-particles="cycle-indicator"]')].map(box => {
    box.innerHTML = '';
    // start hidden without a fade-out flash, then let the CSS fade it in with the intro
    box.style.transition = 'none'; void box.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => { box.style.transition = ''; }));
    return [0, 1].map(i => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lp-ci-seg';
      b.setAttribute('aria-label', i ? (box.getAttribute('data-lp-label-2') || 'State 2') : (box.getAttribute('data-lp-label-1') || 'State 1'));
      b.addEventListener('click', () => cycleJump(i)); box.appendChild(b); return b;
    });
  });
  const cycleBoxes = [...document.querySelectorAll('[data-logo-particles="cycle-indicator"]')];
  function cycleJump(i) {
    if (!settings.cycle) return;
    const [c0, c1] = settings.cycle, L = c0 + c1, base = Math.floor(cycleT / L) * L;
    const ph = cycleT - base;
    cycleT = i === 0 ? (ph < c0 ? base : base + L) : (ph >= c0 ? base + c0 : base + c0);
  }

  // In-view reveal for content outside the hero (same style as the hero text):
  //   data-lp-inview="words" -> word by word (headlines),  data-lp-inview -> whole element (e.g. tabs, cards)
  //   elements that enter the viewport together are staggered in DOM order; data-lp-inview-repeat replays on re-entry
  let io = null;
  const inactivePanel = el => el.closest('[data-bouncy-tabs-panel]:not([data-active]), [role="tabpanel"][hidden]');
  // text-reveal.js loaded (global, all pages)? then it owns in-view / on-load / scroll-out
  const TR = !!window.LPTextReveal;
  if (!TR) {
    const ivEls = [...document.querySelectorAll('[data-lp-inview]')];
    if (ivEls.length && 'IntersectionObserver' in window && !reduced) {
      ivEls.forEach(el => {
        if (el.getAttribute('data-lp-inview') !== 'words' || el.dataset.lpIwords) return;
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
      });
      document.documentElement.classList.add('lp-iv-ready');
      const vis = new Set();
      io = new IntersectionObserver(entries => {
        const entering = entries.filter(e => e.isIntersecting && !e.target.classList.contains('lp-iv-in'))
          .map(e => e.target).sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);
        let t = 0;
        entering.forEach(el => {
          // content in a hidden tab panel (e.g. Bouncy Tabs) reveals silently and does not count in the stagger
          if (inactivePanel(el)) {
            el.querySelectorAll('.lp-iword').forEach(w => w.style.setProperty('--lp-id', '0ms'));
            el.style.setProperty('--lp-id', '0ms'); el.classList.add('lp-iv-in');
            if (!el.hasAttribute('data-lp-inview-repeat')) io.unobserve(el);
            return;
          }
          const own = el.getAttribute('data-lp-delay'); if (own) t = parseFloat(own);
          if (el.getAttribute('data-lp-inview') === 'words') {
            el.querySelectorAll('.lp-iword').forEach(w => { w.style.setProperty('--lp-id', t + 'ms'); t += 70; });
            t += 90;
          } else { el.style.setProperty('--lp-id', t + 'ms'); t += 160; }
          el.classList.add('lp-iv-in'); vis.add(el);
          if (!el.hasAttribute('data-lp-inview-repeat')) io.unobserve(el);
        });
        entries.forEach(e => {
          if (!e.isIntersecting && e.target.hasAttribute('data-lp-inview-repeat') && e.boundingClientRect.top > 0) {
            e.target.classList.remove('lp-iv-in');   // only reset when it left downwards (scrolled back up)
          }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
      ivEls.forEach(el => io.observe(el));
    }
  }
  // Scroll-out for in-view content, per section: put data-lp-inview-out="0.6" on a section (or any wrapper).
  // When its bottom edge moves above 60 % of the viewport height, all data-lp-inview elements inside fade out
  // upwards (same style as the hero text, staggered); scrolling back fades them in again.
  const outGroups = (reduced || TR) ? [] : [...document.querySelectorAll('[data-lp-inview-out]')].map(g => ({
    g, th: parseFloat(g.getAttribute('data-lp-inview-out')) || 0.6, out: false,
    els: g.matches('[data-lp-inview]') ? [g] : [...g.querySelectorAll('[data-lp-inview]')]
  }));
  let outLastY = null;
  function updateInviewOut(y) {
    if (!outGroups.length) return;
    const vh = innerHeight;
    const dir = outLastY === null ? 0 : Math.sign(y - outLastY); outLastY = y;   // 1 = down, -1 = up
    for (const G of outGroups) {
      // measure the animated content itself (lowest visible in-view element), not the section edge –
      // tall sections would otherwise only fade once their text has already left the screen
      let b = -Infinity;
      for (const el of G.els) { if (!inactivePanel(el)) b = Math.max(b, el.getBoundingClientRect().bottom); }
      if (b === -Infinity) b = G.g.getBoundingClientRect().bottom;
      b /= vh;
      if (!G.out && b < G.th && dir > 0) {
        G.out = true; let t = 0;
        for (const el of G.els) {
          if (!el.classList.contains('lp-iv-in')) continue;
          if (inactivePanel(el)) { el.style.setProperty('--lp-iod', '0ms'); el.classList.add('lp-iv-out'); continue; }
          if (el.getAttribute('data-lp-inview') === 'words') {
            el.querySelectorAll('.lp-iword').forEach(w => { w.style.setProperty('--lp-iod', t + 'ms'); t += 22; });
          } else { el.style.setProperty('--lp-iod', t + 'ms'); t += 60; }
          el.classList.remove('lp-iv-back'); el.classList.add('lp-iv-out');
        }
      // back in: scrolling up -> as soon as the content re-enters from the top; otherwise (jumps) past the threshold
      } else if (G.out && ((dir < 0 && b > 0.2) || b > G.th + 0.05)) {
        G.out = false;
        for (const el of G.els) {
          if (!el.classList.contains('lp-iv-out')) continue;
          el.classList.remove('lp-iv-out'); el.classList.add('lp-iv-back');
          clearTimeout(el._lpBackT); el._lpBackT = setTimeout(() => el.classList.remove('lp-iv-back'), 1400);
        }
      }
    }
  }
  const chromes = [...document.querySelectorAll('[data-logo-particles="chrome"]')];
  const hints = [...document.querySelectorAll('[data-logo-particles="hint"]')];
  const INTRO_MS = 3400;
  let introStart = performance.now();
  const lenis = () => window.lenis || window.__lenis || null;
  // Elements marked intro-hide (e.g. the nav) wait for the logo – but never block the user.
  const REVEAL_AT = Math.min(1, Math.max(0, opt('reveal-at', 0.8)));  // share of the intro
  const revealUI = () => document.documentElement.classList.add('lp-intro-done');
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, revealUI, { passive: true }));
  addEventListener('scroll', () => { if (scrollY > 10) revealUI(); }, { passive: true });
  function replay() {
    if (!reduced && scrollY < 10) document.documentElement.classList.remove('lp-intro-done'); else revealUI();
    document.documentElement.classList.remove('lp-in');
    introStart = performance.now();
    uniforms.uIntro.value = reduced ? 1 : 0;
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('lp-in')));
  }
  document.querySelectorAll('[data-logo-particles="replay"]').forEach(b => b.addEventListener('click', () => {
    const l = lenis(); if (l && l.scrollTo) l.scrollTo(0); else scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    replay();
  }));
  replay();

  /* ---------- resize ---------- */
  let baseScale = 1;
  const VIEW_H = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); // world units per viewport height (at z=0)
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    uniforms.uAspect.value = w / h;
    baseScale = Math.min(1.05, (w / h) * 0.95);
  }
  addEventListener('resize', () => { resize(); if (cur) cur.resize(); }); resize();

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let smoothScroll = 0, raf = 0, alive = true, textReturnT = 0, timelineT = 0, dissolveOn = false, cycleT = 0, cycleMo = 0, cycleState = 0, cycleSince = 99;
  function frame() {
    if (!alive) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    uniforms.uTime.value = t;
    uniforms.uFlowTime.value += dt * 0.09 * settings.flow;
    uniforms.uShimmerTime.value += dt * settings.shimmerSpeed;
    if (!reduced) uniforms.uIntro.value = Math.min(1, (performance.now() - introStart) / INTRO_MS);
    if (uniforms.uIntro.value >= REVEAL_AT) revealUI();

    // scroll (Lenis already smooths -> lighter smoothing on top)
    const l = lenis();
    const y = l && typeof l.scroll === 'number' ? l.scroll : scrollY;
    const target = y / innerHeight;
    smoothScroll += (target - smoothScroll) * (reduced ? 1 : (l ? 0.3 : 0.08));
    // cycle mode (e.g. mobile): logo <-> target shape every N seconds, scrolling only dissolves (no tilt)
    const CYCLE = HAS_MORPH && !!settings.cycle, CYCLE_GAP = 0.55;
    const p1 = CYCLE ? 0 : Math.min(1, smoothScroll / settings.tiltLength);
    const p1ui = Math.min(1, smoothScroll / settings.tiltLength);
    if (CYCLE) {
      // clock starts with the text reveal, so the first logo phase is as long as every later one
      if (uniforms.uIntro.value >= REVEAL_AT && y / innerHeight < 0.02) {
        cycleT += dt;
        const [c0, c1] = settings.cycle, ph = cycleT % (c0 + c1);
        const ns = ph < c0 ? 0 : 1;
        if (ns !== cycleState) { cycleState = ns; cycleSince = 0; }
      }
      cycleSince += dt;
      cycleMo = Math.max(0, Math.min(1, cycleMo + (cycleState ? 1 : -1) * dt / settings.morphDuration));
    }
    // headline / subline / button fade out as soon as the user starts scrolling (raw scroll, no lag)
    if (!isNaN(settings.textOutAt)) {
      // cycle: the outgoing text leaves first, the incoming one follows after CYCLE_GAP (no overlap, no empty pause)
      const out = y / innerHeight > settings.textOutAt || (CYCLE && (cycleState === 1 || cycleSince < CYCLE_GAP));
      const html = document.documentElement;
      if (out !== html.classList.contains('lp-text-out')) {
        html.classList.toggle('lp-text-out', out);
        if (!out) { html.classList.add('lp-text-return'); clearTimeout(textReturnT);
          textReturnT = setTimeout(() => html.classList.remove('lp-text-return'), 1400); }
      }
    }
    let p2, mo = 0;
    const easeIO = x => x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2;   // easeInOutCubic
    if (CYCLE) {
      mo = easeIO(cycleMo);
      p2 = Math.max(0, Math.min(1, smoothScroll / settings.cycleDissolveLength));
    } else if (!isNaN(settings.dissolveTrigger)) {
      // trigger mode: past the threshold a timeline plays on its own clock (and rewinds when scrolling back):
      // [morph into target] -> [hold] -> [explode]
      const sv = y / innerHeight;
      if (!dissolveOn && sv > settings.dissolveTrigger) dissolveOn = true;
      else if (dissolveOn && sv < settings.dissolveTrigger - 0.04) dissolveOn = false;   // small hysteresis
      const mD = HAS_MORPH ? settings.morphDuration : 0, mH = HAS_MORPH ? settings.morphHold : 0;
      const total = mD + mH + settings.dissolveDuration;
      timelineT = Math.max(0, Math.min(total, timelineT + (dissolveOn ? 1 : -1) * dt * (reduced ? 4 : 1)));
      if (HAS_MORPH) mo = easeIO(Math.min(1, timelineT / mD));
      p2 = easeIO(Math.max(0, Math.min(1, (timelineT - mD - mH) / settings.dissolveDuration)));
    } else {
      if (HAS_MORPH) {
        const ms = isNaN(settings.morphStart) ? Math.max(0, settings.dissolveStart - settings.morphLength - 0.15) : settings.morphStart;
        mo = easeIO(Math.max(0, Math.min(1, (smoothScroll - ms) / settings.morphLength)));
      }
      p2 = Math.max(0, Math.min(1, (smoothScroll - settings.dissolveStart) / settings.dissolveLength));
    }
    uniforms.uDissolve.value = p2;
    uniforms.uMorph.value = mo;
    if (cycleBoxes.length) {
      const on = CYCLE && p2 < 0.02;
      cycleBoxes.forEach(b => { b.classList.toggle('lp-ci-off', !on); b.style.display = CYCLE ? '' : 'none'; });
      if (CYCLE) {
        const [c0, c1] = settings.cycle, ph = cycleT % (c0 + c1);
        const pr = [ph < c0 ? ph / c0 : 0, ph >= c0 ? (ph - c0) / c1 : 0];
        cycleInds.forEach(segs => segs.forEach((g, i) => { g.style.setProperty('--p', pr[i].toFixed(3)); g.classList.toggle('is-active', pr[i] > 0 || (i === 0 && cycleT === 0)); }));
      }
    }
    if (morphTexts.length) {
      const show = CYCLE ? (cycleState === 1 && cycleSince >= CYCLE_GAP && p2 < 0.02) : (HAS_MORPH && mo >= MT_AT && p2 < 0.02);
      const up = p2 >= 0.02 || CYCLE;   // hidden by the explosion -> leave upwards; before the morph -> wait below
      morphTexts.forEach(b => {
        if (b.classList.contains('lp-mt-in') !== show) b.classList.toggle('lp-mt-in', show);
        if (!show && b.classList.contains('lp-mt-up') !== up) b.classList.toggle('lp-mt-up', up);
      });
    }

    // viscous follow (frame-rate independent)
    const k = rate => 1 - Math.exp(-dt * rate / (0.25 + settings.viscosity));
    const mt = cur ? curNDC.set(cur.x / innerWidth * 2 - 1, -(cur.y / innerHeight * 2 - 1)) : mouseTarget;
    uniforms.uMouse.value.lerp(mt, k(cur ? 8.0 : 3.0));
    uniforms.uMouseB.value.lerp(mt, k(1.1));
    uniforms.uMousePresence.value += (mouseIn - uniforms.uMousePresence.value) * k(1.5);
    rot.x += (rot.tx - rot.x) * k(2.6);
    rot.y += (rot.ty - rot.y) * k(2.6);
    if (!dragging) {
      rot.tx += -rot.tx * (1 - Math.exp(-dt * 0.35));
      rot.ty += -rot.ty * (1 - Math.exp(-dt * 0.25));
    }
    const sway = reduced ? 0 : 1;
    // while morphing, the scene straightens up, faces the camera and centres the target shape
    const straight = 1 - mo;
    group.rotation.y = (rot.y + Math.sin(t * 0.25) * 0.22 * sway) * (1 - mo * 0.75);
    group.rotation.x = (rot.x + Math.sin(t * 0.18) * 0.08 * sway - p1 * 0.95) * straight;
    group.rotation.z = -p1 * 0.25 * straight;
    group.scale.setScalar(baseScale * settings.scale * ((1 - p1 * 0.38) * straight + mo));
    group.position.y = (settings.offsetY * VIEW_H + p1 * 0.42) * straight;
    stars.rotation.y = t * 0.006 + smoothScroll * 0.15;
    stars.rotation.x = smoothScroll * 0.1;

    const chromeOp = Math.max(0, 1 - p1ui * 2.2);
    for (const c of chromes) c.style.opacity = chromeOp;
    const hintOp = Math.max(0, uniforms.uIntro.value - 0.8) * 5 * (1 - Math.min(1, p1ui * 6));
    for (const h of hints) h.style.opacity = hintOp;

    drawCursor(dt, k, settings.cursorScrollFade ? Math.max(0, 1 - p1ui * 2.5) : 1);
    updateInviewOut(y);
    renderer.clear();
    renderer.render(scene, camera);
    if (cur) {
      const show = cur.cMat.uniforms.uVis.value > 0.003;
      if (cur.cRenderer) {
        if (show || cur.drawn) cur.cRenderer.clear();
        if (show) cur.cRenderer.render(cur.cScene, cur.cCam);
        cur.drawn = show;
      } else if (show) renderer.render(cur.cScene, cur.cCam);
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  /* ---------- tuning panel (?lp-tune) ---------- */
  if (/[?&]lp-tune/.test(location.search)) {
    const defs = [['size', 'Partikelgröße', 0.4, 2.5], ['glow', 'Helligkeit', 0.2, 2], ['flow', 'Puls-Tempo', 0, 3],
      ['pulse', 'Puls-Helligkeit', 0, 2], ['shimmer', 'Schimmern', 0, 3], ['shimmer-speed', 'Schimmer-Tempo', 0, 3],
      ['viscosity', 'Zähigkeit', 0, 3], ['mouse', 'Maus-Streuung', 0, 2],
      ['dissolve-start', 'Auflösung Start (vh)', 0, 3], ['dissolve-length', 'Auflösung Dauer (vh)', 0.1, 3],
      ['offset-y', 'Logo-Position (vh)', -0.4, 0.4], ['scale', 'Logo-Größe', 0.4, 1.6],
      ['blend', 'Verschwimmen', 0, 2], ['tilt-length', 'Kippen Dauer (vh)', 0.1, 2]];
    const apply = { size: v => uniforms.uSize.value = v, glow: v => uniforms.uGlow.value = v, flow: v => settings.flow = v,
      shimmer: v => uniforms.uJitter.value = v, pulse: v => uniforms.uPulse.value = v,
      'shimmer-speed': v => settings.shimmerSpeed = v,
      'dissolve-start': v => settings.dissolveStart = v, 'dissolve-length': v => settings.dissolveLength = Math.max(0.05, v),
      'offset-y': v => settings.offsetY = v, scale: v => settings.scale = v, blend: v => uniforms.uBlend.value = v, 'tilt-length': v => settings.tiltLength = Math.max(0.05, v), viscosity: v => settings.viscosity = v, mouse: v => uniforms.uMouseAmt.value = v };
    const panel = document.createElement('div'); panel.className = 'lp-tune';
    const ck = k => k.replace(/-(\w)/g, (m, c) => c.toUpperCase());   // attribute name -> settings key
    panel.innerHTML = defs.map(([k, l, mn, mx]) =>
      `<label>${l} <output>${settings[ck(k)].toFixed(2)}</output><input type="range" data-k="${k}" min="${mn}" max="${mx}" step="0.05" value="${settings[ck(k)]}"></label>`).join('')
      + '<button type="button">Attribute kopieren</button>';
    panel.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return;
      const v = +e.target.value; settings[ck(k)] = v; apply[k](v); e.target.previousElementSibling.textContent = v.toFixed(2); });
    panel.querySelector('button').addEventListener('click', async e => {
      const txt = defs.map(([k]) => `data-lp-${k}${isMobile && (k === 'offset-y' || k === 'scale') ? '-mobile' : ''}="${(+settings[ck(k)]).toFixed(2)}"`).join(' ');
      try { await navigator.clipboard.writeText(txt); e.target.textContent = 'Kopiert ✓'; }
      catch { e.target.textContent = txt; }
    });
    document.body.appendChild(panel);
  }

  /* ---------- API (z. B. für Page-Transitions) ---------- */
  window.LogoParticles = {
    replay,
    destroy() {
      alive = false; cancelAnimationFrame(raf);
      hero.removeEventListener('pointerdown', onDown);
      removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp); removeEventListener('resize', resize);
      document.removeEventListener('mouseleave', onLeave);
      if (io) io.disconnect();
      geo.dispose(); glowGeo.dispose(); sGeo.dispose(); logoMat.dispose(); glowMat.dispose(); starMat.dispose();
      if (cur && cur.off) cur.off();
      renderer.dispose(); wrap.remove();
    }
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
