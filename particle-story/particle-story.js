/* =====================================================
   Particle Story – Partikel-Story in drei Schritten

   Läuft zeitbasiert in Schleife, sobald die Section im Bild ist
   (pausiert außerhalb). Drei Schritte, passend zum Text daneben:
     1. Hype    – Schlagworte formen sich und zerfallen wieder
     2. Quantum – Partikel werden zur rotierenden Qubit-Kugel
     3. Result  – alles läuft im Logo-Icon zusammen

   Struktur (Attribute, Klassen frei):
     [data-particle-story]      Section, z. B. 100vh hoch
       [data-ps-canvas]         leerer Div, in den das Canvas kommt
       [data-ps-step] × 3       Text je Schritt (werden übereinander gestapelt)
       [data-ps-indicator]      optional: leerer Div, bekommt drei Balken
                                (Fortschritt je Schritt, Klick springt dorthin)

   Optionen (auf [data-particle-story]):
     data-ps-words="Dotcom,Cloud,Blockchain,Metaverse,AI"   Schlagworte in Schritt 1
     data-ps-count / data-ps-count-mobile  Partikelanzahl (Default 20000 / 9000, wie Home)
     Optik und Verhalten wie der Home-Hero, gleiche Optionen und Defaults:
     data-ps-size (1.15), data-ps-glow (1.55), data-ps-flow (0.95), data-ps-pulse (1),
     data-ps-shimmer (2.4), data-ps-mouse (1.05), data-ps-viscosity (2.05), data-ps-blend (1)
     data-ps-duration="9 7 7"              Sekunden je Schritt (ein Wert = alle gleich)

   Logo-Form aus quantumbasel.data.js (window.LOGO_PARTICLES_DATA),
   ohne die Datei endet Schritt 3 in einer steigenden Kurve.
   ===================================================== */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const CSS = `
[data-ps-steps-stack]{display:grid}
[data-ps-steps-stack]>[data-ps-step]{grid-area:1/1;opacity:0;visibility:hidden;transform:translateY(1.25rem);
  transition:opacity .6s cubic-bezier(.22,1,.36,1),transform .6s cubic-bezier(.22,1,.36,1),visibility 0s linear .6s}
[data-ps-steps-stack]>[data-ps-step].is-active{opacity:1;visibility:visible;transform:none;transition-delay:.12s,.12s,0s}
[data-ps-steps-stack]>[data-ps-step].is-past{transform:translateY(-1.25rem)}
[data-ps-canvas]{position:relative}
[data-ps-canvas]>canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}
[data-ps-indicator]{display:flex;gap:.375rem;width:100%;max-width:15rem}
.ps-seg{flex:1;height:2px;box-sizing:content-box;padding:.5rem 0;cursor:pointer;background:var(--ps-track,rgba(255,255,255,.18));background-clip:content-box}
.ps-seg>i{border-radius:2px}
.ps-seg>i{display:block;height:100%;background:var(--ps-fill,#fff);transform:scaleX(0);transform-origin:left center}
@media (prefers-reduced-motion:reduce){[data-ps-steps-stack]>[data-ps-step]{transition:none!important;transform:none!important}}
`;

const TINTS = ['#b6f5a0', '#6fe3d6', '#6f95dc'].map((h) => new THREE.Color(h));

function init() {
  const roots = document.querySelectorAll('[data-particle-story]');
  if (!roots.length) return;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  roots.forEach((root) => setup(root));
}

async function setup(root) {
  const slot = root.querySelector('[data-ps-canvas]');
  const steps = Array.from(root.querySelectorAll('[data-ps-step]'));
  const indicator = root.querySelector('[data-ps-indicator]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = matchMedia('(max-width: 767px)').matches;
  const opt = (k, d) => { const v = parseFloat(root.getAttribute('data-ps-' + k)); return isFinite(v) ? v : d; };
  let durs = (root.getAttribute('data-ps-duration') || '9 7 7').split(/[\s,]+/).map(parseFloat).filter((v) => v > 0);
  if (!durs.length) durs = [9, 7, 7];
  while (durs.length < 3) durs.push(durs[durs.length - 1]);
  const TOTAL = durs[0] + durs[1] + durs[2];
  const bounds = [durs[0] / TOTAL, (durs[0] + durs[1]) / TOTAL];
  const words = (root.getAttribute('data-ps-words') || 'Dotcom,Cloud,Blockchain,Metaverse,AI').split(',').map((w) => w.trim()).filter(Boolean);

  /* ---------- Text-Schritte stapeln ---------- */
  if (steps.length) {
    const parent = steps[0].parentElement;
    const stack = document.createElement('div');
    stack.setAttribute('data-ps-steps-stack', '');
    parent.insertBefore(stack, steps[0]);
    steps.forEach((s) => stack.appendChild(s));
  }
  let segs = [];
  if (indicator) {
    indicator.innerHTML = '';
    segs = [0, 1, 2].map(() => {
      const s = document.createElement('span'); s.className = 'ps-seg';
      s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0');
      const f = document.createElement('i'); s.appendChild(f); indicator.appendChild(s); return f;
    });
    segs.forEach((f, i) => {
      const seg = f.parentElement;
      seg.setAttribute('aria-label', 'Schritt ' + (i + 1) + ' von 3');
      const go = () => jumpTo(i);
      seg.addEventListener('click', go);
      seg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }
  let clock = 0;                                   // Sekunden in der Schleife
  function jumpTo(i) { clock = [0, durs[0], durs[0] + durs[1]][i] + 0.001; }
  let activeStep = -1;
  function setStep(i) {
    if (i === activeStep) return;
    activeStep = i;
    steps.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.classList.toggle('is-past', k < i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
  }

  if (!slot) return;

  /* ---------- WebGL ---------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    root.classList.add('ps-no-webgl');
    return;
  }
  const DPR = Math.min(devicePixelRatio, isMobile ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x000000, 0);
  slot.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 4.2);

  const COUNT = Math.round(isMobile ? opt('count-mobile', 9000) : opt('count', 20000));
  const STARS = isMobile ? 500 : 1200;
  const rnd = (() => { let s = 4242; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const sphere = (r0, r1) => {
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = r0 + (r1 - r0) * Math.cbrt(rnd()), s = Math.sqrt(1 - u * u);
    return [r * s * Math.cos(th), r * s * Math.sin(th), r * u];
  };

  /* ---------- Zielformen (Arrays mit COUNT*3, Einheiten ±1) ---------- */
  // Schrift wie auf der Seite (Headline), sonst Fallback
  const fontEl = root.querySelector('h1,h2,h3') || root;
  const family = getComputedStyle(fontEl).fontFamily || 'sans-serif';
  try { await document.fonts.ready; } catch (_) {}

  function wordShape(word) {
    const c = document.createElement('canvas');
    const W = 1400, H = 360;
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    let size = 260;
    g.font = `500 ${size}px ${family}`;
    const m = g.measureText(word).width;
    if (m > W * 0.92) { size = size * (W * 0.92) / m; g.font = `500 ${size}px ${family}`; }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(word, W / 2, H / 2);
    const d = g.getImageData(0, 0, W, H).data;
    const pts = [];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 140) pts.push(x, y);
    const n = pts.length / 2;
    // Bounding box für Zentrierung
    let x0 = 1e9, x1 = -1e9; for (let i = 0; i < n; i++) { x0 = Math.min(x0, pts[i * 2]); x1 = Math.max(x1, pts[i * 2]); }
    const cx = (x0 + x1) / 2, sc = 2.0 / Math.max(700, x1 - x0);   // breites Wort = 2 Einheiten, kurze Wörter nicht riesig
    const out = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const k = Math.floor(rnd() * n) * 2;
      out[i * 3] = (pts[k] - cx + (rnd() - .5) * 2) * sc;
      out[i * 3 + 1] = -(pts[k + 1] - H / 2 + (rnd() - .5) * 2) * sc;
      out[i * 3 + 2] = (rnd() - .5) * 0.06;
    }
    return out;
  }

  function qubitShape() {
    const out = new Float32Array(COUNT * 3);
    const R = 0.74, ga = Math.PI * (3 - Math.sqrt(5));
    const rings = [[0.35, 0], [1.2, 0.9], [-0.9, 2.1]];
    for (let i = 0; i < COUNT; i++) {
      let p;
      if (i % 10 < 6) {                       // Kugeloberfläche (Fibonacci)
        const k = i * 0.6, y = 1 - (k / (COUNT * 0.6)) * 2, r = Math.sqrt(1 - y * y), th = ga * k;
        p = [Math.cos(th) * r * R, y * R, Math.sin(th) * r * R];
        const j = 1 + (rnd() - .5) * 0.03; p = p.map((v) => v * j);
      } else if (i % 10 < 9) {                // drei geneigte Orbits
        const [tx, tz] = rings[i % 3], a = rnd() * Math.PI * 2, rr = 1.04 + (rnd() - .5) * 0.02;
        let x = Math.cos(a) * rr, y = 0, z = Math.sin(a) * rr;
        let y2 = y * Math.cos(tx) - z * Math.sin(tx), z2 = y * Math.sin(tx) + z * Math.cos(tx);
        let x3 = x * Math.cos(tz) - y2 * Math.sin(tz), y3 = x * Math.sin(tz) + y2 * Math.cos(tz);
        p = [x3, y3, z2];
      } else {                                // Achse + Zustandsvektor
        const t = rnd();
        p = i % 20 < 10 ? [0, (t * 2 - 1) * 0.95, 0] : [t * 0.44, t * 0.56, t * 0.16];
        p = p.map((v) => v + (rnd() - .5) * 0.012);
      }
      out.set(p, i * 3);
    }
    return out;
  }

  let resultT = null;
  function resultShape() {
    const out = new Float32Array(COUNT * 3);
    resultT = new Float32Array(COUNT);
    const src = window.LOGO_PARTICLES_DATA;
    if (src && src.length) {
      const SN = src.length / 6;
      for (let i = 0; i < COUNT; i++) {
        const k = Math.floor(rnd() * SN) * 6, t = src[k + 5] / 999;
        out[i * 3] = (src[k] - 220 + (rnd() - .5) * 1.2) / 220 * 0.95;
        out[i * 3 + 1] = -(src[k + 1] - 222 + (rnd() - .5) * 1.2) / 220 * 0.95;
        out[i * 3 + 2] = 0.16 * Math.cos(t * Math.PI * 2) + (rnd() - .5) * 0.03;
        resultT[i] = t;
      }
    } else {                                   // Fallback: steigende Kurve
      for (let i = 0; i < COUNT; i++) {
        const t = rnd(), x = t * 2 - 1, y = Math.pow(t, 2.2) * 1.6 - 0.8;
        out.set([x + (rnd() - .5) * 0.02, y + (rnd() - .5) * 0.02, (rnd() - .5) * 0.05], i * 3);
        resultT[i] = t;
      }
    }
    return out;
  }

  const shapes = words.map(wordShape);
  const IDX_SPHERE = shapes.length; shapes.push(qubitShape());
  const IDX_RESULT = shapes.length; shapes.push(resultShape());
  // Verlaufsparameter je Form (für die Licht-Pulse wie im Hero): Wörter links → rechts, Kugel rundherum, Logo entlang der Schleife
  const shapeT = shapes.map((sh, k) => {
    if (k === IDX_RESULT) return resultT;
    const t = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const x = sh[i * 3], y = sh[i * 3 + 1], z = sh[i * 3 + 2];
      t[i] = k === IDX_SPHERE ? Math.atan2(z, x) / (Math.PI * 2) + 0.5 : (x + 1) / 2;
    }
    return t;
  });

  /* ---------- Timeline: Keyframes über den Scroll-Fortschritt ---------- */
  // Schritt 1: Wörter gleichmäßig verteilt, Schritt 2: Kugel, Schritt 3: Logo
  const [b1, b2] = bounds;
  const keys = [];
  words.forEach((_, i) => keys.push({ p: (b1 - 0.05) * (i / Math.max(1, words.length - 1)), s: i, burst: 0.9 }));
  keys.push({ p: b1 + 0.06, s: IDX_SPHERE, burst: 0.5 });
  keys.push({ p: b2 - 0.04, s: IDX_SPHERE, burst: 0 });
  keys.push({ p: b2 + (1 - b2) * 0.3, s: IDX_RESULT, burst: 0.35 });
  keys.push({ p: 1 - (1 - b2) * 0.12, s: IDX_RESULT, burst: 0 });
  keys.push({ p: 1, s: 0, burst: 0.9 });           // zurück zum ersten Wort → nahtlose Schleife

  function stateAt(p) {
    if (p <= keys[0].p) return { a: keys[0].s, b: keys[0].s, t: 0, burst: 0 };
    for (let i = 0; i < keys.length - 1; i++) {
      const k0 = keys[i], k1 = keys[i + 1];
      if (p <= k1.p) {
        const raw = (p - k0.p) / (k1.p - k0.p);
        // Wort hält kurz, bevor es zerfällt
        const hold = k0.s < words.length ? 0.5 : 0;
        const t = Math.min(1, Math.max(0, (raw - hold) / (1 - hold)));
        return { a: k0.s, b: k1.s, t, burst: k1.burst };
      }
    }
    const last = keys[keys.length - 1].s;
    return { a: last, b: last, t: 0, burst: 0 };
  }

  /* ---------- Geometrie ---------- */
  const settings = {
    size: (isMobile ? opt('size-mobile', opt('size', 1.15) * 0.7) : opt('size', 1.15)), glow: opt('glow', 1.55),
    flow: reduced ? 0 : opt('flow', 0.95), pulse: opt('pulse', 1), shimmer: reduced ? 0 : opt('shimmer', 2.4),
    mouse: opt('mouse', 1.05), viscosity: opt('viscosity', 2.05), blend: opt('blend', 1)
  };
  const logoSrc = window.LOGO_PARTICLES_DATA;
  const aFrom = new Float32Array(COUNT * 3), aTo = new Float32Array(COUNT * 3), aScatter = new Float32Array(COUNT * 3);
  const aTFrom = new Float32Array(COUNT), aTTo = new Float32Array(COUNT);
  const aColor = new Float32Array(COUNT * 3), aRand = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    aScatter.set(sphere(1.4, 3.2), i * 3);
    if (logoSrc && logoSrc.length) {                 // Farben direkt aus dem Logo, wie im Hero
      const k6 = Math.floor(rnd() * (logoSrc.length / 6)) * 6;
      aColor.set([logoSrc[k6 + 2] / 255, logoSrc[k6 + 3] / 255, logoSrc[k6 + 4] / 255], i * 3);
    } else {
      const t = rnd(), c = t < 0.5 ? TINTS[0].clone().lerp(TINTS[1], t * 2) : TINTS[1].clone().lerp(TINTS[2], (t - 0.5) * 2);
      aColor.set([c.r, c.g, c.b], i * 3);
    }
    aRand.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  }
  aFrom.set(shapes[0]); aTo.set(shapes[0]); aTFrom.set(shapeT[0]); aTTo.set(shapeT[0]);
  const geo = new THREE.BufferGeometry();
  const fromAttr = new THREE.BufferAttribute(aFrom, 3), toAttr = new THREE.BufferAttribute(aTo, 3);
  const tFromAttr = new THREE.BufferAttribute(aTFrom, 1), tToAttr = new THREE.BufferAttribute(aTTo, 1);
  geo.setAttribute('position', fromAttr);
  geo.setAttribute('aTo', toAttr);
  geo.setAttribute('aTFrom', tFromAttr);
  geo.setAttribute('aTTo', tToAttr);
  geo.setAttribute('aScatter', new THREE.BufferAttribute(aScatter, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(aColor, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(aRand, 4));

  const uniforms = {
    uT: { value: 0 }, uBurst: { value: 0 }, uScale: { value: DPR }, uFit: { value: 1 },
    uSize: { value: settings.size }, uGlow: { value: settings.glow }, uJitter: { value: settings.shimmer },
    uFlowTime: { value: 0 }, uShimmerTime: { value: 0 }, uPulse: { value: settings.pulse }, uBlend: { value: settings.blend },
    uSpinA: { value: 0 }, uSpinB: { value: 0 }, uAng: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) }, uMouseB: { value: new THREE.Vector2(0, 0) }, uMousePresence: { value: 0 },
    uMouseAmt: { value: settings.mouse }, uAspect: { value: 1 }, uLayer: { value: 0 }
  };
  // Shader 1:1 an den Home-Hero angelehnt (Kern + Halo, Licht-Pulse, Flirren, Maus-Unschärfe, Nebel-Layer)
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: /* glsl */`
      attribute vec3 aTo; attribute vec3 aScatter; attribute vec3 aColor; attribute vec4 aRand; attribute float aTFrom; attribute float aTTo;
      uniform float uT, uBurst, uScale, uFit, uSize, uSpinA, uSpinB, uAng, uAspect, uMousePresence, uMouseAmt, uJitter, uFlowTime, uShimmerTime, uPulse, uBlend, uLayer;
      uniform vec2 uMouse, uMouseB;
      varying vec3 vColor; varying float vAlpha; varying float vPulse; varying float vBlur;
      vec3 spin(vec3 p, float on){
        if (on < 0.5) return p;
        float a = uAng, t = 0.38;
        p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
        p.yz = mat2(cos(t), -sin(t), sin(t), cos(t)) * p.yz;
        return p;
      }
      void main(){
        vec3 a = spin(position, uSpinA), b = spin(aTo, uSpinB);
        float m = smoothstep(aRand.z * 0.35, aRand.z * 0.35 + 0.65, uT);   // gestaffelt wie der Kryostat-Morph
        vec3 p = mix(a, b, m);
        float burst = sin(3.14159 * m) * uBurst * (0.55 + 0.45 * aRand.w);
        p = mix(p, aScatter, burst * 0.6);
        float ph = aRand.y * 6.2831;
        p += 0.0045 * uJitter * vec3(sin(uShimmerTime*1.7+ph), cos(uShimmerTime*1.3+ph*1.7), sin(uShimmerTime*1.1+ph*2.3));
        p *= uFit;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec4 clip = projectionMatrix * mv;

        // Maus: lokale "Unschärfe" wie im Hero, zäh nachziehend
        vec2 ndc = clip.xy / clip.w;
        vec2 mm = mix(uMouse, uMouseB, aRand.y);
        vec2 dir = (ndc - mm) * vec2(uAspect, 1.0);
        float dist = length(dir);
        float push = exp(-dist*dist / 0.03) * uMouseAmt * uMousePresence * (1.0 - burst);
        float bl = push * uBlend;
        vec2 nd = normalize(dir + 1e-5);
        mv.xy += nd * push * 0.12 * (0.6 + aRand.x) * (1.0 - 0.45 * min(uBlend, 1.0));
        mv.xy += vec2(-nd.y, nd.x) * bl * 0.07 * (aRand.z - 0.35);
        mv.z += push * 0.15 * (aRand.y - 0.5);
        gl_Position = projectionMatrix * mv;

        // Licht-Pulse entlang der Form
        float tt = mix(aTFrom, aTTo, m);
        float f1 = fract(tt - uFlowTime); float g1 = exp(-pow(min(f1, 1.0-f1), 2.0) / 0.0016);
        float f2 = fract(tt - uFlowTime - 0.5); float g2 = exp(-pow(min(f2, 1.0-f2), 2.0) / 0.0016);
        vPulse = max(g1, g2) * (1.0 - burst) * uPulse;

        float big = step(0.985, aRand.x);
        float s = mix(1.0, 2.0, pow(aRand.x, 5.0)) + big * 2.5;
        s *= 1.0 + vPulse * 0.9 + push * 1.5 + bl * 2.2;
        vBlur = clamp(bl, 0.0, 1.0);
        s *= mix(1.0, 0.8, burst);
        if (uLayer > 0.5) s = 26.0 * (0.6 + aRand.x) * (1.0 - burst);
        gl_PointSize = uSize * s * uScale * (3.6 / -mv.z);
        vColor = aColor;
        vAlpha = mix(1.0, 0.75, burst) * (0.8 + 0.2 * sin(uShimmerTime * (0.6 + aRand.z) + ph) * min(uJitter, 1.5)) / (1.0 + bl * 2.2);
      }`,
    fragmentShader: /* glsl */`
      uniform float uGlow, uLayer;
      varying vec3 vColor; varying float vAlpha; varying float vPulse; varying float vBlur;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        vec3 c = clamp(mix(vec3(dot(vColor, vec3(0.299,0.587,0.114))), vColor, 1.55), 0.0, 1.0);
        if (uLayer > 0.5) {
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
  const glowMat = mat.clone();
  glowMat.uniforms = { ...uniforms, uLayer: { value: 1 } };
  const glowGeo = geo.clone(); glowGeo.setDrawRange(0, Math.floor(COUNT * 0.12));
  // Nebel-Layer teilt sich die Attribute mit den Partikeln (Updates beim Formwechsel greifen für beide)
  ['position', 'aTo', 'aTFrom', 'aTTo'].forEach((n) => glowGeo.setAttribute(n, geo.getAttribute(n)));
  group.add(new THREE.Points(glowGeo, glowMat));
  group.add(new THREE.Points(geo, mat));
  scene.add(group);

  /* ---------- Sternenfeld wie im Hero ---------- */
  const starTints = [[.71, .96, .63], [.44, .89, .84], [.44, .58, .86], [1, 1, 1], [1, 1, 1]];
  const sPos = new Float32Array(STARS * 3), sCol = new Float32Array(STARS * 3), sR = new Float32Array(STARS);
  for (let i = 0; i < STARS; i++) { sPos.set(sphere(4, 14), i * 3); sCol.set(starTints[Math.floor(rnd() * starTints.length)], i * 3); sR[i] = rnd(); }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('aColor', new THREE.BufferAttribute(sCol, 3));
  sGeo.setAttribute('aR', new THREE.BufferAttribute(sR, 1));
  const starU = { uTime: { value: 0 }, uScale: uniforms.uScale };
  scene.add(new THREE.Points(sGeo, new THREE.ShaderMaterial({
    uniforms: starU, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `attribute vec3 aColor; attribute float aR; uniform float uTime,uScale; varying vec3 vC; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.0 + pow(aR,8.)*3.0) * uScale * (6.0 / -mv.z);
        vC = aColor; vA = (0.25 + 0.5*aR) * (0.6 + 0.4*sin(uTime*(0.5+aR*1.5)+aR*40.)); }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main(){ float r = length(gl_PointCoord-.5)*2.; if(r>1.)discard; vec3 o = vC*exp(-r*r*5.)*vA; gl_FragColor = vec4(o, max(o.r,max(o.g,o.b))); }`
  })));

  /* ---------- Größe ---------- */
  function resize() {
    const w = slot.clientWidth, h = slot.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    uniforms.uAspect.value = w / h;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    uniforms.uFit.value = Math.min(1, (halfW * 0.88) / 1.15, (halfH * 0.84) / 1.15);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(slot);
  addEventListener('resize', resize);
  resize();

  /* ---------- Maus + Ziehen (wie Hero) ---------- */
  const mouseTarget = new THREE.Vector2(0, 0);
  const rot = { x: 0, y: 0, tx: 0, ty: 0 };
  let mouseIn = 0, dragging = false, lastX = 0, lastY = 0;
  slot.style.touchAction = 'pan-y';
  addEventListener('pointermove', (e) => {
    const r = slot.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (inside) mouseTarget.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    mouseIn = inside && e.pointerType === 'mouse' ? 1 : 0;
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
    rot.ty += dx * 0.005; rot.tx += (e.pointerType === 'mouse' ? dy : 0) * 0.005;
  }, { passive: true });
  slot.addEventListener('pointerdown', (e) => { if (e.button > 0) return; dragging = true; lastX = e.clientX; lastY = e.clientY; });
  addEventListener('pointerup', () => { dragging = false; });
  addEventListener('pointercancel', () => { dragging = false; });
  document.addEventListener('mouseleave', () => { mouseIn = 0; });

  /* ---------- Loop ---------- */
  let inView = false, raf = null, lastPair = '';
  new IntersectionObserver(([e]) => {
    const was = inView;
    inView = e.isIntersecting;
    if (inView && !was) { last = performance.now(); }
    if (inView && !raf) raf = requestAnimationFrame(frame);
  }, { threshold: 0.25 }).observe(root);

  let last = performance.now();
  function frame(now) {
    if (!inView) { raf = null; return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!document.hidden) clock = (clock + dt) % TOTAL;
    const smooth = clock / TOTAL;

    const st = stateAt(smooth);
    const pair = st.a + '>' + st.b;
    if (pair !== lastPair) {
      aFrom.set(shapes[st.a]); aTo.set(shapes[st.b]); aTFrom.set(shapeT[st.a]); aTTo.set(shapeT[st.b]);
      fromAttr.needsUpdate = true; toAttr.needsUpdate = true; tFromAttr.needsUpdate = true; tToAttr.needsUpdate = true;
      lastPair = pair;
    }
    uniforms.uT.value = st.t;
    uniforms.uBurst.value = reduced ? 0 : st.burst;
    uniforms.uSpinA.value = st.a === IDX_SPHERE ? 1 : 0;
    uniforms.uSpinB.value = st.b === IDX_SPHERE ? 1 : 0;
    starU.uTime.value = now / 1000;
    uniforms.uFlowTime.value += dt * 0.09 * settings.flow;
    uniforms.uShimmerTime.value += dt;
    uniforms.uAng.value += reduced ? 0 : dt * 0.35;
    // zähes Nachziehen (bildratenunabhängig), wie im Hero
    const k = (rate) => 1 - Math.exp(-dt * rate / (0.25 + settings.viscosity));
    uniforms.uMouse.value.lerp(mouseTarget, k(3.0));
    uniforms.uMouseB.value.lerp(mouseTarget, k(1.1));
    uniforms.uMousePresence.value += (mouseIn - uniforms.uMousePresence.value) * k(1.5);
    rot.x += (rot.tx - rot.x) * k(2.6); rot.y += (rot.ty - rot.y) * k(2.6);
    if (!dragging) { rot.tx += -rot.tx * (1 - Math.exp(-dt * 0.35)); rot.ty += -rot.ty * (1 - Math.exp(-dt * 0.25)); }
    group.rotation.set(rot.x, rot.y, 0);

    // Text + Indikator
    const step = smooth < b1 ? 0 : smooth < b2 ? 1 : 2;
    setStep(step);
    if (segs.length) {
      const ranges = [[0, b1], [b1, b2], [b2, 1]];
      segs.forEach((f, i) => {
        const [s0, s1] = ranges[i];
        const v = Math.min(1, Math.max(0, (smooth - s0) / (s1 - s0)));
        f.style.transform = 'scaleX(' + v.toFixed(3) + ')';
      });
    }
    renderer.render(scene, camera);
  }

  setStep(0);
  // erster Frame auch ohne Scroll
  raf = requestAnimationFrame(frame);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
