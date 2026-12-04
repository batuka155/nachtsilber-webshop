# Barrierefreiheitsbericht (Phase 3, WCAG 2.2 AA)

**Stand:** 2026-12-04, nach Phase 5 erneut geprüft · **Geprüft:** alle 13 Seiten der Website · **Ziel:** WCAG 2.2, Stufe AA

## Kurzfassung

| Prüfung | Ergebnis |
|---|---|
| axe-core 4.14.1: WCAG 2.0/2.1/2.2 A und AA plus Best Practices, 33 Seitenzustände | **0 Verstöße** |
| Pixelgenaue Kontrastmessung, ca. 2.000 Textstücke, Desktop und Handy | **0 unter Grenzwert**, niedrigster Wert 4,62:1 |
| Fokus nicht verdeckt (2.4.11) und Fokus sichtbar (2.4.7), Tab vorwärts und rückwärts | **0 Probleme** bei 1.322 Tab-Stopps |
| Reflow bei 320 px (1.4.10) | **0 Probleme** (vorher 6 Seiten betroffen, behoben) |
| Textabstände (1.4.12) | **kein abgeschnittener Text** |
| Konsolenfehler und externe Anfragen | **keine** |

## Werkzeuge und Vorgehen

Die Prüfskripte liegen in `tools/a11y/` und lassen sich jederzeit wiederholen:

```
cd tools/a11y
npm install
npm run pruefen
```

Voraussetzungen sind Node.js und ein installiertes Google Chrome. Ein anderer Chrome-Pfad lässt sich über die Umgebungsvariable `CHROME_PATH` angeben. Die Ergebnisse landen in `tools/a11y/results-*.json`; diese Dateien sind von Git ausgeschlossen.

- **`check.mjs`:** Führt axe-core in Headless-Chrome (puppeteer-core) aus und deckt diese Zustände ab:
  - jede Seite beim Erstbesuch mit sichtbarem Cookie-Banner und nach der Einwilligung
  - Warenkorb mit Artikeln
  - Kasse und Kontakt mit angezeigten Fehlermeldungen, Kasse nach abgeschlossener Bestellung
  - Handyansicht (375 px) mit geöffnetem Menü
  - Startseite ohne „reduzierte Bewegung“, nach dem Scrollen

  Dazu kommen eigene Prüfungen:
  - Tab-Durchlauf (vorwärts und rückwärts): Ist das fokussierte Element verdeckt (2.4.11) oder ohne sichtbaren Fokusrahmen (2.4.7)?
  - Reflow bei 320 px (1.4.10)
  - Textabstände (1.4.12)
  - Pause-Schalter der Animation (2.2.2)
  - Externe Netzwerkanfragen (Vorgabe „keine externen Ressourcen“)
- **`contrast.mjs`:** Misst den Kontrast pixelgenau. axe kann Text über Farbverläufen, SVG-Hintergründen und Pseudo-Elementen nicht bewerten und meldet ihn als „unklar“. Das Skript blendet deshalb den Text aus, fotografiert die Seite und vergleicht jede Textfarbe mit dem ungünstigsten Hintergrundpixel dahinter. Grenzwerte: 4,5:1 für normalen Text, 3:1 für großen Text.

pa11y habe ich nicht verwendet, weil axe-core dieselben Regeln abdeckt und ohne zusätzlichen Browser-Download auskommt. WAVE ist eine Browser-Erweiterung und lässt sich nicht automatisieren. Sie kann zusätzlich von Hand im Browser laufen.

## Gefundene und behobene Probleme

| # | Problem | WCAG | Behebung |
|---|---|---|---|
| 1 | Bei 320 px Breite horizontales Scrollen auf Warenkorb, Lizenz, Impressum, Barrierefreiheit, Kontakt und Startseite | 1.4.10 | `.table-wrap` mit `position: relative`, damit Screenreader-Texte nicht aus dem Scroll-Container ausbrechen. Lange deutsche Wörter brechen um (`hyphens: auto`, `overflow-wrap`). Kontakt-Grid mit `minmax(0, 1fr)`. Hero-Titel skaliert mit der Breite. |
| 2 | Die Nebel-Animation im Hero läuft endlos ohne Möglichkeit, sie anzuhalten | 2.2.2 | Schalter „Nebel-Animation anhalten“ (`aria-pressed`). Bei „reduzierte Bewegung“ ist die Animation ganz aus und der Schalter ausgeblendet. |
| 3 | Fehlerliste und Erfolgsmeldungen wurden doppelt angesagt (`role="alert"` bzw. `aria-live` und Fokus gleichzeitig) | 4.1.3 | Live-Region entfernt. Der Fokus springt auf die Überschrift der Meldung, die dadurch genau einmal vorgelesen wird. |
| 4 | Fehlermeldung bei Auswahllisten lautete „Bitte füllen Sie … aus“ | 3.3.1 | Für Auswahllisten und Optionsfelder heißt es jetzt „Bitte wählen Sie eine Option bei …“. |
| 5 | (Phase 4) Bei „reduzierte Bewegung“ liefen Übergänge noch mit 0,01 ms; der Skip-Link erschien dadurch verzögert | 2.4.7 / 2.4.11 | Übergänge und Animationen werden bei `prefers-reduced-motion` ganz abgeschaltet (`transition: none`, `animation: none`). |
| 6 | (Phase 4) Videoplayer ohne eigenen Fokusrahmen | 2.4.7 | Fokusrahmen am Player (`.trailer video:focus`, `:focus-within`) |

Seit Phase 4 prüft der Fokus-Test ein Raster von 7×7 Punkten pro Element statt 5 Punkten. Dadurch wurden die Punkte 5 und 6 überhaupt erst sichtbar.

## Umsetzung je Anforderung aus der Anleitung

| Anforderung | Umsetzung |
|---|---|
| `lang="de"`, semantisches HTML, Landmarks | `<html lang="de">`, `header`, `nav` (Haupt- und Footer-Navigation mit eigenem `aria-label`), `main`, `footer`, Abschnitte mit Überschrift |
| Skip-Link | „Zum Inhalt springen“ als erstes Element, sichtbar bei Fokus, Ziel `#inhalt` |
| Logische Überschriften | Genau ein `h1` pro Seite, keine übersprungenen Ebenen (automatisch geprüft) |
| Kontrast ≥ 4,5:1 | Farben in `style.css` (`:root`) berechnet und zusätzlich per Pixelmessung bestätigt |
| Sichtbarer Fokus | 3 px heller Rahmen (`#f3eee6`) mit Abstand auf allen Bedienelementen |
| Alles per Tastatur bedienbar | Nur native Links, Buttons und Formularelemente. Das Burger-Menü schließt mit Escape und gibt den Fokus zurück. Tabellen-Container sind fokussierbar und scrollbar. |
| Klickflächen ≥ 24×24 px (2.5.8) | Buttons und Navigationslinks mindestens 44 px hoch, Checkboxen und Optionsfelder 24 px; axe-Regel `target-size` bestanden |
| Fokus nicht vom Cookie-Banner verdeckt (2.4.11) | Banner ist nicht modal. `scroll-padding-bottom` und `padding-bottom` wachsen mit der Banner-Höhe, `scroll-padding-top` berücksichtigt den Sticky-Header. Per Tab-Durchlauf geprüft. |
| Formulare: Labels, Fehlermeldungen, aria-live | Jedes Feld hat ein `label`. Fehler stehen als Text am Feld (`aria-describedby`, `aria-invalid`) und gesammelt mit Sprungmarken oben. Statusmeldungen „In den Warenkorb gelegt“ und Mengenänderungen laufen über eine `aria-live`-Region. `autocomplete` für Name, E-Mail und Land (1.3.5). |
| Kein Autoplay | Der Trailer startet nur auf Klick (`controls`, `preload="metadata"`, kein `autoplay`). Es gibt keinen Ton, der von selbst startet. |
| Video mit Untertiteln (WebVTT) | Trailer (spiel.html#trailer) mit `<track kind="captions">` (Deutsch, standardmäßig eingeschaltet; beschreibt Musik und Geräusche, es gibt keine Sprache) und `<track kind="descriptions">` (Bildbeschreibung). Darunter eine sichtbare Textfassung mit allen Bild- und Toninhalten. axe-Regel `video-caption` bestanden. |
| Sound nur auf Klick | Die Klangmarke (ueber-uns.html#marken) spielt nur über den Button „Klangmarke abspielen“; die Ansage erfolgt über die Live-Region. Daneben steht eine Textbeschreibung des Klangs (1.2.1, Alternative für reine Audioinhalte). Im Test: kein `autoplay` auf der ganzen Website. |
| Bewegungsmarke | Startet nur über einen Button, dauert 2,6 s, läuft einmal und blinkt nicht (2.2.2, 2.3.1). Bei „Bewegung reduzieren“ wird nur das Endbild gezeigt, mit Hinweistext. Das SVG hat einen beschreibenden `title`. |
| Audiodeskription (1.2.5) | Der Trailer ist als Videofassung der darunter stehenden Textfassung gekennzeichnet und enthält keine zusätzlichen Informationen (Ausnahme „Medienalternative für Text“). Alle Texte im Bild sind dort und in der Beschreibungsspur enthalten. |
| Bewegung | Einblendungen und Hover-Effekte entfallen bei `prefers-reduced-motion`. Ohne JavaScript ist aller Inhalt sichtbar. |
| Einheitliche Hilfe (3.2.6) | Kontakt-Link an gleicher Stelle im Footer jeder Seite, „Support“ in der Hauptnavigation |

## Offene Punkte für spätere Phasen

- **Foto und Hörprobe:** Sobald der Projektinhaber die Medien von Wikimedia Commons einsetzt, braucht das Foto einen passenden `alt`-Text, und die Hörprobe muss `<audio controls>` ohne Autoplay sein. Danach `npm run pruefen` erneut ausführen.
- **Manuelle Prüfung mit Screenreader** (z. B. NVDA unter Windows) wurde nicht durchgeführt. Die automatischen Tests decken das nicht vollständig ab, deshalb wird ein kurzer Durchgang vor der Abgabe empfohlen.
- **Hinweis zu axe:** Für die Mengen-Buttons „+“ und „−“ im Warenkorb meldet axe `label-content-name-mismatch` als „unklar“. Der sichtbare Text ist nur ein Symbol, der zugängliche Name lautet „Eine Lizenz mehr: …“. WCAG 2.5.3 betrifft Text-Beschriftungen, nicht Symbole; das ist geprüft und so beabsichtigt.
- **Barrierefreiheitserklärung:** Den Text schreibt der Projektinhaber (siehe RECHTLICHES-TODO.md). Für den Abschnitt „Nicht barrierefreie Inhalte“ kann dieser Bericht als Grundlage dienen.
