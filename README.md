# Nachtsilber Interactive – Webshop für VELMARATH

Statischer Webshop eines fiktiven Wiener Spielestudios, erstellt als Übung zu Barrierefreiheit, Urheberrecht, Marken-, Lizenz-, Datenschutz- und Gewerberecht.

**Website:** https://batuka155.github.io/nachtsilber-webshop/

> Übungsprojekt: Unternehmen, Spiel und Produkte sind erfunden. Warenkorb, Kasse, Kontaktformular und Analyse sind nur simuliert. Es werden keine Daten gesendet und keine Zahlungen ausgeführt.

## Inhalt

| Aufgabe | Umsetzung | Wo |
|---|---|---|
| 0 – Vorbereitung | Produkt, Unternehmen, Geschäftsmodell | [KONZEPT.md](KONZEPT.md) |
| 1 – Barrierefreiheit | WCAG 2.2 AA, automatisch geprüft; Barrierefreiheitserklärung | [A11Y-BERICHT.md](A11Y-BERICHT.md), `barrierefreiheit.html` |
| 2 – Urheberrecht | Bilder, Grafiken, Video, Animation, Sound, Schriftarten, Texte; Medienverzeichnis mit Lizenzen | `medien.html` |
| 3 – Marke | Wortbildmarke, Klangmarke, Bewegungsmarke; Nizza-Klassen 9, 41, 42 | `ueber-uns.html#marken` |
| 4 – Lizenz | Nutzungsrechte, verbleibende Rechte, Haftung | `lizenz.html` |
| 5 – Datenschutz | Datenschutzerklärung für Hosting, Cookies/localStorage, Warenkorb, Kasse, Kontaktformular, Analyse-Attrappe | `datenschutz.html` |
| 6 – Gewerbe | Kontaktseite, Impressum nach § 24 MedienG | `kontakt.html`, `impressum.html` |

Die Rechtstexte schreibt der Projektinhaber selbst. Alle offenen Stellen sind auf der Website gelb markiert und in [RECHTLICHES-TODO.md](RECHTLICHES-TODO.md) aufgelistet.

## Aufbau

```
index.html … medien.html   13 Seiten (Header, Footer und Cookie-Banner stehen in jeder Datei)
assets/css/style.css       Gestaltung; Farben mit geprüften Kontrasten in :root
assets/js/main.js          Menü, Warenkorb, Kasse, Formulare, Cookie-Einwilligung, Analyse-Attrappe, Marken-Player
assets/img/                eigene SVG-Grafiken, assets/img/marke/ = Marken
assets/video/              eigener Trailer (WebM) mit WebVTT-Untertiteln und Bildbeschreibung
assets/audio/              Klangmarke (WAV)
assets/fonts/              Cormorant Garamond und Source Sans 3 (SIL OFL 1.1, Lizenztexte beiliegend)
tools/                     Werkzeuge, nicht Teil der Website (siehe unten)
```

Es gibt keinen Build-Schritt, kein Backend und keine externen Ressourcen: kein CDN, keine Google Fonts, keine Tracker.

## Lokal ansehen

Die Seiten brauchen einen kleinen Webserver. Beim Öffnen per Doppelklick (`file://`) blockiert der Browser die Schriften.

```
npx serve .
```

Danach die angezeigte Adresse öffnen, meist http://localhost:3000.

## Veröffentlichen mit GitHub Pages

1. Repository auf GitHub anlegen und den Inhalt dieses Ordners auf den Branch `main` hochladen.
2. Auf GitHub unter **Settings → Pages** bei „Source“ **Deploy from a branch** wählen, Branch `main`, Ordner `/ (root)`, und speichern.
3. Nach ein bis zwei Minuten ist die Seite unter `https://<benutzername>.github.io/<repository>/` erreichbar.

Die Datei `.nojekyll` sorgt dafür, dass GitHub Pages alle Dateien unverändert ausliefert. Alle Links sind relativ, deshalb funktioniert die Seite auch in einem Unterordner.

Mit der GitHub CLI geht es auch ohne Browser:

```
gh repo create nachtsilber-webshop --public --source . --push
gh api -X POST repos/<benutzername>/nachtsilber-webshop/pages -f "source[branch]=main" -f "source[path]=/"
```

## Werkzeuge (`tools/`)

Voraussetzungen: Node.js und Google Chrome. Ein anderer Chrome-Pfad lässt sich über die Umgebungsvariable `CHROME_PATH` angeben.

| Ordner | Zweck | Befehl |
|---|---|---|
| `tools/a11y` | Barrierefreiheitsprüfung: axe-core, Kontrastmessung, Fokus, Reflow, Textabstände, Medien | `npm install` und dann `npm run pruefen` |
| `tools/trailer` | Erzeugt den Trailer aus den eigenen Grafiken (Canvas und Web Audio) | `node record.mjs` (braucht `tools/a11y/node_modules`) |
| `tools/marke` | Erzeugt Wortbild- und Bewegungsmarke (SVG) und die Klangmarke (WAV) | `npm install`, `node build-marke.mjs`, `node build-klang.mjs` |

## Projektdokumente

- [ANLEITUNG.md](ANLEITUNG.md) – Angabe der Übung und Arbeitsauftrag
- [PROJEKT-STATUS.md](PROJEKT-STATUS.md) – Stand, offene Punkte, technische Hinweise
- [KONZEPT.md](KONZEPT.md) – Unternehmen, Spiel, Geschäftsmodell
- [A11Y-BERICHT.md](A11Y-BERICHT.md) – Ergebnisse der Barrierefreiheitsprüfung
- [RECHTLICHES-TODO.md](RECHTLICHES-TODO.md) – offene Rechtstexte

## Lizenz der Inhalte

Grafiken, Marken, Trailer, Klänge und Texte: © 2026 Nachtsilber Interactive (fiktiv), alle Rechte vorbehalten. Schriftarten: SIL Open Font License 1.1, siehe `assets/fonts/*/OFL.txt`. Einzelheiten stehen auf der Seite „Medien und Lizenzen“.
