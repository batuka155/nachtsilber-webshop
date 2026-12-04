# Projektstatus

Zuerst ANLEITUNG.md lesen, dann diese Datei.

**Stand:** 2026-12-04
**Aktuelle Phase:** 6 – Abschluss. **Alle Phasen abgeschlossen.** Offen sind nur noch die Aufgaben des Projektinhabers (siehe „Offen“).

## Erledigt
- [x] Phase 1: KONZEPT.md (am 2026-12-04 freigegeben, Akzentfarbe gedämpftes Rot)
- [x] Phase 2: 13 Seiten, Design nach Teil C, Mock-Prozesse, RECHTLICHES-TODO.md
- [x] Phase 3: WCAG 2.2 AA geprüft und Fehler behoben, siehe A11Y-BERICHT.md. Die Prüfskripte liegen in `tools/a11y/` (`npm install`, dann `npm run pruefen`). **Nach jeder Änderung an Seiten erneut ausführen.**
- [x] Phase 4: Eigener Trailer (Video und Ton) mit WebVTT-Untertiteln, Bildbeschreibung und Textfassung; Platzhalter für Foto (ueber-uns.html) und Hörprobe (shop.html); Medientabelle in medien.html mit Abschnitt „So stellen wir die Verwertungsrechte sicher“

- [x] Phase 5: Wortbildmarke (SVG, Schriftzug als Pfade, dunkle und helle Variante), Klangmarke (WAV, mit Web Audio erzeugt, nur auf Klick), Bewegungsmarke (SVG und CSS, nur auf Klick). Erklärung, Bedeutung und Nizza-Klassen 9/41/42 in ueber-uns.html#marken; die Markenrecherche bleibt TODO RECHTLICH.

- [x] Phase 6: README.md (Projektbeschreibung, Anleitung für GitHub Pages, Link, Werkzeuge)

## Offen (Projektinhaber)
- [ ] Rechtstexte: schreibt der Projektinhaber, siehe RECHTLICHES-TODO.md (47 Stellen)
- [ ] Medien von Wikimedia Commons: wählt der Projektinhaber aus. 2 Stellen mit `<!-- TODO URHEBERRECHT -->`: Foto in ueber-uns.html, Hörprobe in shop.html; dazu die Zeilen „Foto“ und „Hörprobe“ in medien.html.

## Nächster Schritt
Kein Programmierschritt mehr offen. Sobald der Projektinhaber Rechtstexte oder Commons-Medien liefert:
1. Die gelben Kästen bzw. Platzhalter ersetzen. Der Cookie-Banner-Text steht in allen 13 Dateien.
2. Den passenden Eintrag in RECHTLICHES-TODO.md abhaken bzw. die Zeile in medien.html ausfüllen.
3. `tools/a11y`: `npm run pruefen` ausführen (Kontrast der neuen Texte, alt-Texte, Audio ohne Autoplay).
4. Committen und pushen. GitHub Pages aktualisiert sich automatisch.
- Vor der Abgabe empfohlen: kurzer Test mit einem Screenreader (z. B. NVDA) und mit WAVE im Browser

Hinweis: Node.js ist installiert (v26). In älteren Shell-Sitzungen ist der PATH eventuell noch nicht aktualisiert.

## Aufbau der Website
- Alle Seiten liegen im Root: index, spiel, shop, warenkorb, kasse, ueber-uns, news, lizenz, kontakt, impressum, datenschutz, barrierefreiheit, medien (.html)
- Die Startseite hat einen Pause-Schalter für die Nebel-Animation (`[data-motion-toggle]`, WCAG 2.2.2).
- Trailer: `assets/video/` (WebM VP9/Opus, Standbild, 2 WebVTT-Dateien). Erzeugt mit `tools/trailer/`: `trailer.html` zeichnet die Szenen auf ein Canvas und synthetisiert den Ton. `node record.mjs` nimmt das Video in Headless-Chrome auf und trägt die Dauer nach (`fix-duration.mjs`). `node record.mjs frames` erzeugt nur Vorschaubilder, `node verify.mjs` prüft Dauer, Ton und Bild. Die Skripte nutzen die `node_modules` aus `tools/a11y`. **Wenn sich Szenen-Zeiten ändern, die VTT-Dateien und die Textfassung in spiel.html anpassen.**
- Marken: `assets/img/marke/` (wortbildmarke.svg, wortbildmarke-hell.svg, bewegungsmarke.svg) und `assets/audio/klangmarke-nachtsilber.wav`. Erzeugt mit `tools/marke/`: `npm install`, dann `node build-marke.mjs` (SVGs; setzt außerdem die Inline-Bewegungsmarke in ueber-uns.html zwischen `<!-- MARKE:BEWEGUNG START/ENDE -->` ein) und `node build-klang.mjs` (WAV aus `klang.html`, braucht `tools/a11y/node_modules`). Die Animations-CSS steht doppelt, in `style.css` und in `tools/marke/bewegungsmarke.css`; beide synchron halten.
- Abspiel-Buttons: `[data-play-audio="…"]` (Klang) und `[data-play-motion]` (Bewegungsmarke) in main.js, `initBrand()`
- Bei `prefers-reduced-motion` sind Übergänge und Animationen ganz aus (`transition: none`), nicht nur verkürzt.
- `.nojekyll`: GitHub Pages liefert die Dateien unverändert aus, ohne Jekyll.
- **Header, Footer und Cookie-Banner sind in jeder HTML-Datei dupliziert.** Es gibt keinen Build-Schritt. Änderungen daran müssen in **allen 13 Dateien** gleich gemacht werden, z. B. per Suchen und Ersetzen.
- `assets/css/style.css`: ein Stylesheet; die Design-Tokens mit Kontrastwerten stehen in `:root`
- `assets/js/main.js`: Burger-Menü, Einblenden beim Scrollen, Cookie-Einwilligung, Analytics-Attrappe (`window.nsAnalytics`), Warenkorb (Produktkatalog `PRODUCTS`), Formularprüfung (`form[data-validate="contact|checkout"]`), Kassen-Mock
- localStorage-Schlüssel: `ns-cart`, `ns-consent`, `ns-analytics-mock`. Es werden keine Cookies gesetzt.
- `assets/img/`: eigene SVGs (hero-ruinen, kachel-standard/deluxe/chronisten/abtei/schwelle, favicon)
- `assets/fonts/`: Cormorant Garamond und Source Sans 3 als woff2, jeweils mit OFL.txt. Die Schriften stammen aus den npm-Paketen @fontsource-variable.
- Markierungen: `<!-- TODO RECHTLICH: … -->` mit gelbem Kasten `.legal-todo`; `<!-- TODO URHEBERRECHT: … -->`
- Lokal testen: ein beliebiger statischer Server im Projektordner (z. B. `npx serve`, sobald Node da ist). Getestet wurde mit einem kleinen PowerShell-HttpListener.

## Festgelegte Entscheidungen
- Arbeitsordner: `D:\Recht Website`
- Git-Repo: https://github.com/batuka155/nachtsilber-webshop (öffentlich, Branch `main`), GitHub Pages aus `main` / Root
- Website-URL: https://batuka155.github.io/nachtsilber-webshop/
- Commit-Autor (nur lokal im Repo konfiguriert): `batuka155 <232534087+batuka155@users.noreply.github.com>`
- Hinweis für die Shell: `gh` liegt unter `C:\Program Files\GitHub CLI\gh.exe`. In älteren Sitzungen ist es eventuell nicht im PATH.
- Unternehmen: Nachtsilber Interactive GmbH (Wien, 2024, 14 Mitarbeiter). Spiel: „VELMARATH – Chronik der Nebelkrone“. Einmalkauf mit 3 Editionen, 2 DLCs und Extras.
- Farben: Hintergrund #0d0d0f, Text #e8e4dc, Akzent-Text #d4675c, Button #8f2a24
- Zahlungsarten im Kassen-Mock sind bewusst ohne Markennamen und ohne Eingabefelder für Zahlungsdaten.
- E-Mail-Adressen auf der Website nutzen die reservierte Domain `.example`.
