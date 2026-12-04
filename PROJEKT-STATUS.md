# Projektstatus

Zuerst ANLEITUNG.md lesen, dann diese Datei.

**Stand:** 2026-12-04
**Aktuelle Phase:** 3 – Barrierefreiheit. **Abgeschlossen.** Als Nächstes kommt Phase 4.

## Erledigt
- [x] Phase 1: KONZEPT.md (am 2026-12-04 freigegeben, Akzentfarbe gedämpftes Rot)
- [x] Phase 2: 13 Seiten, Design nach Teil C, Mock-Prozesse, RECHTLICHES-TODO.md
- [x] Phase 3: WCAG 2.2 AA geprüft und Fehler behoben, siehe A11Y-BERICHT.md. Die Prüfskripte liegen in `tools/a11y/` (`npm install`, dann `npm run pruefen`). **Nach jeder Änderung an Seiten erneut ausführen.**

## Offen
- [ ] Phase 4 – Medien und Urheberrecht (Trailer mit WebVTT, Platzhalter für Fotos und Musik, Medientabelle vervollständigen)
- [ ] Phase 5 – Marke (Wortbildmarke, Klangmarke mit Web Audio, Bewegungsmarke; Abschnitt „Unsere Marken“ in ueber-uns.html hat Platzhalter)
- [ ] Phase 6 – README.md, Abschluss
- [ ] Rechtstexte: schreibt der Projektinhaber, siehe RECHTLICHES-TODO.md (47 Stellen)

## Nächster Schritt
Phase 4: Medien und Urheberrecht.
- Trailer als eigene Animation oder als Video-Platzhalter mit WebVTT-Untertiteln, ohne Autoplay (Abschnitt `#trailer` in spiel.html)
- Platzhalter für Fotos und Musik von Wikimedia Commons mit `<!-- TODO URHEBERRECHT -->` (die Medien wählt der Projektinhaber aus)
- Medientabelle in medien.html vervollständigen
- Danach `tools/a11y` erneut laufen lassen und A11Y-BERICHT.md aktualisieren

Hinweis: Node.js ist installiert (v26). In älteren Shell-Sitzungen ist der PATH eventuell noch nicht aktualisiert.

## Aufbau der Website
- Alle Seiten liegen im Root: index, spiel, shop, warenkorb, kasse, ueber-uns, news, lizenz, kontakt, impressum, datenschutz, barrierefreiheit, medien (.html)
- Die Startseite hat einen Pause-Schalter für die Nebel-Animation (`[data-motion-toggle]`, WCAG 2.2.2).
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
