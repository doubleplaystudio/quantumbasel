/* =====================================================
   Particle Story – Partikel-Story in drei Schritten

   Läuft zeitbasiert in Schleife, sobald die Section im Bild ist
   (pausiert außerhalb). Drei Schritte, passend zum Text daneben:
     1. Globus  – rotierender Globus: Basel leuchtet, Lichtbögen laufen von
                  dort in die Welt (alternativ Qubit-Kugel)
     2. Begriff – „AI + Quantum“ formt sich (beide Wörter gleichzeitig)
     3. Result  – alles läuft im Logo-Icon zusammen

   Struktur (Attribute, Klassen frei):
     [data-particle-story]      Section, z. B. 100vh hoch
       [data-ps-canvas]         leerer Div, in den das Canvas kommt
       [data-ps-step] × 3       Text je Schritt (werden übereinander gestapelt)
       [data-ps-indicator]      optional: leerer Div, bekommt drei Balken
                                (Fortschritt je Schritt, Klick springt dorthin)

   Optionen (auf [data-particle-story]):
     data-ps-phrase="AI + Quantum"         Begriff in Schritt 2 (steht als Ganzes)
     data-ps-count / data-ps-count-mobile  Partikelanzahl (Default 20000 / 9000, wie Home)
     Optik und Verhalten wie der Home-Hero, gleiche Optionen und Defaults:
     data-ps-size (1.15), data-ps-glow (1.55), data-ps-flow (0.95), data-ps-pulse (1),
     data-ps-shimmer (2.4), data-ps-mouse (1.05), data-ps-viscosity (2.05), data-ps-blend (1)
     data-ps-duration="9 7 7"              Sekunden je Schritt (ein Wert = alle gleich)
     data-ps-bleed="0.5"                   Canvas ragt über den Slot hinaus (Anteil der Slot-Höhe
                                           je Seite), damit zerfallende Partikel nicht am Rand
                                           abgeschnitten werden; 0 = kein Überstand
     data-ps-visual="globe"                Form in Schritt 1: globe (Default) oder qubit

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
[data-ps-canvas]>canvas{position:absolute;inset:0;display:block;pointer-events:none;max-width:none!important}
[data-ps-indicator]{display:flex;gap:.375rem;width:100%;max-width:10rem}
.ps-seg{flex:1;height:2px;box-sizing:content-box;padding:.5rem 0;cursor:pointer;background:var(--ps-track,rgba(255,255,255,.18));background-clip:content-box}
.ps-seg>i{border-radius:2px}
.ps-seg>i{display:block;height:100%;background:var(--ps-fill,#fff);transform:scaleX(0);transform-origin:left center}
@media (prefers-reduced-motion:reduce){[data-ps-steps-stack]>[data-ps-step]{transition:none!important;transform:none!important}}
`;

// Weltkarte als Bitmaske 360×180 (1°, Natural Earth Land 1:110m, gemeinfrei), Base64
const WORLD_MASK = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg/wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//8/AOD//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+///n//////9/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD//3////////8PAAAAwB8AADwAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAAAPD//wf8//////8DAACA/z8AAAAAAAAAAP4EAAAAAAAAAAAAAAAAAAAAAAAY+I7///j///////8BAAAAfwYAAAAAAAAAAAAfAAAAAAAAAAAAAAAAAAAAAPA4ADDwP/D///////8BAAAAPAYAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAHzAwPP9H8D///////8AAAAAAAAAAAAA/gEAAID/DwAAAAAAAAAAAAAAAAAAAID/w7P/DwAA/v////8AAAAAAAAAAADgHwAA4P//PwAA4N8AAAAAAAAAAAAAgAMcADD8DwAA/P////8AAAAAAAAAAAB4AAAA/P//BwAAAAAAAAAAAAAAAAAAgP8Bhve5ewAA8P///38AAAAAAAAAAAAeAADg/////4cPAAcAAAAAAAAAAAAAwP9/x3/8/wAA4P///z8AAAAAAAAAAAAPAJ7s//////8fgH8AAAAABwCAAQAAwO//j//8/x8A8P///z8AAAAAAAAAAIAPgP////////8f//8HAAAAAAD8fwAAEMD/H/j4//8A4P///zcAAAAAAPgHAAAAgN//////////////DwAAAAD+///x/4//f/7Bh/8BwP7//w8AAAAAgP8fAAAAj///////////////z8Af/v//////////////////////////////DwAA/P+/gGEAAAAAAAAAAAAAAAAA8P//////////////////////////////BwAA4AwAAGAAAAAAAAAAAAAAAAAAAP7/////////////////////////////AQDg8QAAABAAAAAAAAAAAAAAAAAAD///////////////////////////////AByAHwAAAAAAAAAAAAAAAAAAAAAA4MD////////////v5/8HAP8PAOA/AADA//v//v////////////////////9/AAf+///////////jDvAHAP8HAAADAADg//z///////////////////////9/AID///////////8Aw8ADAPwDAAAAAAD+P/7///////////////////////9/AMD//////////38AwB8AAPgDAAAAAAD+P/7/////////////////////e/8DAMD///z//////z8AwH8AAMABAAAAAAD+P/z///////////////////9/wH8AAAD8N4D//////z8AwH8MAAAAAAAAAAD+f+D///////////////////9/8AAAAADUAwD8/////38AwP8eAAAAAAAAgAGcH/D//////////////////wEAeAAAAADADwDA//////8AgP8/AAAAAAAAwANAH/T//////////////////wAAfgAAAABwAACA//////8PgP9/AAAAAAAAwANwD/7/////////////////PwAAfwAAAAAOAAAA//////9/wP//AAAAAAAAwAOwA/7/////////////////HwCAPwAAAIABAAAA/v//////8///BwAAAAAAOAdw8P//////////////////HwCAHwAAAAAAAACA/P//////4///DwAAAAAAPA/+/////////////////////wUADwAAAAAAAAAA8f//////5///HwAAAAAAnD///////////////////////wcABwAAAAAAAAAA8P//////////DwAAAAAAgJ///////////////////////wUAAwAAAAAAAAAA8P//////////DQAAAAAAwOP//////////////////////w0AAAAAAAAAAAAA4P////////8xPAAAAAAAAPz//////////////////////w0AAAAAAAAAAAAAgP////////8PfgAAAAAAgP///////////////////////wQAAAAAAAAAAAAAgP////////8HfgAAAAAAAP7/////////////////////fwQAAAAAAAAAAAAAAP////////+fQAAAAAAAAPz//////T/+////////////PwwAAAAAAAAAAAAAAP////////9/AAAAAAAAAPj////j/w/+////////////HwAAAAAAAAAAAAAAAP////////8cAAAAAAAAAPz/+f8B/If/////////////Dw4AAAAAAAAAAAAAAP///////z8EAAAAAAAA+P/H8/8B8If/////////////Bz8AAAAAAAAAAAAAgP///////x8AAAAAAAAA+H+gx/8A4A/+//////////9/AA8AAAAAAAAAAAAAAP///////z8AAAAAAAAA+H8An//x4R/8//////////8/AAEAAAAAAAAAAAAAAP///////wcAAAAAAAAA+B8wvM///z/+/////////98fAAMAAAAAAAAAAAAAAP///////wMAAAAAAAAA+A8wEMf//x/+/////////2cOAAMAAAAAAAAAAAAAAP7//////wEAAAAAAAAA/A8AGM7//x/8/////////wMegAEAAAAAAAAAAAAAAP7//////wAAAAAAAAAA+AcADo7//z/8/////////zccwAEAAAAAAAAAAAAAAPz//////wAAAAAAAAAAwON/AAT//////////////x888AEAAAAAAAAAAAAAAPj//////wAAAAAAAAAAwPx/ACAg/////////////w8c/gEAAAAAAAAAAAAAAPj/////fwAAAAAAAAAA4P9/AAAA/////////////w+MfwAAAAAAAAAAAAAAAMD/////HwAAAAAAAAAA8P9/AACA/////////////x/ADwAAAAAAAAAAAAAAAID/////DwAAAAAAAAAA+P//BweA/////////////x/AAAAAAAAAAAAAAAAAAID/////BwAAAAAAAAAA/P//D3/E/////////////z/AAAAAAAAAAAAAAAAAAAD5////BwAAAAAAAAAA/P///////////////////z8AAAAAAAAAAAAAAAAAAAD6/z8HBgAAAAAAAAAA/P///////8///////////z8AAAAAAAAAAAAAAAAAAAD0/w8ADgAAAAAAAAAA/////////5///////////z8AAAAAAAAAAAAAAAAAAADu/wcADgAAAAAAAACA//////+//x///////////x8AAAAAAAAAAAAAAAAAAADY/wcAbAAAAAAAAADA//////8//z/k/////////w8AAAAAAAAAAAAAAAAAAACQ/wcADAAAAAAAAADg//////9//v/Y/////////w8AAAAAAAAAAAAAAAAAAAAw/wcAQAAAAAAAAADg//////9//v8cgP///////zcAAAAAAAAAAAAAAAAAAABg/gMAAAAAAAAAAADw/////////P9/AP///////zEAAAAAAAAAAAAAAAAAAAAA/AMAPwAAAAAAAAD4////////+f//AP7/////fxAAAAAAAAAAAAAAAAAAAAAA/AccYAAAAAAAAAD4////////+f//APz/H///DwAAAAAAAAAAAAAAAAAAAAAA/AcewAMAAAAAAAD4////////8f9/AOD/B/9/BAAAAAAAAAAAAAAAAQAAAAAA+A8eAHgAAAAAAAD4////////8f8/AOD/A/4/BgAAAAAAAAAAAAAAAAAAAAAA8P8PQPwCAAAAAADw////////4/8fAOD/APw/AiAAAAAAAAAAAAAAAAAAAAAAwP8PAAAAAAAAAADw////////x/8PAOB/APx/AHAAAAAAAAAAAAAAAAAAAAAAAP8PAAAAAAAAAAD4////////h/8DAOA/APz/AHAAAAAAAAAAAAAAAAAAAAAAAMD/AAAAAAAAAAD4////////j/8AAMAfAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD/AQAAAAAAAAD4////////nz8AAMAPAMD/ATAAAAAAAAAAAAAAAAAAAAAAAAD8AQAAAAAAAAD4////////vwcAAMAPAMD/A/AAAAAAAAAAAAAAAAAAAAAAAADgARAAAAAAAAD4/////////wEAAIAPAMD+ASABAAAAAAAAAAAAAAAAAAAAAADAAHgAAAAAAADw////////f3AAAIAPAMD4AUADAAAAAAAAAAAAAAAAAAAAAADAAf97AAAAAADg/////////38AAAAPAEDwAMgBAAAAAAAAAAAAAAAAAAAAAACAE/9/AAAAAADA/////////38AAAAXAMAgAMQCAAAAAAAAAAAAAAAAAAAAAAAA7///AAAAAACA/////////z8AAAAyAMAAAIAHAAAAAAAAAAAAAAAAAAAAAAAAyP//AwAAAACA/////////z8AAAAwAIABAMAHAAAAAAAAAAAAAAAAAAAAAAAAwP//AwAAAAAA/v///////x8AAAAwAAADAAMDAAAAAAAAAAAAAAAAAAAAAAAAwP//fwAAAAAA/A/+/////x8AAAAAAAAHgAcAAAAAAAAAAAAAAAAAAAAAAAAAwP///wAAAAAAEAD8/////w8AAAAAADAPwAcAAAAAAAAAAAAAAAAAAAAAAAAAwP///wEAAAAAAADg/////wcAAAAAAGAO4AMAAAAAAAAAAAAAAAAAAAAAAAAA4P///wEAAAAAAADg/////wMAAAAAAOAP+AMAAAAAAAAAAAAAAAAAAAAAAAAA4P///wMAAAAAAADg/////wEAAAAAAIAP/gMYAAAAAAAAAAAAAAAAAAAAAAAA8P///wMAAAAAAADg/////wAAAAAAAIAP/vMZAAAAAAAAAAAAAAAAAAAAAAAA+P///w8AAAAAAADg////fwAAAAAAAAAP/gsAAQAAAAAAAAAAAAAAAAAAAAAA+P///38AAAAAAADg////PwAAAAAAAAAf/HmAIwAAAAAAAAAAAAAAAAAAAAAA+P////8DAAAAAADA////HwAAAAAAAAA+/DkA9wEAAAAAAAAAAAAAAAAAAAAA+P////8fAAAAAACA////DwAAAAAAAAA8wHl0/g8QAAAAAAAAAAAAAAAAAAAA+P////9/AAAAAACA////DwAAAAAAAAA4AHgA+D8YAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAAAwAEgAwD9OAAAAAAAAAAAAAAAAAAAA+P//////AQAAAAAA////BwAAAAAAAADgCQAAxP+AAAAAAAAAAAAAAAAAAAAA8P//////AwAAAAAA/v//BwAAAAAAAACAHwAAwP8ABAAAAAAAAAAAAAAAAAAA4P//////AQAAAAAA/v//DwAAAAAAAAAAcFYGQM8AAAAAAAAAAAAAAAAAAAAA4P//////AQAAAAAA/v//DwAAAAAAAAAAAAgBAIADEAAAAAAAAAAAAAAAAAAAwP//////AAAAAAAA/v//DwAAAAAAAAAAAAAAAAAGIAAAAAAAAAAAAAAAAAAAwP////9/AAAAAAAA/v//HwAAAAAAAAAAAAAAAQQAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAAAA/v//HyAAAAAAAAAAAACAHwwAAAAAAAAAAAAAAAAAAAAAgP////8/AAAAAAAA////HzAAAAAAAAAAAADADw4AAAAAAAAAAAAAAAAAAAAAAP////8fAAAAAAAA////HzAAAAAAAAAAAADuDx4AAAAAAAAAAAAAAAAAAAAAAP7///8fAAAAAAAA////H3wAAAAAAAAAAAD/Hz4AAAAA//////////////////////////////////////////////////////////9/AAAAAAAAAAAAAAAAAPD///8fAAAAAACA////Az8AAAAAAAAAAMD//z8AAABgAAAAAAAAAAAAAAAAAOD///8fAAAAAAAA////AR8AAAAAAAAAAMD//z8AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAOD///8AAAAAAAAAAAAAAAAAAAAAAMD///8PAAAAAAAA/v9/AB8AAAAAAAAAAP7///8BAAEAAAAAAAAAAAAAAAAAAMD///8HAAAAAAAA/P9/gA8AAAAAAAAAgP////8DAAYAAAAAAAAAAAAAAAAAAMD///8DAAAAAAAA/P//gA8AAAAAAAAAwP////8HAAAAAAAAAAAAAAAAAAAAAOD//38AAAAAAAAA/P//gA8AAAAAAAAAwP////8HAAAAAAAAAAAAAAAAAAAAAOD//x8AAAAAAAAA/P9/AAcAAAAAAAAA4P////8PAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA/P8fAAIAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA+P8fAAAAAAAAAAAA4P////8fAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAAAA+P8fAAAAAAAAAAAAwP////8fAAAAAAAAAAAAAAAAAAAAAOD//wcAAAAAAAAA8P8PAAAAAAAAAAAAwP////8/AAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8PAAAAAAAAAAAAgP////8/AAAAAAAAAAAAAAAAAAAAAPD//wMAAAAAAAAA4P8HAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wEAAAAAAAAAwP8DAAAAAAAAAAAAgP////8fAAAAAAAAAAAAAAAAAAAAAPD//wAAAAAAAAAAwP8BAAAAAAAAAAAAAP8D/P8fAAAAAAAAAAAAAAAAAAAAAPD/fwAAAAAAAAAAwH8AAAAAAAAAAAAAgP8A+P8PAAAAAAAAAAAAAAAAAAAAAPD/PwAAAAAAAAAAgAMAAAAAAAAAAAAAgA8A6P8HAAAAAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP8HAAAGAAAAAAAAAAAAAAAAAPj/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAEAAAAAAAAAAAAAAAAAPz/BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8DAAAMAAAAAAAAAAAAAAAAAPz/AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGwAAAB8AAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAPw/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZAAAAAAAAAAAAAAAAAPwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOABAAALAAAAAAAAAAAAAAAAAPwPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAIADAAAAAAAAAAAAAAAAAPgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAMABAAAAAAAAAAAAAAAAAP4HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAAAAAAAAP4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAP4DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAeAAAAAAAAAAAAAAAAAIA/AAAAGAAe/MHPHwAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAPj/MQDg/////////z8AAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAABAwP///wP4//////////8HAAAAAAAAAAAAAAAAAAAAAPAfAAAAAAAAAAAAAADw+////wP/////////////BwAAAAAAAAAAAAAAAAAAAPA/AAAAAAAAAAB+/////////+H//////////////wAAAAAAAAAAAAAAAAAAAP5/AAAAAAAA/v////////////H//////////////38AAAAAAAAAAAAAwAcAADB/AAAAAACA/////////////////////////////38AAAAAAAAAABwA4P//efx/AAAAAADw/////////////////////////////z8AAAAAAAD8//8fgP////8/AAAAAADw/////////////////////////////wMAAAAAAPz///////////8PAAAAAAD//////////////////////////////wAAAAAAAP///////////z8AAAAAgP///////////////////////////////wAAAADA/////////////wMAAAAA8P///////////////////////////////wAAAACP////////////fwAAAPwA/////////////////////////////////wcAAAAc8P//////////fwAAAP4B////////////////////////////////HwAAAAAAAP7//////////x/8wH8AwP//////////////////////////////HwAAAAAA/v////////////8fABz8////////////////////////////////PwAAAAAA+P//////////////4f///////////////////////////////////wEAAAAA/P///////////////////////////////////////////////////x8AiAf///////////////////////////////////////////////////////8AAAAA4AMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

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
  const phrase = (root.getAttribute('data-ps-phrase') || 'AI + Quantum').trim();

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

  /* Globus: Landmasse als Punktraster (Weltkarte 1°, aus Natural Earth),
     Basel als heller Punkt, Lichtbögen von Basel zu Städten weltweit */
  let globeT = null;
  function globeShape() {
    const bits = Uint8Array.from(atob(WORLD_MASK), (c) => c.charCodeAt(0));
    const isLand = (lat, lon) => {
      const x = ((Math.floor(lon + 180) % 360) + 360) % 360, y = Math.min(179, Math.max(0, Math.floor(90 - lat)));
      const i = y * 360 + x; return (bits[i >> 3] >> (i & 7)) & 1;
    };
    const R = 0.82, D = Math.PI / 180;
    const ll = (lat, lon, r) => [r * Math.cos(lat * D) * Math.sin(lon * D), r * Math.sin(lat * D), r * Math.cos(lat * D) * Math.cos(lon * D)];
    const unit = (lat, lon) => ll(lat, lon, 1);
    const BASEL = [47.56, 7.59];
    const CITIES = [[40.71, -74.0], [1.35, 103.82], [35.68, 139.69], [37.77, -122.42], [-23.55, -46.63], [-33.87, 151.21], [25.2, 55.27], [51.5, -0.12]];
    const out = new Float32Array(COUNT * 3);
    globeT = new Float32Array(COUNT);
    const STEP = 1.4;                                   // Rasterabstand in Grad → Punktmatrix-Look
    for (let i = 0; i < COUNT; i++) {
      const r = i % 100;
      let p, t;
      if (r < 70) {                                     // Land (gerastert)
        let lat, lon, tries = 0;
        do { lat = Math.asin(rnd() * 2 - 1) / D; lon = rnd() * 360 - 180; tries++; } while (!isLand(lat, lon) && tries < 60);
        lat = Math.round(lat / STEP) * STEP; lon = Math.round(lon / STEP) * STEP;
        p = ll(lat + (rnd() - .5) * 0.25, lon + (rnd() - .5) * 0.25, R);
        t = (lon + 180) / 360;
      } else if (r < 75) {                              // Ozean, ganz dünn → Kugel bleibt ablesbar
        const lat = Math.asin(rnd() * 2 - 1) / D, lon = rnd() * 360 - 180;
        p = ll(lat, lon, R * (0.995 + rnd() * 0.01)); t = (lon + 180) / 360;
      } else if (r < 80) {                              // Basel
        const a = rnd() * Math.PI * 2, d = Math.pow(rnd(), 1.6) * 1.6;
        p = ll(BASEL[0] + Math.sin(a) * d, BASEL[1] + Math.cos(a) * d / Math.cos(BASEL[0] * D), R * 1.005);
        t = 0;
      } else {                                          // Lichtbögen Basel → Stadt
        const c = CITIES[i % CITIES.length], tt = rnd();
        const a = unit(BASEL[0], BASEL[1]), b = unit(c[0], c[1]);
        const om = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
        const s0 = Math.sin((1 - tt) * om) / Math.sin(om), s1 = Math.sin(tt * om) / Math.sin(om);
        const lift = R * (1 + 0.22 * Math.sin(Math.PI * tt) * (om / Math.PI + 0.3));
        p = [0, 1, 2].map((k) => (a[k] * s0 + b[k] * s1) * lift + (rnd() - .5) * 0.006);
        t = tt;
      }
      out.set(p, i * 3); globeT[i] = t;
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

  const shapes = [];
  const VISUAL1 = (root.getAttribute('data-ps-visual') || 'globe').trim();
  const IDX_SPHERE = shapes.length; shapes.push(VISUAL1 === 'qubit' ? qubitShape() : globeShape());
  const IDX_PHRASE = shapes.length; shapes.push(wordShape(phrase));
  const IDX_RESULT = shapes.length; shapes.push(resultShape());
  // Verlaufsparameter je Form (für die Licht-Pulse wie im Hero): Begriff links → rechts, Kugel rundherum, Logo entlang der Schleife
  const shapeT = shapes.map((sh, k) => {
    if (k === IDX_RESULT) return resultT;
    if (k === IDX_SPHERE && globeT) return globeT;
    const t = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const x = sh[i * 3], y = sh[i * 3 + 1], z = sh[i * 3 + 2];
      t[i] = k === IDX_SPHERE ? Math.atan2(z, x) / (Math.PI * 2) + 0.5 : (x + 1) / 2;
    }
    return t;
  });

  /* ---------- Timeline: Keyframes über den Scroll-Fortschritt ---------- */
  // Schritt 1: Globus, Schritt 2: „AI + Quantum“, Schritt 3: Logo
  const [b1, b2] = bounds;
  const keys = [];
  keys.push({ p: 0, s: IDX_SPHERE, burst: 0 });
  keys.push({ p: b1 - 0.04, s: IDX_SPHERE, burst: 0 });
  keys.push({ p: b1 + (b2 - b1) * 0.3, s: IDX_PHRASE, burst: 0.6 });
  keys.push({ p: b2 - 0.04, s: IDX_PHRASE, burst: 0 });
  keys.push({ p: b2 + (1 - b2) * 0.3, s: IDX_RESULT, burst: 0.35 });
  keys.push({ p: 1 - (1 - b2) * 0.12, s: IDX_RESULT, burst: 0 });
  keys.push({ p: 1, s: IDX_SPHERE, burst: 0.6 });  // zurück zum Globus → nahtlose Schleife

  function stateAt(p) {
    if (p <= keys[0].p) return { a: keys[0].s, b: keys[0].s, t: 0, burst: 0 };
    for (let i = 0; i < keys.length - 1; i++) {
      const k0 = keys[i], k1 = keys[i + 1];
      if (p <= k1.p) {
        const raw = (p - k0.p) / (k1.p - k0.p);
        // Begriff hält kurz, bevor er zerfällt
        const hold = k0.s === IDX_PHRASE && k1.s !== IDX_PHRASE ? 0.5 : 0;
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
    uSpinA: { value: 0 }, uSpinB: { value: 0 }, uAng: { value: 0 }, uTilt: { value: 0.38 }, uBackFade: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) }, uMouseB: { value: new THREE.Vector2(0, 0) }, uMousePresence: { value: 0 },
    uMouseAmt: { value: settings.mouse }, uAspect: { value: 1 }, uLayer: { value: 0 }
  };
  // Shader 1:1 an den Home-Hero angelehnt (Kern + Halo, Licht-Pulse, Flirren, Maus-Unschärfe, Nebel-Layer)
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: /* glsl */`
      attribute vec3 aTo; attribute vec3 aScatter; attribute vec3 aColor; attribute vec4 aRand; attribute float aTFrom; attribute float aTTo;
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
        s *= mix(0.55, 1.0, front);
        if (uLayer > 0.5) s = 26.0 * (0.6 + aRand.x) * (1.0 - burst) * front * mix(1.0, 0.5, spinW);
        gl_PointSize = uSize * s * uScale * (3.6 / -mv.z);
        vColor = aColor;
        vAlpha = front * mix(1.0, 0.75, burst) * (0.8 + 0.2 * sin(uShimmerTime * (0.6 + aRand.z) + ph) * min(uJitter, 1.5)) / (1.0 + bl * 2.2);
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
  if (globeT) { uniforms.uTilt.value = -0.78; uniforms.uBackFade.value = 1; }   // Europa (Basel) in die Bildmitte gekippt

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
  // Überstand: Das Canvas ist größer als der Slot (gleiche Mitte), die Form bleibt aber
  // auf die Slot-Fläche eingepasst. So fliegen Partikel beim Zerfall frei über den Rand.
  const BLEED = Math.max(0, opt('bleed', isMobile ? 0.25 : 0.5));
  let bleedPx = 0;
  function resize() {
    const w = slot.clientWidth, h = slot.clientHeight;
    if (!w || !h) return;
    bleedPx = Math.round(h * BLEED);
    // Seitlich nie über den Viewport hinaus (sonst horizontaler Scroll auf Mobile)
    const r = slot.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    const bleedX = Math.max(0, Math.min(bleedPx, Math.floor(r.left), Math.floor(vw - r.right)));
    const cw = w + bleedX * 2, ch = h + bleedPx * 2;
    const cv = renderer.domElement;
    cv.style.left = -bleedX + 'px'; cv.style.top = -bleedPx + 'px';
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    // weich ausblenden zum Canvas-Rand hin, damit keine Kante entsteht
    if (bleedPx > 0) {
      const fx = (bleedX / cw * 100).toFixed(2), fy = (bleedPx / ch * 100).toFixed(2);
      const m = `linear-gradient(to right, transparent, #000 ${fx}%, #000 ${100 - fx}%, transparent), linear-gradient(to bottom, transparent, #000 ${fy}%, #000 ${100 - fy}%, transparent)`;
      cv.style.webkitMaskImage = cv.style.maskImage = m;
      cv.style.webkitMaskComposite = 'source-in'; cv.style.maskComposite = 'intersect';
    }
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch; camera.updateProjectionMatrix();
    uniforms.uAspect.value = cw / ch;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const pxPerUnit = ch / (2 * halfH);
    const slotHalfW = (w / 2) / pxPerUnit, slotHalfH = (h / 2) / pxPerUnit;
    uniforms.uFit.value = Math.min(1, (slotHalfW * 0.88) / 1.15, (slotHalfH * 0.84) / 1.15);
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
    const sr = slot.getBoundingClientRect(), r = renderer.domElement.getBoundingClientRect();
    const inside = e.clientX >= sr.left && e.clientX <= sr.right && e.clientY >= sr.top && e.clientY <= sr.bottom;
    // Maus-Position relativ zum (größeren) Canvas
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
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    if (!document.hidden) clock = (clock + dt) % TOTAL;
    const smooth = clock / TOTAL;

    const st = stateAt(smooth);
    const pair = st.a + '>' + st.b;
    if (pair !== lastPair) {
      if (globeT && st.b === IDX_SPHERE && st.a !== IDX_SPHERE) uniforms.uAng.value = -0.6;   // Basel dreht während Schritt 2 durch die Mitte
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
    uniforms.uAng.value += reduced ? 0 : dt * (globeT ? 0.16 : 0.35);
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
