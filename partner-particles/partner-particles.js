/* =====================================================
   Partner Particles – Logo-Slider aus Partikeln

   In der Mitte steht ein Logo, links und rechts liegen die
   Nachbarn als Partikelhaufen. Alle paar Sekunden rückt alles
   eine Stelle weiter: der rechte Haufen wandert in die Mitte
   und formt sein Logo, das mittlere zerfällt nach links zum
   Haufen, der linke Haufen verschwindet, rechts kommt der
   nächste nach. So sieht man auf einen Blick, dass es mehrere
   Partner sind.

   Optik und Verhalten wie der Home-Hero (Kern + Halo, Nebel,
   Licht-Pulse, Flirren, Sternenfeld, Maus-Unschärfe, Ziehen).

   Struktur (Attribute, Klassen frei):
     [data-partner-particles]    Section / Wrapper
       [data-pp-canvas]          leerer Div mit Höhe, bekommt das Canvas
       img[data-pp-logo]         Logos (SVG/PNG/WebP), z. B. aus dem CMS;
                                 werden ausgeblendet und in Partikel übersetzt,
                                 alt-Text = Name (für Label + Screenreader)
       [data-pp-name]            optional: zeigt den Namen des aktuellen Logos
       [data-pp-indicator]       optional: leerer Div, bekommt einen Balken je Logo
                                 (Fortschritt, Klick springt zum Logo)

   Optionen (auf [data-partner-particles]):
     data-pp-hold="3.5"          Sekunden, die ein Logo in der Mitte steht
     data-pp-morph="1.6"         Sekunden für das Weiterrücken
     data-pp-spacing="2.3"       Abstand der Haufen zur Mitte (Logo-Breite = 2)
     data-pp-heap="0.35"         Helligkeit der Haufen (0–1)
     data-pp-color="brand"       brand = Verlaufsfarben (Default), logo = Originalfarben
     data-pp-count / data-pp-count-mobile   sichtbare Partikel gesamt (Default 18000 / 9000)
     data-pp-size, -glow, -flow, -pulse, -shimmer, -mouse, -viscosity, -blend
                                 wie beim Hero (gleiche Defaults)

   Die Logo-Dateien müssen per CORS lesbar sein (Webflow-Assets sind es).
   Weißer Hintergrund in PNGs wird ignoriert.
   ===================================================== */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const CSS = `
[data-pp-canvas]{position:relative}
[data-pp-canvas]>canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;-webkit-mask-image:linear-gradient(to right,transparent,#000 9%,#000 91%,transparent);mask-image:linear-gradient(to right,transparent,#000 9%,#000 91%,transparent)}
img[data-pp-logo]{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;opacity:0}
[data-pp-name]{transition:opacity .4s ease}
[data-pp-name].is-out{opacity:0}
[data-pp-indicator]{display:flex;gap:.375rem;width:100%;max-width:10rem}
.pp-seg{flex:1;height:2px;box-sizing:content-box;padding:.5rem 0;cursor:pointer;background:var(--pp-track,rgba(255,255,255,.18));background-clip:content-box}
.pp-seg>i{display:block;height:100%;border-radius:2px;background:var(--pp-fill,#fff);transform:scaleX(0);transform-origin:left center}
`;

const TINTS = ['#b6f5a0', '#6fe3d6', '#6f95dc'].map((h) => new THREE.Color(h));

function init() {
  const roots = document.querySelectorAll('[data-partner-particles]');
  if (!roots.length) return;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  roots.forEach((root) => setup(root));
}

function loadImage(src) {
  return new Promise((resolve) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = src;
  });
}

async function setup(root) {
  const slot = root.querySelector('[data-pp-canvas]');
  const imgs = Array.from(root.querySelectorAll('img[data-pp-logo]'));
  const nameEl = root.querySelector('[data-pp-name]');
  const indicator = root.querySelector('[data-pp-indicator]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = matchMedia('(max-width: 767px)').matches;
  const opt = (k, d) => { const v = parseFloat(root.getAttribute('data-pp-' + k)); return isFinite(v) ? v : d; };
  const HOLD = opt('hold', 3.5), MORPH = opt('morph', 1.6), SLOT = HOLD + MORPH;
  const SP = opt('spacing', 2.3), HEAP = Math.min(1, Math.max(0, opt('heap', 0.35)));
  const colorMode = (root.getAttribute('data-pp-color') || 'brand').trim();
  if (!slot || !imgs.length) return;
  if (nameEl) { nameEl.setAttribute('aria-live', 'polite'); }

  /* ---------- WebGL ---------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    root.classList.add('pp-no-webgl');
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



  // 4 Gruppen à G Partikel: links, Mitte, rechts, eine wartet unsichtbar
  const G = Math.round((isMobile ? opt('count-mobile', 9000) : opt('count', 18000)) / 3);
  const GROUPS = 4, COUNT = G * GROUPS;
  const STARS = isMobile ? 400 : 900;
  const rnd = (() => { let s = 4242; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const sphere = (r0, r1) => {
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = r0 + (r1 - r0) * Math.cbrt(rnd()), s = Math.sqrt(1 - u * u);
    return [r * s * Math.cos(th), r * s * Math.sin(th), r * u];
  };

  /* ---------- Logos abtasten → Punktwolken ---------- */
  // Jedes Logo wird in eine Box 2.0 × 0.8 eingepasst (breite Wortmarken und
  // kompakte Bildmarken wirken dadurch ähnlich groß).
  const BOX_W = 2.0, BOX_H = 0.8;
  async function sample(img) {
    const im = await loadImage(img.currentSrc || img.src);
    if (!im) return null;
    const iw = im.naturalWidth || 800, ih = im.naturalHeight || 300;
    const S = 900 / Math.max(iw, ih);
    const W = Math.max(8, Math.round(iw * S)), H = Math.max(8, Math.round(ih * S));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, W, H);
    let d;
    try { d = g.getImageData(0, 0, W, H).data; } catch (e) { console.warn('[partner-particles] Logo nicht lesbar (CORS):', img.src); return null; }
    const px = [], col = [];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      const k = (y * W + x) * 4, a = d[k + 3];
      if (a < 120) continue;
      const lum = (d[k] * 0.299 + d[k + 1] * 0.587 + d[k + 2] * 0.114) / 255;
      if (lum > 0.93) continue;                            // weißer Hintergrund
      px.push(x, y); col.push(d[k] / 255, d[k + 1] / 255, d[k + 2] / 255);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const n = px.length / 2;
    if (n < 50) return null;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, sc = Math.min(BOX_W / bw, BOX_H / bh);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const pos = new Float32Array(G * 3), t = new Float32Array(G), cc = new Float32Array(G * 3);
    for (let i = 0; i < G; i++) {
      const j = Math.floor(rnd() * n);
      const x = (px[j * 2] - cx + (rnd() - .5)) * sc, y = -(px[j * 2 + 1] - cy + (rnd() - .5)) * sc;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = (rnd() - .5) * 0.05;
      t[i] = (x / BOX_W) + 0.5;
      // Originalfarben aufhellen, damit dunkle Logos auf Schwarz sichtbar bleiben
      const r = col[j * 3], gg = col[j * 3 + 1], b = col[j * 3 + 2], mx = Math.max(r, gg, b, 0.001);
      const lift = Math.max(1, 0.75 / mx);
      cc.set([Math.min(1, r * lift + 0.08), Math.min(1, gg * lift + 0.08), Math.min(1, b * lift + 0.08)], i * 3);
    }
    return { pos, t, col: cc, name: img.getAttribute('alt') || '' };
  }
  try { await document.fonts.ready; } catch (_) {}
  const logos = (await Promise.all(imgs.map(sample))).filter(Boolean);
  if (!logos.length) { root.classList.add('pp-no-logos'); return; }
  const shapes = logos.map((l) => l.pos), shapeT = logos.map((l) => l.t), shapeCol = logos.map((l) => l.col);
  const N = logos.length;
  const mod = (a, n) => ((a % n) + n) % n;

  // Partikelhaufen: weiche Wolke, je Logo leicht anders (eigene Zufallsform)
  const heaps = logos.map(() => {
    const h = new Float32Array(G * 3);
    const sx = 0.46 + rnd() * 0.08, sy = 0.32 + rnd() * 0.06;
    for (let i = 0; i < G; i++) {
      // Gauß-Verteilung (Box-Muller), dichter Kern, ausfransender Rand
      const u = Math.max(1e-6, rnd()), v = rnd(), r = Math.sqrt(-2 * Math.log(u)) * 0.5, a = v * Math.PI * 2;
      h[i * 3] = Math.cos(a) * r * sx; h[i * 3 + 1] = Math.sin(a) * r * sy; h[i * 3 + 2] = (rnd() - .5) * 0.25;
    }
    return h;
  });

  /* ---------- Name + Indikator ---------- */
  let segs = [];
  if (indicator && N > 1) {
    indicator.innerHTML = '';
    segs = logos.map((l, i) => {
      const s = document.createElement('span'); s.className = 'pp-seg';
      s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0'); s.setAttribute('aria-label', l.name || ('Logo ' + (i + 1)));
      const f = document.createElement('i'); s.appendChild(f); indicator.appendChild(s);
      const go = () => jump(i);
      s.addEventListener('click', go);
      s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      return f;
    });
  }
  let shownName = -1;
  function setName(i) {
    if (!nameEl || i === shownName) return;
    shownName = i;
    nameEl.classList.add('is-out');
    setTimeout(() => { nameEl.textContent = logos[i].name; nameEl.classList.remove('is-out'); }, 250);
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

  const aColTo = new Float32Array(COUNT * 3);
  aColTo.set(aColor);
  const brandCol = aColor.slice();                         // Verlaufsfarben (Modus brand)
  const aVisFrom = new Float32Array(COUNT), aVisTo = new Float32Array(COUNT);
  const geo = new THREE.BufferGeometry();
  const fromAttr = new THREE.BufferAttribute(aFrom, 3), toAttr = new THREE.BufferAttribute(aTo, 3);
  const tFromAttr = new THREE.BufferAttribute(aTFrom, 1), tToAttr = new THREE.BufferAttribute(aTTo, 1);
  geo.setAttribute('position', fromAttr);
  geo.setAttribute('aTo', toAttr);
  geo.setAttribute('aTFrom', tFromAttr);
  geo.setAttribute('aTTo', tToAttr);
  geo.setAttribute('aScatter', new THREE.BufferAttribute(aScatter, 3));
  const colAttr = new THREE.BufferAttribute(aColor, 3), colToAttr = new THREE.BufferAttribute(aColTo, 3);
  geo.setAttribute('aColor', colAttr);
  geo.setAttribute('aColTo', colToAttr);
  geo.setAttribute('aRand', new THREE.BufferAttribute(aRand, 4));
  const visFromAttr = new THREE.BufferAttribute(aVisFrom, 1), visToAttr = new THREE.BufferAttribute(aVisTo, 1);
  geo.setAttribute('aVisFrom', visFromAttr);
  geo.setAttribute('aVisTo', visToAttr);

  const uniforms = {
    uT: { value: 0 }, uBurst: { value: 0 }, uScale: { value: DPR }, uFit: { value: 1 },
    uSize: { value: settings.size }, uGlow: { value: settings.glow }, uJitter: { value: settings.shimmer },
    uFlowTime: { value: 0 }, uShimmerTime: { value: 0 }, uPulse: { value: settings.pulse }, uBlend: { value: settings.blend },
    uSpinA: { value: 0 }, uSpinB: { value: 0 }, uAng: { value: 0 }, uTilt: { value: 0.38 }, uBackFade: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) }, uMouseB: { value: new THREE.Vector2(0, 0) }, uMousePresence: { value: 0 },
    uMouseAmt: { value: settings.mouse }, uAspect: { value: 1 }, uLayer: { value: 0 }
  };
  // Shader 1:1 an den Home-Hero angelehnt (Kern + Halo, Licht-Pulse, Flirren, Maus-Unschärfe, Nebel-Layer)
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: /* glsl */`
      attribute vec3 aTo; attribute vec3 aScatter; attribute vec3 aColor; attribute vec3 aColTo; attribute vec4 aRand; attribute float aVisFrom; attribute float aVisTo; attribute float aTFrom; attribute float aTTo;
      uniform float uT, uBurst, uScale, uFit, uSize, uSpinA, uSpinB, uAng, uTilt, uBackFade, uAspect, uMousePresence, uMouseAmt, uJitter, uFlowTime, uShimmerTime, uPulse, uBlend, uLayer;
      uniform vec2 uMouse, uMouseB;
      varying vec3 vColor; varying float vAlpha; varying float vPulse; varying float vBlur;
      vec3 spin(vec3 p, float on){
        if (on < 0.5) return p;
        float a = uAng, t = uTilt;
        p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
        p.yz = mat2(cos(t), -sin(t), sin(t), cos(t)) * p.yz;
        return p;
      }
      void main(){
        vec3 a = spin(position, uSpinA), b = spin(aTo, uSpinB);
        float m = smoothstep(aRand.z * 0.35, aRand.z * 0.35 + 0.65, uT);   // gestaffelt wie der Kryostat-Morph
        vec3 p = mix(a, b, m);
        // Globus: Rückseite ausblenden, damit die Kontinente lesbar bleiben
        float spinW = mix(uSpinA, uSpinB, m) * uBackFade;
        float front = mix(1.0, mix(0.06, 1.0, smoothstep(-0.15, 0.3, p.z / 0.82)), spinW);
        float burst = sin(3.14159 * m) * uBurst * (0.55 + 0.45 * aRand.w);
        p += aScatter * 0.12 * burst;
        float vis = mix(aVisFrom, aVisTo, m);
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
        s *= mix(0.55, 1.0, front) * mix(0.4, 1.0, vis);
        if (uLayer > 0.5) s = 26.0 * (0.6 + aRand.x) * (1.0 - burst) * front * mix(1.0, 0.5, spinW);
        gl_PointSize = uSize * s * uScale * (3.6 / -mv.z);
        vColor = mix(aColor, aColTo, m);
        vAlpha = vis * front * mix(1.0, 0.75, burst) * (0.8 + 0.2 * sin(uShimmerTime * (0.6 + aRand.z) + ph) * min(uJitter, 1.5)) / (1.0 + bl * 2.2);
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
  const glowGeo = geo.clone();
  // Nebel aus 12 % jeder Gruppe (nicht nur der ersten), damit alle Logos gleich leuchten
  const gIdx = []; for (let g = 0; g < GROUPS; g++) for (let i = 0; i < Math.floor(G * 0.12); i++) gIdx.push(g * G + i);
  glowGeo.setIndex(gIdx);
  // Nebel-Layer teilt sich die Attribute mit den Partikeln (Updates beim Formwechsel greifen für beide)
  ['position', 'aTo', 'aTFrom', 'aTTo', 'aColor', 'aColTo', 'aVisFrom', 'aVisTo'].forEach((n) => glowGeo.setAttribute(n, geo.getAttribute(n)));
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
    // Desktop: Mitte + beide Haufen passen hinein; schmal (Mobile): Haufen ragen halb aus dem Bild
    const extent = halfW / halfH < 1.6 ? SP * 0.92 : SP + 0.45;
    uniforms.uFit.value = Math.min(1.25, (halfW * 0.96) / extent, (halfH * 0.8) / (BOX_H / 2));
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

  /* ---------- Slider-Logik ----------
     Logo L (fortlaufende Zahl, Logo-Index = L mod N) liegt in Gruppe L mod 4.
     Bei Position c gilt je Gruppe die Rolle L − c:
       −1 Haufen links · 0 Logo Mitte · 1 Haufen rechts · 2 wartet unsichtbar rechts
     Beim Weiterrücken wandert der linke Haufen nach links aus dem Bild und wird
     danach unsichtbar nach rechts gesetzt – als neuer Wartender. */
  const groupLogo = new Array(GROUPS).fill(null), groupRole = new Array(GROUPS).fill(null);
  const pendingWrap = new Array(GROUPS).fill(false);
  let cur = 0, phase = 'hold', ptime = 0;

  function fillTarget(g, L, role, out, tOut, colOut, visOut) {
    const li = mod(L, N), o = g * G;
    const x = role === 0 ? 0 : role === -1 ? -SP : role === 1 ? SP : role === -2 ? -SP * 1.7 : SP * 1.7;
    const src = role === 0 ? shapes[li] : heaps[li];
    for (let i = 0; i < G; i++) {
      out[(o + i) * 3] = src[i * 3] + x; out[(o + i) * 3 + 1] = src[i * 3 + 1]; out[(o + i) * 3 + 2] = src[i * 3 + 2];
    }
    tOut.set(shapeT[li], o);
    if (colorMode === 'logo') colOut.set(shapeCol[li], o * 3); else colOut.set(brandCol.subarray(o * 3, (o + G) * 3), o * 3);
    visOut.fill(role === 0 ? 1 : (role === 1 || role === -1) ? HEAP : 0, o, o + G);
  }

  function layout(c, animate) {
    const t = uniforms.uT.value;
    if (animate) {                         // aktuellen Stand als Start übernehmen (auch mitten im Morph)
      for (let k = 0; k < aFrom.length; k++) aFrom[k] += (aTo[k] - aFrom[k]) * t;
      for (let k = 0; k < aTFrom.length; k++) aTFrom[k] += (aTTo[k] - aTFrom[k]) * t;
      for (let k = 0; k < aColor.length; k++) aColor[k] += (aColTo[k] - aColor[k]) * t;
      for (let k = 0; k < aVisFrom.length; k++) aVisFrom[k] += (aVisTo[k] - aVisFrom[k]) * t;
    }
    for (let g = 0; g < GROUPS; g++) {
      let L = c - 1; while (mod(L, GROUPS) !== g) L++;
      const role = L - c;
      if (animate && groupRole[g] === -1 && groupLogo[g] !== L) {
        // linker Haufen verlässt das Bild nach links, danach Neustart rechts
        fillTarget(g, groupLogo[g], -2, aTo, aTTo, aColTo, aVisTo);
        pendingWrap[g] = true;
      } else {
        fillTarget(g, L, role, aTo, aTTo, aColTo, aVisTo);
        pendingWrap[g] = false;
      }
      if (!animate) {
        fillTarget(g, L, role, aFrom, aTFrom, aColor, aVisFrom);
      }
      groupLogo[g] = L; groupRole[g] = role;
    }
    [fromAttr, toAttr, tFromAttr, tToAttr, colAttr, colToAttr, visFromAttr, visToAttr].forEach((a) => (a.needsUpdate = true));
    uniforms.uT.value = animate ? 0 : 1;
    cur = c;
  }

  function finishMorph() {
    for (let g = 0; g < GROUPS; g++) {
      if (!pendingWrap[g]) continue;
      pendingWrap[g] = false;
      fillTarget(g, groupLogo[g], groupRole[g], aTo, aTTo, aColTo, aVisTo);   // unsichtbar rechts
    }
    aFrom.set(aTo); aTFrom.set(aTTo); aColor.set(aColTo); aVisFrom.set(aVisTo);
    [fromAttr, toAttr, tFromAttr, tToAttr, colAttr, colToAttr, visFromAttr, visToAttr].forEach((a) => (a.needsUpdate = true));
    uniforms.uT.value = 1;
  }

  function step(c) { layout(c, true); phase = 'morph'; ptime = 0; setName(mod(c, N)); }
  function jump(i) {
    const now = mod(cur, N);
    if (i === now) return;
    const fwd = mod(i - now, N);
    step(cur + fwd);
  }

  layout(0, false);
  setName(0);

  /* ---------- Loop ---------- */
  let inView = false, raf = null;
  new IntersectionObserver(([e]) => {
    const was = inView;
    inView = e.isIntersecting;
    if (inView && !was) last = performance.now();
    if (inView && !raf) raf = requestAnimationFrame(frame);
  }, { threshold: 0.2 }).observe(root);

  let last = performance.now();
  function frame(now) {
    if (!inView) { raf = null; return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    if (!document.hidden && N > 1) {
      ptime += dt;
      if (phase === 'hold' && ptime >= HOLD) step(cur + 1);
      else if (phase === 'morph') {
        uniforms.uT.value = Math.min(1, ptime / MORPH);
        if (ptime >= MORPH) { finishMorph(); phase = 'hold'; ptime = 0; }
      }
    }
    uniforms.uBurst.value = reduced ? 0 : 0.5;
    starU.uTime.value = now / 1000;
    uniforms.uFlowTime.value += dt * 0.09 * settings.flow;
    uniforms.uShimmerTime.value += dt;
    const k = (rate) => 1 - Math.exp(-dt * rate / (0.25 + settings.viscosity));
    uniforms.uMouse.value.lerp(mouseTarget, k(3.0));
    uniforms.uMouseB.value.lerp(mouseTarget, k(1.1));
    uniforms.uMousePresence.value += (mouseIn - uniforms.uMousePresence.value) * k(1.5);
    rot.x += (rot.tx - rot.x) * k(2.6); rot.y += (rot.ty - rot.y) * k(2.6);
    if (!dragging) { rot.tx += -rot.tx * (1 - Math.exp(-dt * 0.35)); rot.ty += -rot.ty * (1 - Math.exp(-dt * 0.25)); }
    group.rotation.set(rot.x, rot.y, 0);

    const ci = mod(cur, N);
    segs.forEach((f, i) => {
      const v = i === ci ? (phase === 'hold' ? Math.min(1, ptime / HOLD) : 0) : 0;
      f.style.transform = 'scaleX(' + v.toFixed(3) + ')';
    });
    renderer.render(scene, camera);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
