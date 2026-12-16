# QuantumBasel – Logo Particles

Webflow Custom Code für die QuantumBasel-Website. Aktuell: Partikel-Logo-Hero.

```
nav-bg/nav-bg.js         Nav-Hintergrund je Section (#fbfbfb / #ffffff), ergänzt Baseline nav-theme
logo-particles/
  logo-particles.js      Modul (Logik, Three.js)
  quantumbasel.data.js   Partikeldaten der Logo-Form
example/index.html       lokale Testseite (über lokalen Server öffnen)
tools/generate-logo-data.py  Daten aus dem Logo-PNG neu erzeugen
```

## Logo Particles – Webflow-Setup

WebGL-Partikel-Hero (Three.js). Die Logo-Form kommt aus `quantumbasel.data.js`, das Verhalten aus `logo-particles.js`. Alles wird über Data-Attribute gesteuert, Layout und Typo bleiben in Webflow.

## 1. Dateien hosten

Die Partikeldaten sind ca. 210 KB groß und passen damit nicht in Webflows Custom-Code-Felder (Limit: 50.000 Zeichen). Beide Dateien liegen in diesem Repo und werden per jsDelivr über ein Release-Tag geladen:

```
https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/logo-particles/logo-particles.js
https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/logo-particles/quantumbasel.data.js
```

Three.js lädt das Modul selbst von jsDelivr (v0.170, gepinnt).

## 2. Struktur im Webflow-Designer

| Element | Attribut | Hinweis |
|---|---|---|
| Hero-Section | `data-logo-particles="hero"` | 100vh, Hintergrund **transparent**, dient als Drag-Fläche |
| Overlay-Wrapper | `data-logo-particles="chrome"` | `position: fixed; inset: 0; z-index: 2`, blendet beim Scrollen aus |
| Labels („Quantum“, „Basel“) | `data-logo-particles="split"` | im Overlay; optional `data-lp-delay="900"` (ms) |
| Replay-Button | `data-logo-particles="replay"` | im Overlay |
| Hinweis-Text | `data-logo-particles="hint"` | optional, erscheint nach dem Intro |
| Nav (oder anderes UI) | `data-logo-particles="intro-hide"` | optional, ausgeblendet, bis sich das Logo gebildet hat; kommt sofort zurück bei Scroll, Touch oder Taste |
| Headline | `data-logo-particles="reveal-words"` | optional, blendet nach dem Intro Wort für Wort ein |
| Subline, Button, … | `data-logo-particles="reveal"` | optional, blendet nach dem Intro weich von unten ein; Reihenfolge = DOM-Reihenfolge, gestaffelt. `data-lp-delay="ms"` setzt den Startzeitpunkt eines Elements manuell |
| Headline außerhalb des Heros | `data-lp-inview="words"` | blendet beim Reinscrollen Wort für Wort ein (gleicher Stil wie der Hero) |
| Beliebiges Element außerhalb des Heros (z. B. Bouncy Tabs, Karten) | `data-lp-inview` | blendet beim Reinscrollen weich von unten ein; Elemente, die gemeinsam reinkommen, laufen gestaffelt. `data-lp-inview-repeat` = beim Zurückscrollen erneut |
| Section mit In-View-Elementen | `data-lp-inview-out` (optional Wert, Default `0.6`) | alle `data-lp-inview`-Elemente darin blenden beim Rausscrollen nach oben aus (gleicher Stil wie die Hero-Headline), sobald das unterste animierte Element darin über 60 % der Bildschirmhöhe nach oben wandert; beim Zurückscrollen wieder ein |

Außerdem:
- **`.main-content`** braucht `position: relative; z-index: 1`. Der Canvas liegt fixed bei `z-index: 0` direkt im Body.
- **Hintergrundfarbe** gehört auf `.global-body`, nicht auf Sections. Die Sections über dem Hero müssen transparent sein, sonst verdecken sie das Partikelfeld.
- **Echte H1:** Die Labels sind dekorativ. Eine echte H1 legt ihr in der Hero-Section als visually-hidden an.

## 3. Custom Code (Page Settings → Before `</body>`)

```html
<script src="https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/logo-particles/quantumbasel.data.js"></script>
<script src="https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/logo-particles/kryostat.data.js"></script>
<script type="module" src="https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/logo-particles/logo-particles.js"></script>
```

Die Data-Datei muss **vor** dem Modul geladen werden.

**Bei `intro-hide` und `reveal`:** Damit die Nav beim Laden nicht kurz aufblitzt, kommt zusätzlich dieses Snippet in **Page Settings → Inside `<head>`**. Der Timer blendet die Nav nach 5 s auf jeden Fall ein, auch wenn das Script mal nicht lädt.

```html
<style>html:not(.lp-intro-done) [data-logo-particles="intro-hide"],html:not(.lp-intro-done) [data-logo-particles^="reveal"],html:not(.lp-mt-ready) [data-logo-particles="morph-text"]{opacity:0;visibility:hidden}</style>
<script>setTimeout(function(){document.documentElement.classList.add('lp-intro-done')},5000)</script>
```

## 4. Optionen (Attribute auf der Hero-Section)

| Attribut | Default | Wirkung |
|---|---|---|
| `data-lp-viscosity` | `1` | Zähigkeit von Maus & Drag (0 = direkt, 3 = sehr träge) |
| `data-lp-mouse` | `1` | Stärke der Maus-Streuung |
| `data-lp-size` | `1` | Partikelgröße |
| `data-lp-glow` | `1` | Helligkeit |
| `data-lp-flow` | `1` | Tempo der Licht-Pulse |
| `data-lp-pulse` | `1` | Helligkeit der Licht-Pulse (0 = aus) |
| `data-lp-shimmer` | `1` | Stärke des Flirrens (Bewegung + Helligkeit einzelner Partikel) |
| `data-lp-shimmer-speed` | `1` | Tempo des Flirrens |
| `data-lp-dissolve-start` | `0.9` | Scroll-Distanz (in Bildschirmhöhen), ab der sich das Logo auflöst |
| `data-lp-dissolve-length` | `1` | Scroll-Strecke (in Bildschirmhöhen), über die sich das Logo auflöst |
| `data-lp-reveal-at` | `0.8` | Anteil des Intros, ab dem `intro-hide`-Elemente einblenden (1 = erst ganz am Ende) |
| `data-lp-offset-y` | `0` | Logo nach oben (+) oder unten (−) verschieben, als Anteil der Bildschirmhöhe; z. B. `0.1` für Text unten im Hero |
| `data-lp-scale` | `1` | Logo-Größe |
| `data-lp-offset-y-mobile` / `data-lp-scale-mobile` | – | Eigene Werte unter 768 px; ohne Angabe gelten die Desktop-Werte |
| `data-lp-cursor` | `true` | Partikel-Wolke, die dem Mauszeiger über dem Hero nachzieht (nur Desktop mit Maus). `false` = aus |
| `data-lp-cursor-label` | – | Optionaler Text neben der Wolke (Default: kein Text) |
| `data-lp-cursor-trail` | `1` | Wie stark die Wolke nachzieht (höher = träger). Skaliert zusätzlich mit `data-lp-viscosity` |
| `data-lp-cursor-size` | `1` | Größe der Cursor-Wolke |
| `data-lp-cursor-count` | `320` | Anzahl Partikel der Cursor-Wolke |
| `data-lp-cursor-fade` | aus | `true` = Cursor beim Scrollen ausblenden (altes Verhalten). Standard: bleibt über dem ganzen Hero |
| `data-lp-cursor-area` | – | Auf beliebigen Sections: Partikel-Cursor auch dort zeigen |
| `data-lp-blend` | `1` | Wie stark Loop-Partikel unter dem Cursor verwirbeln und weich verschwimmen (0 = nur ausweichen wie bis v1.5) |
| `data-lp-tilt-length` | `1` | Scroll-Strecke (in Bildschirmhöhen), über die das Logo kippt und schrumpft |
| `data-lp-dissolve-trigger` | – | Auflösung startet, sobald diese Scroll-Distanz (Bildschirmhöhen) überschritten ist, und läuft dann zeitbasiert ab; beim Zurückscrollen setzt sich das Logo wieder zusammen. Ersetzt `dissolve-start`/`dissolve-length` |
| `data-lp-dissolve-duration` | `1.4` | Dauer der getriggerten Auflösung in Sekunden |
| `data-lp-morph` | an | Morph zur zweiten Form (Kryostat) vor der Explosion; braucht `kryostat.data.js` vor dem Modul. `false` = aus |
| `data-lp-morph-start` / `-length` | auto / `0.3` | Scroll-Modus: Beginn und Strecke des Morphs (Bildschirmhöhen) |
| `data-lp-morph-duration` / `-hold` | `1.2` / `0.8` | Trigger-Modus: Dauer des Morphs und Haltezeit vor der Explosion (Sekunden) |
| `data-lp-morph-scale` | `0.78` (Mobile `1.1`) | Größe der Morph-Form, Mobile: `data-lp-morph-scale-mobile` |
| `data-lp-cycle-mobile` | aus | Sekunden pro Zustand (zwei Werte = Logo / Kryostat getrennt, z. B. `"5 7"`): Auf Mobile wechseln Logo (mit Hero-Text) und Kryostat (mit morph-text) automatisch; Scrollen löst die Partikel direkt auf. `data-lp-cycle` = dasselbe auf Desktop |
| `data-lp-cycle-dissolve-length-mobile` | `0.6` | Scroll-Strecke der Auflösung im Wechsel-Modus (Bildschirmhöhen) |
| `data-lp-size-mobile` | 70 % von `size` | Partikelgröße auf Mobile |
| `data-lp-morph-y` | `0` (Mobile `0.15`) | Vertikale Position der Morph-Form als Anteil der Viewport-Höhe (positiv = nach unten). Mobile: `data-lp-morph-y-mobile` |
| `data-lp-morph-x` | `-0.25` | Horizontale Position der Morph-Form als Anteil der Viewport-Breite (-0.25 = Mitte bei 25 % von links, 0 = zentriert). Mobile: `data-lp-morph-x-mobile` (Default 0) |
| `data-lp-mt-at` | `0.85` | Ab welchem Morph-Anteil der Text-Layer (`data-logo-particles="morph-text"`) einblendet |
| `data-lp-text-out-at` | `0.03` | Ab dieser Scroll-Distanz (Bildschirmhöhen) blenden `reveal`/`reveal-words`-Texte aus; zurück oben blenden sie wieder ein. `off` = nie ausblenden |
| `data-lp-count` / `data-lp-count-mobile` | `20000` / `9000` | Partikelanzahl |
| `data-lp-tints` | Logo-Farben | Farben des Sternenfelds, z. B. `#b6f5a0,#6fe3d6,#6f95dc` |

**Tuning:** Hängt `?lp-tune` an die Staging-URL. Dann erscheint ein Regler-Panel, und „Attribute kopieren“ liefert die fertigen Attribute zum Einfügen in Webflow.

## 5. Hinweise

- **Designer-Vorschau:** Custom Code läuft im Designer nicht. Testen auf Staging (`*.webflow.io`).
- **Partikel-Cursor:** Die Wolke wird im selben WebGL-Canvas mit denselben Partikeln und Logo-Farben wie der Loop gerendert und liegt daher hinter dem Text der Seite. Bei schnellen Bewegungen zieht sie sich zu einem Schweif. Der normale Mauszeiger bleibt sichtbar, die Wolke zieht ihm nach. Über Links, Buttons und Formularfeldern im Hero blendet sie aus. Das Label lässt sich per CSS über `.lp-cursor-label` stylen (z. B. Schrift).
- **In-View in Tabs:** Elemente in versteckten Tab-Panels (Bouncy Tabs, `[role="tabpanel"][hidden]`) werden ohne Animation freigeschaltet und zählen nicht in die Staffelung. So lassen sich Nav, Info-Box und Bild einzeln mit `data-lp-inview` versehen und laufen nacheinander ein.
- **Klickbarkeit im Hero:** Auf Links, Buttons und Formularfeldern startet kein Drag. Weitere Bereiche (z. B. ein Slider) mit `data-lp-no-drag` ausnehmen.
- **Lenis:** Lenis wird automatisch erkannt (`window.lenis`). Scroll-Position und Replay laufen dann über Lenis.
- **Kein WebGL:** In dem Fall bekommt `<html>` die Klasse `lp-no-webgl`. Darüber zeigt ihr in Webflow ein statisches Logo-Bild.
- **`prefers-reduced-motion`:** Das Intro wird übersprungen, und die Szene steht still.
- **Page-Transitions:** `window.LogoParticles.destroy()` räumt alles auf, `.replay()` startet das Intro neu.
- **Neues Logo:** Mit `python3 tools/generate-logo-data.py <logo.png> out.json debug.png` aus dem Icon-PNG neu erzeugen und dann nach `quantumbasel.data.js` konvertieren. Das Skript ist auf die Achter-Schleife abgestimmt: Bildausschnitt und Kreuzungspunkt stehen fest im Code. Die Logik im Modul bleibt gleich.

## Releases

Jede Änderung bekommt ein neues Tag (`vX.Y.Z`) und einen Eintrag in `CHANGELOG.md`. In Webflow danach die Versionsnummer in den Script-URLs anheben. jsDelivr cached Tags dauerhaft, deshalb nie ein bestehendes Tag überschreiben.


## Nav BG – Leistenfarbe je Section (projektlokal)

Ergänzt Baselines `nav-theme`, ohne Baseline zu ändern. Die Section hinter der Nav bestimmt die Hintergrundfarbe der Leiste.

| Element | Attribut | Wirkung |
|---|---|---|
| Section | `data-nav-bg="#ffffff"` | Leiste wird #ffffff, solange die Section hinter der Nav liegt (beliebige Farbe möglich) |
| Section ohne Attribut | – | Default #fbfbfb |
| Nav (`[data-nav]`) | `data-nav-bg-default="#fbfbfb"` | optional anderer Default |
| Section | `data-nav-transparent` | wie gehabt (Baseline), hat Vorrang |

Einbinden (Before `</body>`, nach Baseline):

```html
<script src="https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/nav-bg/nav-bg.js"></script>
```

Bei offenem Dropdown/Menü (`data-nav-open`) zeigt die Leiste die Farbe der aktuellen Section. `window.NavBg.refresh()` liest die Sections neu ein (z. B. nach Page-Transitions).


## Text-Layer zum Kryostaten

`data-logo-particles="morph-text"` auf einem Layer im Hero (z. B. `position: fixed`, rechte Hälfte, vertikal zentriert). Er blendet ein, sobald der Kryostat steht, und aus, sobald die Explosion beginnt; beim Hochscrollen rückwärts.

- `data-lp-mt="words"` auf Kindern: Wort für Wort (Headline)
- `data-lp-mt` (ohne Wert): ganzes Element (Subline, Logos, Button)
- ohne markierte Kinder blendet der ganze Layer
- Reihenfolge = DOM-Reihenfolge, `data-lp-delay="ms"` überschreibt
- Keine eigene Opacity auf die markierten Elemente setzen (Farbe mit Alpha statt Opacity), sonst bleiben sie sichtbar



## Zustands-Indikator (Wechsel-Modus)

Leerer Div mit `data-logo-particles="cycle-indicator"`, z. B. unten mittig im Hero. Das Script füllt ihn mit zwei Balken (Logo / Kryostat); der aktive füllt sich über die Dauer des Zustands, Tippen springt zum Zustand. Blendet beim Scrollen aus und ist ohne Wechsel-Modus unsichtbar.

- Farben: `--lp-ci-fill` (Füllung, Default weiß), `--lp-ci-track` (Hintergrund)
- Größe/Abstand: Klasse `.lp-ci-seg` (Default 28 × 2 px, 6 px Abstand)
- Screenreader-Texte: `data-lp-label-1` / `data-lp-label-2`


## Text Reveal auf allen Seiten (text-reveal/text-reveal.js)

Dieselben Text-/Box-Animationen wie auf der Home – ohne Three.js, für jede Seite. **Global** laden, im Footer **vor** `logo-particles.js` (die Home übernimmt dann diese Logik automatisch):

```html
<script src="https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/text-reveal/text-reveal.js"></script>
```

Global im Head (verhindert Aufblitzen):

```html
<style>html:not(.lp-tr-on) [data-lp-onload],html:not(.lp-tr-on) [data-lp-inview]{visibility:hidden}</style>
<script>setTimeout(function(){document.documentElement.classList.add('lp-tr-on')},3000)</script>
```

| Attribut | Wirkung |
|---|---|
| `data-lp-onload="words"` | Headline Wort für Wort beim Laden der Seite |
| `data-lp-onload` | ganzes Element (Box, Bild, Button) beim Laden |
| `data-lp-inview="words"` / `data-lp-inview` | dasselbe beim Reinscrollen |
| `data-lp-inview-repeat` | erneut beim Zurückscrollen |
| `data-lp-inview-out="0.6"` | auf einer Section: Inhalte blenden beim Weiterscrollen nach oben aus |
| `data-lp-delay="300"` | Startzeit dieses Elements in ms (sonst gestaffelt in DOM-Reihenfolge) |

Die Partikel-Scripts (`logo-particles`, Daten-Dateien, Head-Snippet mit `lp-intro-done`) gehören nur auf die Home.

## Particle Story (particle-story/particle-story.js)

Partikel-Story für dunkle Sections, läuft zeitbasiert in Schleife, sobald die Section im Bild ist (außerhalb pausiert): Links bauen Partikel Schlagworte auf und lassen sie zerfallen (Hype), werden dann zum rotierenden Globus mit Basel als Leuchtpunkt und Lichtbögen in die Welt (Quantum, alternativ `data-ps-visual="qubit"` für die Qubit-Kugel) und laufen im Logo-Icon zusammen (Result). Rechts wechseln die drei Text-Schritte.

| Element | Attribut | Hinweis |
|---|---|---|
| Section | `data-particle-story` | z. B. 100vh |
| Canvas-Slot | `data-ps-canvas` | leerer Div, bekommt das Canvas (100 % Breite und Höhe) |
| Text je Schritt | `data-ps-step` | drei Stück, untereinander anlegen – das Script stapelt sie |
| Indikator | `data-ps-indicator` | optional, leerer Div, bekommt drei Balken (`--ps-fill`, `--ps-track`), Klick springt zum Schritt; Breite 100 %, max. 10rem |

Optionen auf der Section: `data-ps-duration="9 7 7"` (Sekunden je Schritt), `data-ps-bleed="0.5"` (Canvas ragt um diesen Anteil der Slot-Höhe über den Slot hinaus und blendet weich aus, damit zerfallende Partikel nicht abgeschnitten werden; Mobile 0.25, 0 = aus), `data-ps-words="Dotcom,Cloud,Blockchain,Metaverse,AI"`, `data-ps-count` / `data-ps-count-mobile` (20000 / 9000).

Optik und Verhalten wie der Home-Hero (Kern + Halo, Nebel-Layer, Licht-Pulse, Flirren, Sternenfeld, zähe Maus-Unschärfe, Ziehen dreht die Form). Gleiche Regler mit den Home-Werten als Default: `data-ps-size` (1.15), `data-ps-glow` (1.55), `data-ps-flow` (0.95), `data-ps-pulse` (1), `data-ps-shimmer` (2.4), `data-ps-mouse` (1.05), `data-ps-viscosity` (2.05), `data-ps-blend` (1).

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/particle-story/particle-story.js"></script>
```

Die Logo-Form für Schritt 3 kommt aus `quantumbasel.data.js` (global eingebunden). Testseite: `example/story.html`.

## Partner Particles (partner-particles/partner-particles.js)

Logo-Slider aus Partikeln: In der Mitte steht ein Partner-Logo, links und rechts liegen die Nachbarn als Partikelhaufen. Alle paar Sekunden rückt alles eine Stelle weiter – der rechte Haufen wandert in die Mitte und formt sein Logo, das mittlere zerfällt nach links, der linke Haufen verlässt das Bild, rechts kommt der nächste nach. Optik und Verhalten wie der Home-Hero. Die Logos kommen als normale Bilder aus Webflow (gern CMS) und werden im Browser in Partikel übersetzt.

| Element | Attribut | Hinweis |
|---|---|---|
| Wrapper | `data-partner-particles` | alle Optionen gehören hierher |
| Canvas-Slot | `data-pp-canvas` | leerer Div **mit Höhe**, am besten volle Breite |
| Logos | `data-pp-logo` auf `<img>` | SVG/PNG/WebP, Alt-Text = Name; werden ausgeblendet (bleiben für Screenreader) |
| Name | `data-pp-name` | optional, Name des Logos in der Mitte |
| Indikator | `data-pp-indicator` | optional, ein Balken je Logo, Klick springt hin |

Optionen auf dem Wrapper: `data-pp-hold="3.5"` (Sekunden in der Mitte), `data-pp-morph="1.6"` (Weiterrücken), `data-pp-spacing="2.3"` (Abstand der Haufen, Logo-Breite = 2), `data-pp-heap="0.35"` (Helligkeit der Haufen), `data-pp-color="brand"` oder `"logo"`, `data-pp-count` / `-count-mobile` (sichtbare Partikel gesamt, 18000 / 9000) sowie die Hero-Regler `data-pp-size`, `-glow`, `-flow`, `-pulse`, `-shimmer`, `-mouse`, `-viscosity`, `-blend`. Auf schmalen Flächen (Mobile) ragen die Haufen halb aus dem Bild. Indikator-Farben: `--pp-fill`, `--pp-track`.

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/doubleplaystudio/quantumbasel@v1.29.0/partner-particles/partner-particles.js"></script>
```

Testseite: `example/partners.html` (Logo-Dateien liegen lokal in `example/partners/`, nicht im Repo).
