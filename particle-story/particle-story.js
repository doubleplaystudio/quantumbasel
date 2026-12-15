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
     data-ps-count / data-ps-count-mobile  Partikelanzahl (Default 9000 / 5000)
     data-ps-size                          Partikelgröße (Default 1)
     data-ps-glow                          Helligkeit (Default 1)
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

  const COUNT = Math.round(isMobile ? opt('count-mobile', 5000) : opt('count', 9000));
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

  function resultShape() {
    const out = new Float32Array(COUNT * 3);
    const src = window.LOGO_PARTICLES_DATA;
    if (src && src.length) {
      const SN = src.length / 6;
      for (let i = 0; i < COUNT; i++) {
        const k = Math.floor(rnd() * SN) * 6, t = src[k + 5] / 999;
        out[i * 3] = (src[k] - 220 + (rnd() - .5) * 1.2) / 220 * 0.95;
        out[i * 3 + 1] = -(src[k + 1] - 222 + (rnd() - .5) * 1.2) / 220 * 0.95;
        out[i * 3 + 2] = 0.16 * Math.cos(t * Math.PI * 2) + (rnd() - .5) * 0.03;
      }
    } else {                                   // Fallback: steigende Kurve
      for (let i = 0; i < COUNT; i++) {
        const t = rnd(), x = t * 2 - 1, y = Math.pow(t, 2.2) * 1.6 - 0.8;
        out.set([x + (rnd() - .5) * 0.02, y + (rnd() - .5) * 0.02, (rnd() - .5) * 0.05], i * 3);
      }
    }
    return out;
  }

  const shapes = words.map(wordShape);
  const IDX_SPHERE = shapes.length; shapes.push(qubitShape());
  const IDX_RESULT = shapes.length; shapes.push(resultShape());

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
  const aFrom = new Float32Array(COUNT * 3), aTo = new Float32Array(COUNT * 3), aScatter = new Float32Array(COUNT * 3);
  const aColor = new Float32Array(COUNT * 3), aRand = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    aScatter.set(sphere(1.4, 3.2), i * 3);
    const t = rnd(), c = t < 0.5 ? TINTS[0].clone().lerp(TINTS[1], t * 2) : TINTS[1].clone().lerp(TINTS[2], (t - 0.5) * 2);
    aColor.set([c.r, c.g, c.b], i * 3);
    aRand.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  }
  aFrom.set(shapes[0]); aTo.set(shapes[0]);
  const geo = new THREE.BufferGeometry();
  const fromAttr = new THREE.BufferAttribute(aFrom, 3), toAttr = new THREE.BufferAttribute(aTo, 3);
  geo.setAttribute('position', fromAttr);
  geo.setAttribute('aTo', toAttr);
  geo.setAttribute('aScatter', new THREE.BufferAttribute(aScatter, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(aColor, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(aRand, 4));

  const uniforms = {
    uT: { value: 0 }, uBurst: { value: 0 }, uTime: { value: 0 }, uScale: { value: DPR }, uFit: { value: 1 },
    uSize: { value: opt('size', 1) * (isMobile ? 0.8 : 1) }, uGlow: { value: opt('glow', 1) },
    uSpinA: { value: 0 }, uSpinB: { value: 0 }, uAng: { value: 0 },
    uMouse: { value: new THREE.Vector2(9, 9) }, uAspect: { value: 1 }, uMousePresence: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec3 aTo; attribute vec3 aScatter; attribute vec3 aColor; attribute vec4 aRand;
      uniform float uT, uBurst, uTime, uScale, uFit, uSize, uSpinA, uSpinB, uAng, uAspect, uMousePresence;
      uniform vec2 uMouse;
      varying vec3 vColor; varying float vAlpha;
      vec3 spin(vec3 p, float on){
        if (on < 0.5) return p;
        float a = uAng, t = 0.38;
        p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;      // um die Hochachse
        p.yz = mat2(cos(t), -sin(t), sin(t), cos(t)) * p.yz;      // leicht gekippt
        return p;
      }
      void main(){
        vec3 a = spin(position, uSpinA), b = spin(aTo, uSpinB);
        float m = smoothstep(aRand.z * 0.4, aRand.z * 0.4 + 0.6, uT);   // gestaffelt, fließt statt zu springen
        vec3 p = mix(a, b, m);
        // Zerfall in der Mitte des Übergangs (Hype: Wörter explodieren kurz)
        float burst = sin(3.14159 * m) * uBurst * (0.55 + 0.45 * aRand.w);
        p = mix(p, aScatter, burst * 0.6);
        float ph = aRand.y * 6.2831;
        p += 0.006 * vec3(sin(uTime * 1.7 + ph), cos(uTime * 1.3 + ph * 1.7), sin(uTime * 1.1 + ph * 2.3));
        p *= uFit;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec4 clip = projectionMatrix * mv;
        vec2 ndc = clip.xy / clip.w;
        vec2 dir = (ndc - uMouse) * vec2(uAspect, 1.0);
        float push = exp(-dot(dir, dir) / 0.025) * uMousePresence;
        mv.xy += normalize(dir + 1e-5) * push * 0.1 * (0.6 + aRand.x);
        gl_Position = projectionMatrix * mv;
        float big = step(0.985, aRand.x);
        float s = mix(1.0, 2.0, pow(aRand.x, 5.0)) + big * 2.2;
        s *= 1.0 + burst * 0.6 + push;
        gl_PointSize = uSize * s * uScale * (6.5 / -mv.z);
        vColor = aColor;
        vAlpha = (0.8 + 0.2 * sin(uTime * (0.6 + aRand.z) + ph)) * (1.0 - burst * 0.35);
      }`,
    fragmentShader: /* glsl */`
      uniform float uGlow;
      varying vec3 vColor; varying float vAlpha;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        vec3 c = clamp(mix(vec3(dot(vColor, vec3(0.299,0.587,0.114))), vColor, 1.5), 0.0, 1.0);
        float core = exp(-r * r * 7.0), halo = exp(-r * r * 2.2) * 0.35;
        vec3 o = mix(c, vec3(1.0), 0.1) * (core + halo) * vAlpha * uGlow * 1.5;
        gl_FragColor = vec4(o, max(o.r, max(o.g, o.b)));
      }`
  });
  scene.add(new THREE.Points(geo, mat));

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

  /* ---------- Maus (nur Desktop) ---------- */
  let mTarget = 0;
  if (!isMobile) {
    slot.addEventListener('pointermove', (e) => {
      const r = slot.getBoundingClientRect();
      uniforms.uMouse.value.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
      mTarget = 1;
    });
    slot.addEventListener('pointerleave', () => { mTarget = 0; });
  }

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
      aFrom.set(shapes[st.a]); aTo.set(shapes[st.b]);
      fromAttr.needsUpdate = true; toAttr.needsUpdate = true;
      lastPair = pair;
    }
    uniforms.uT.value = st.t;
    uniforms.uBurst.value = reduced ? 0 : st.burst;
    uniforms.uSpinA.value = st.a === IDX_SPHERE ? 1 : 0;
    uniforms.uSpinB.value = st.b === IDX_SPHERE ? 1 : 0;
    uniforms.uTime.value = now / 1000;
    uniforms.uAng.value += reduced ? 0 : dt * 0.35;
    uniforms.uMousePresence.value += (mTarget - uniforms.uMousePresence.value) * (1 - Math.exp(-dt * 5));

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
