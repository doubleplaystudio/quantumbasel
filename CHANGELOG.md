# Changelog

## v1.31.1

- Particle Story: Der Überstand (`data-ps-bleed`) geht seitlich nicht mehr über den Viewport hinaus – behebt horizontalen Scroll auf Mobile

## v1.31.0

- Particle Story: neue Reihenfolge Globus → „AI + Quantum“ → Logo. Die Schlagworte sind raus; der Begriff steht als Ganzes (`data-ps-phrase`, Default „AI + Quantum“, ersetzt `data-ps-words`)
- Partner Particles entfernt (About nutzt die Osmo Logo Wall)

## v1.30.0

- Partner Particles: zurück zum Morph von Logo zu Logo (Slider aus v1.29.0 entfernt)
- Partner Particles: Sternenhimmel über die ganze Section (2D-Canvas hinter dem Inhalt, funkelt und driftet leise, pausiert außerhalb des Viewports), Dichte per `data-pp-stars`

## v1.29.0

- Partner Particles als Logo-Slider: Logo in der Mitte, Nachbarn links und rechts als Partikelhaufen; alles rückt eine Stelle weiter (rechts → Mitte formt das Logo, Mitte → links zerfällt). Neue Optionen `data-pp-spacing`, `data-pp-heap`; `data-pp-count` zählt jetzt die sichtbaren Partikel gesamt.

## v1.28.0

- Particle Story: Canvas ragt über den Slot hinaus (`data-ps-bleed`, Default 0.5 / Mobile 0.25) und blendet zum Rand weich aus – beim Morphen sind die Partikel nicht mehr in einem Rahmen abgeschnitten. Die Form bleibt auf die Slot-Fläche eingepasst.

## v1.27.0

- Neu: `partner-particles/partner-particles.js` – Partner-Logos als Partikel, die von Logo zu Logo morphen (Logos als `<img data-pp-logo>` aus Webflow/CMS, Name + Indikator optional, Verlaufs- oder Originalfarben)
- Particle Story: Zeitsprung nach Wiedereintritt in den Viewport behoben

## v1.26.0

- Particle Story, Schritt 2: rotierender Globus (Landmasse als Punktraster, Basel als Leuchtpunkt, Lichtbögen zu Städten weltweit, Rückseite ausgeblendet); Qubit-Kugel weiter über `data-ps-visual="qubit"`
- Indikator max. 10rem breit

## v1.25.0

- Particle Story übernimmt Optik und Verhalten des Home-Heros: Logo-Farben, Kern + Halo, Nebel-Layer, Licht-Pulse entlang der Form, Flirren, Sternenfeld, zähe Maus-Unschärfe, Ziehen dreht die Form
- Gleiche Regler wie der Hero (`data-ps-size`, `-glow`, `-flow`, `-pulse`, `-shimmer`, `-mouse`, `-viscosity`, `-blend`) mit den Home-Werten als Default; 20000 / 9000 Partikel

## v1.24.0

- Particle Story läuft zeitbasiert in Schleife statt per Scroll (`data-ps-duration="9 7 7"`), pausiert außerhalb des Viewports
- Indikator: volle Breite (max. 15rem) statt zusammengeschoben, Klick auf einen Balken springt zum Schritt
- Wörter stehen länger, bevor sie zerfallen

## v1.23.0

- Neu: `particle-story/particle-story.js` – gepinnte Scroll-Story mit Partikeln (Schlagworte → Qubit-Kugel → Logo), drei Text-Schritte mit Überblendung und Fortschritts-Indikator

## v1.22.0

- Neu: `text-reveal/text-reveal.js` – Text-/Box-Animationen für alle Seiten ohne Three.js, inkl. On-Load-Animation (`data-lp-onload` / `="words"`)
- logo-particles überlässt In-View/Scroll-Out dem Text-Reveal-Script, wenn es geladen ist

## v1.21.0

- Mobile: feinere Partikel (Default 70 % der Desktop-Größe), eigener Wert über `data-lp-size-mobile`
- Zustands-Indikator blendet beim Laden sanft mit dem Intro ein (kein Aufblitzen)

## v1.20.0

- Neu: Zustands-Indikator `data-logo-particles="cycle-indicator"` für den Wechsel-Modus (Fortschrittsbalken je Zustand, Tippen springt um)

## v1.19.2

- Wechsel-Modus: eigene Dauer je Zustand möglich (`data-lp-cycle-mobile="5 7"`)
- Erste Logo-Phase ist nicht mehr länger als die folgenden (Uhr startet mit dem Text-Reveal)

## v1.19.1

- Wechsel-Modus: Texte wechseln sauber nacheinander (erst raus, dann rein) – keine Lücke, keine Überlagerung

## v1.19.0

- Neu: Wechsel-Modus `data-lp-cycle-mobile="5"` – Logo und Kryostat wechseln alle N Sekunden (Hero-Text ↔ Kryostat-Text), Scrollen löst die Partikel direkt auf, kein Kippen

## v1.18.0

- Mobile: Kryostat morpht nach unten statt nach links (Platz für Text oben), größer skaliert
- Neu: `data-lp-morph-y` / `-mobile` (vertikale Position), `data-lp-morph-scale-mobile`

## v1.17.1

- Text-Layer neben dem Kryostaten blendet bei der Explosion nach oben aus (vorher nach unten)

## v1.17.0

- Partikel-Cursor liegt jetzt über dem Content (eigener Canvas, z-index 9997, klickt nicht mit). Über Links/Buttons verschwindet er weiterhin. `data-lp-cursor-area` funktioniert damit auch auf Sections mit Hintergrund

## v1.16.0

- Partikel-Cursor bleibt beim Scrollen über dem ganzen Hero sichtbar (vorher nach kurzer Scroll-Strecke weg); altes Verhalten per `data-lp-cursor-fade="true"`
- Neu: `data-lp-cursor-area` zeigt den Cursor auch über anderen Elementen
- Cursor reagiert auch beim Scrollen mit ruhender Maus

## v1.15.2

- Logo Wall wieder entfernt, wird projektlokal in Webflow eingebunden

## v1.15.1

- Logo Wall: Slot-CSS nicht mehr im Script, Anzahl sichtbarer Logos steuert das Projekt-CSS

## v1.15.0

- Neu: `logo-wall/logo-wall.js` (Logo Wall Cycle), pausiert außerhalb des Viewports und solange der Kryostat-Text-Layer ausgeblendet ist

## v1.14.1

- Fix: Elemente im Text-Layer (z. B. Subline) waren beim Laden kurz sichtbar

## v1.14.0

- Neu: Text-Layer `data-logo-particles="morph-text"` – blendet neben dem Kryostaten ein, solange er steht (`data-lp-mt="words"` / `data-lp-mt`, `data-lp-mt-at`). Head-Snippet ergänzt

## v1.13.0

- Kryostat sitzt links im Viewport (Platz für Text rechts), Position per `data-lp-morph-x` / `data-lp-morph-x-mobile`
- Explosion wieder wie vorher (zufällig verteilt statt von unten nach oben)

## v1.12.0

- Neu: Morph vor der Explosion – Partikel formen eine zweite Zielform (`window.LOGO_PARTICLES_MORPH`), hier den Kryostaten aus `kryostat.data.js`. Farbverlauf des Loops wird zu Bändern von oben nach unten, Szene richtet sich dabei gerade aus
- Trigger-Modus: Morph (`data-lp-morph-duration`) → Halten (`data-lp-morph-hold`) → Explosion; rückwärts beim Hochscrollen
- Scroll-Modus: `data-lp-morph-start` / `data-lp-morph-length`
- `data-lp-morph-scale` (Größe), `data-lp-morph="false"` (aus)
- Kryostat löst sich bei der Explosion von unten nach oben auf

## v1.11.0 – 2026-11-30

- Neu: `nav-bg/nav-bg.js` – projektlokale Ergänzung zu Baselines nav-theme: Nav-Leiste wechselt je nach Section dahinter zwischen #fbfbfb (Default) und z. B. #ffffff (`data-nav-bg` auf der Section); Transparenz aus Baseline hat Vorrang
- Logo Particles unverändert

## v1.10.3 – 2026-11-26

- Fix: Beim Zurückscrollen (nach oben) blenden die per Scroll-out versteckten Inhalte wieder ein, sobald sie oben ins Bild kommen – vorher erst, wenn sie schon in der unteren Bildhälfte standen
- Scroll-out ist jetzt richtungsabhängig: Ausblenden nur beim Runterscrollen

## v1.10.2 – 2026-11-26

- Fix: Scroll-out (`data-lp-inview-out`) misst jetzt die Unterkante der animierten Inhalte statt der Section. In hohen Sections (z. B. 100 vh mit mittigem Text) blendete der Text sonst erst aus, als er schon fast aus dem Bild war

## v1.10.1 – 2026-11-26

- In-View-Reveal und Scroll-out: Elemente in versteckten Tab-Panels (Bouncy Tabs) laufen ohne Verzögerung mit und verlängern die Staffelung nicht mehr – Tab-Nav, Info-Box und Bild lassen sich so einzeln nacheinander animieren

## v1.10.0 – 2026-11-26

- Neu: `data-lp-inview-out` auf einer Section – die `data-lp-inview`-Elemente darin blenden beim Rausscrollen gestaffelt nach oben aus (Fade, Blur, wie die Hero-Headline) und beim Zurückscrollen wieder ein
- Schwelle als Wert des Attributs (Anteil der Bildschirmhöhe, den die Unterkante der Section passieren muss; Default 0.6)

## v1.9.0 – 2026-11-26

- Neu: `data-lp-inview="words"` / `data-lp-inview` – Reveal im Hero-Stil für beliebige Elemente außerhalb des Heros, ausgelöst beim Reinscrollen (IntersectionObserver)
- Gemeinsam sichtbar werdende Elemente laufen in DOM-Reihenfolge gestaffelt, `data-lp-delay` überschreibt den Start
- `data-lp-inview-repeat` spielt die Animation beim Zurückscrollen erneut ab
- Eigene Wort-Klasse (`.lp-iword`), damit In-View-Texte nicht vom Hero-Fade-out beim Scrollen erfasst werden

## v1.8.0 – 2026-11-26

- Neu: `data-lp-dissolve-trigger` – Partikel-Expansion startet ab einer Scroll-Schwelle und läuft zeitbasiert (easeInOut) ab, statt an die Scroll-Position gekoppelt zu sein; beim Zurückscrollen setzt sich das Logo wieder zusammen
- Neu: `data-lp-dissolve-duration` – Dauer der Expansion in Sekunden (Default 1.4)
- Ohne `dissolve-trigger` bleibt das bisherige scroll-gekoppelte Verhalten

## v1.7.0 – 2026-11-26

- Neu: Headline, Subline und Button (`reveal` / `reveal-words`) blenden beim Scrollen im selben Stil aus (Fade, Blur, leicht nach oben, gestaffelt) und beim Zurückscrollen zügig wieder ein
- Neu: `data-lp-text-out-at` – ab welcher Scroll-Distanz die Texte ausblenden (Default 0.03 vh ≈ 30 px, `off` = nie)
- Neu: `data-lp-tilt-length` – Dauer des Kippens/Schrumpfens beim Scrollen (Default 1 vh)
- Tuning-Panel: Regler „Kippen Dauer“

## v1.6.0 – 2026-11-26

- Cursor-Wolke läuft jetzt im selben WebGL-Canvas: identische Partikel, Größenverteilung, Logo-Farben und Glow-Schimmer wie der Loop (statt eigenem 2D-Canvas)
- Schnelle Mausbewegungen ziehen die Wolke zu einem Kometenschweif, in Ruhe ist sie rund
- Neu: `data-lp-blend` – Loop-Partikel unter dem Cursor verwirbeln und verschwimmen weich ineinander (Default 1, 0 = altes Ausweichen)
- Die Loop-Interaktion folgt jetzt der Cursor-Wolke, damit beide an derselben Stelle reagieren
- Neu: `data-lp-cursor-count`; Tuning-Panel: Regler „Verschwimmen“

## v1.5.0 – 2026-11-26

- Partikel-Cursor: normaler Mauszeiger bleibt sichtbar, die Wolke zieht ihm nach statt ihn zu ersetzen
- Kein Label mehr per Default (`data-lp-cursor-label` bleibt optional)
- Neu: `data-lp-cursor-trail` – wie stark die Wolke nachzieht
- Hero hat keinen Grab-Cursor mehr

## v1.4.0 – 2026-11-26

- Neu: Partikel-Cursor über dem Hero – kleine Wolke in den Logo-Farben statt Systemcursor, folgt zäh der Maus, zieht sich beim Drehen zusammen, kurzer Puls beim Klick
- Label „Drag“ neben der Wolke (`data-lp-cursor-label`, leer = aus), Größe über `data-lp-cursor-size`, abschaltbar mit `data-lp-cursor="false"`
- Nur auf Geräten mit Maus aktiv; über Links, Buttons und Formularfeldern erscheint der normale Cursor, beim Wegscrollen blendet die Wolke aus

## v1.3.1 – 2026-11-26

- Fix: Klicks auf Links und Buttons in der Hero-Section gingen verloren, weil die Drag-Fläche den Zeiger sofort eingefangen hat
- Drag startet nicht mehr auf Links, Buttons, Formularfeldern und Elementen mit `data-lp-no-drag`
- Zeiger wird erst nach > 4 px Bewegung eingefangen; normale Klicks bleiben unberührt

## v1.3.0 – 2026-11-26

- Neu: `data-lp-offset-y` – Logo vertikal verschieben (Anteil der Bildschirmhöhe), z. B. für Hero-Text unten
- Neu: `data-lp-scale` – Logo-Größe
- Beide mit Mobile-Override: `data-lp-offset-y-mobile`, `data-lp-scale-mobile` (< 768 px)
- Tuning-Panel: Regler „Logo-Position“ und „Logo-Größe“; „Attribute kopieren“ gibt auf Mobile die `-mobile`-Attribute aus
- Neu: `data-logo-particles="reveal-words"` – Headline blendet nach dem Intro Wort für Wort ein (Fade, Blur, leicht von unten)
- Neu: `data-logo-particles="reveal"` – Elemente wie Subline oder Button blenden gestaffelt danach ein; `data-lp-delay` überschreibt den Zeitpunkt
- Head-Snippet erweitert, damit auch `reveal`-Elemente beim Laden nicht aufblitzen
- Defaults unverändert

## v1.2.0 – 2026-11-16

- Neu: `data-logo-particles="intro-hide"` – Elemente (z. B. die Nav) bleiben ausgeblendet, bis sich das Logo gebildet hat, und blenden dann weich ein
- Kommen sofort zurück bei Scroll, Wheel, Touch oder Taste; beim Replay (oben auf der Seite) werden sie wieder versteckt
- Neu: `data-lp-reveal-at` – Zeitpunkt des Einblendens als Anteil des Intros (Default 0.8)
- `html.lp-intro-done` wird gesetzt, sobald das Intro-UI sichtbar ist (bei reduced-motion und ohne WebGL sofort)
- Head-Snippet gegen kurzes Aufblitzen beim Laden, siehe README

## v1.1.0 – 2026-11-16

- Neu: `data-lp-pulse` – Helligkeit der Licht-Pulse (war fest eingebaut)
- Neu: `data-lp-shimmer-speed` – Tempo des Flirrens
- Neu: `data-lp-dissolve-start` / `data-lp-dissolve-length` – Start und Länge der Auflösung beim Scrollen
- Tuning-Panel: Regler für alle neuen Optionen, „Flow-Tempo“ heißt jetzt „Puls-Tempo“
- Defaults unverändert: ohne neue Attribute sieht alles aus wie in v1.0.0

## v1.0.0 – 2026-11-16

- Erstes Release: Partikel-Logo-Hero (`logo-particles.js` + `quantumbasel.data.js`)
- Intro (Partikel ziehen sich entlang der Schleife zusammen), Licht-Pulse, 3D-Tiefe der Kreuzung
- Zähe Maus-Streuung und Drag-Rotation (`data-lp-viscosity`), Scroll-Tilt und Auflösung ins Partikelfeld
- Optionen per Data-Attribute, Tuning-Panel über `?lp-tune`, Lenis-Erkennung, reduced-motion, `LogoParticles.destroy()`
