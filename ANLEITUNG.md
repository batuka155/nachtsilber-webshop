# Projektanleitung: Webshop für ein Gaming-Start-up

Diese Datei enthält die Angabe der Übung und alle Arbeitsanweisungen. Jede KI, die an diesem Projekt arbeitet, liest zuerst diese Datei und danach PROJEKT-STATUS.md.

---

## Teil A – Angabe der Übung

Sie sind der Eigentümer eines Start-Ups und vertreiben Software über einen Webshop im Internet. Im Rahmen dieser Übung entwickeln Sie einen Webshop für Ihr Start-Up.

### Aufgabe 0 – Vorbereitung
- Definieren Sie das Softwareprodukt, das Sie im Internet vertreiben: Funktionen, Zielgruppe, …
- Definieren Sie Ihr Unternehmen: Unternehmensname, Standort, Anzahl der Mitarbeiter, …
- Definieren Sie das Geschäftsmodell, z. B. Abo, Einmalverkauf, Freemium

### Aufgabe 1 – Barrierefreiheit
- Die Website ist WCAG 2.2 AA konform.
- Die Website ist visuell ansprechend und konsistent gestaltet: Farbschema, Typografie, Layout.
- Die Website enthält eine Barrierefreiheitserklärung.
- Hilfreiche Tools: WAVE, AXE DevTools

### Aufgabe 2 – Urheberrecht
- Mehrere Medienarten integrieren: Bilder, Grafiken, Videos, Sounds, Schriftarten, Texte.
- Urheberrechtshinweise und Lizenzen aller verwendeten Medien dokumentieren.
- Verwertungsrechte sicherstellen für Bilder, Grafiken, Videos, Animationen, Musik, Soundeffekte, Schriftarten und Texte.
- Hilfreiche Tools: Wikimedia Commons

### Aufgabe 3 – Marke
- Drei unterschiedliche Markenformen designen. Wortmarke und Wortbildmarke gelten als redundant und zählen nur als eine.
- „About us“-Seite, die die Marken und ihre Bedeutung erklärt.
- Marken den passenden Nizza-Klassen zuordnen.
- Kein Markenrecht verletzen: Wortwahl, Bildwahl, Farbwahl, Positionswahl, Formwahl.
- Hilfreiche Tools: EUIPO eSearch, Madrid Monitor, TMview, seeip

### Aufgabe 4 – Lizenz
- „Lizenz“-Seite erstellen
- Definieren, welche Nutzungsrechte durch den Kauf erworben werden
- Definieren, welche Rechte beim Unternehmen verbleiben
- Haftungsbeschränkungen formulieren

### Aufgabe 5 – Datenschutz
- Datenschutzerklärung erstellen
- Typische Webshop-Prozesse berücksichtigen: Kontaktformular, Analyse-Tools, Cookies, auch wenn sie nur gemockt sind

### Aufgabe 6 – Gewerbe
- Kontaktseite erstellen
- Impressum gemäß § 24 Mediengesetz erstellen

### Rahmenbedingungen
- Sprache frei wählbar, kein Backend nötig, alle Prozesse dürfen gemockt sein, statische Website erlaubt
- Abgabe über einen Link, unter dem der Webshop bis Semesterende erreichbar ist, z. B. GitHub Pages

---

## Teil B – Arbeitsauftrag

Baue den Webshop als statische Website mit HTML, CSS und JavaScript, ohne Build-Schritt, sodass sie direkt auf GitHub Pages läuft.

### Grundregeln
- Halte PROJEKT-STATUS.md immer aktuell: erledigt, offen, nächster Schritt. Eine andere KI muss jederzeit weitermachen können.
- Arbeite in Phasen und committe nach jeder Phase mit Git.
- Keine externen Ressourcen: keine CDNs, kein Google Fonts, keine echten Tracker. Alles liegt lokal im Repo.
- Alle Prozesse sind gemockt: Warenkorb mit localStorage, Checkout ohne echte Zahlung, Kontaktformular ohne Versand, Analytics nur als Attrappe.
- Sprache der Website: Deutsch.

### Rechtliche Texte schreibe ich selbst
Betrifft: Impressum, Datenschutzerklärung, Barrierefreiheitserklärung, Lizenzbedingungen und Haftung, Cookie-Banner-Text, Ergebnis der Markenrecherche.
- Lege Seitenstruktur und Überschriften an, aber schreib keine Rechtstexte.
- Markiere jede Stelle im Code mit `<!-- TODO RECHTLICH: was hierhin gehört -->` und sichtbar auf der Seite mit einem gelben Kasten `[[RECHTLICH AUSFÜLLEN: ...]]`.
- Liste alle Stellen in RECHTLICHES-TODO.md: Datei, Abschnitt, was hingehört, zugehörige Aufgabe.
- Die Datenschutzerklärung bekommt als Gliederung alle Verarbeitungen, die die Seite wirklich hat: Kontaktformular, Warenkorb, Checkout, Cookies, Analytics-Mock, Hosting über GitHub Pages.

---

## Teil C – Design-Inspiration

Die Website soll wirken wie die Seite eines großen Videospielstudios, z. B. https://www.fromsoftware.jp/ww/, aber **komplett eigenständig** sein.

**Verboten:** Bilder, Logos, Spielnamen, Texte oder Schriftzüge von FromSoftware oder anderen Studios verwenden oder das Layout 1:1 nachbauen. Die Übung prüft genau Urheber- und Markenrecht.

**Gewünschter Stil:**
- Dunkel, düster und edel: fast schwarzer Hintergrund, helle Schrift, eine dezente Akzentfarbe wie Gold, Bronze oder gedämpftes Rot
- Atmosphäre wie bei Dark-Fantasy-Spielen: Nebel, Ruinen, Licht und Schatten. Umsetzung mit eigenen SVG-Grafiken, Verläufen und CSS-Effekten
- Startseite mit großem, vollflächigem Hero-Bereich für das Hauptspiel: Titel, kurzer Slogan, Buttons „Jetzt kaufen“ und „Trailer ansehen“
- Darunter große Produkt-Kacheln oder Banner pro Edition oder DLC mit Erscheinungsdatum, Genre und Spieleranzahl
- Schlichte, schmale Navigation oben, z. B. Spiel, Shop, Über uns, News, Support. Auf dem Handy als zugängliches Burger-Menü
- Viel Leerraum, ruhige Typografie: elegante Serifenschrift für Überschriften, gut lesbare Schrift für Fließtext. Beide unter Open Font License und lokal eingebunden
- Dezente Einblend-Animationen beim Scrollen und ein leichter Hover-Effekt auf Kacheln. Alles abschaltbar über prefers-reduced-motion
- Footer schlicht und dunkel mit allen Pflichtlinks
- Trotz dunklem Design Kontrast mindestens 4.5:1 für Text

---

## Teil D – Phasen

### Phase 1 – Konzept, Aufgabe 0
Schlag in KONZEPT.md ein fiktives Gaming-Start-up vor:
- Produkt: ein Videospiel im Dark-Fantasy-Stil, mit Funktionen, Zielgruppe und Plattformen
- Unternehmen: Name, Standort Wien, Mitarbeiterzahl, Gründungsjahr
- Geschäftsmodell: z. B. Einmalkauf mit Editionen und DLCs oder Freemium
- Einen Firmen- und Spielnamen, der keinem bekannten Spiel oder Studio ähnelt

**Danach anhalten und auf mein OK warten.**

### Phase 2 – Seiten und Grundgerüst
Seiten: Startseite, Spiel, Shop mit Editionen, Warenkorb, Checkout-Mock, About us, News, Lizenz, Kontakt, Impressum, Datenschutz, Barrierefreiheit, Medien und Lizenzen.
Design nach Teil C. Footer auf jeder Seite mit Links zu Impressum, Datenschutz, Barrierefreiheit, Lizenz und Medien.

### Phase 3 – Barrierefreiheit, WCAG 2.2 AA
- lang="de", semantisches HTML, Landmarks, Skip-Link, logische Überschriften
- Kontrast mindestens 4.5:1, sichtbarer Fokus, alles per Tastatur bedienbar
- Klickflächen mindestens 24x24 px, Fokus wird nicht vom Cookie-Banner verdeckt
- Formulare mit Labels, verständlichen Fehlermeldungen und aria-live
- Kein Autoplay, Video mit Untertiteln als WebVTT, Sound nur auf Klick
- Prüfe mit axe-core oder pa11y per npx und behebe alle Fehler. Ergebnis in A11Y-BERICHT.md

### Phase 4 – Medien und Urheberrecht
Medienarten: Bilder, Grafiken, Animation oder Video, Sound, Schriftart, Texte.
- Logo, Grafiken, Hintergründe, Animation und Sound selbst erstellen, z. B. als SVG, CSS-Animation und mit Web Audio erzeugten Sound. Dann liegen die Rechte bei uns.
- Schriftarten unter Open Font License lokal einbinden, Lizenzdateien mit ins Repo
- Fotos, Videos oder Musik von Wikimedia Commons oder ähnlichen Quellen: Platzhalter einbauen und mit `<!-- TODO URHEBERRECHT -->` markieren. Diese Medien suche ich selbst aus.
- Seite „Medien und Lizenzen“ als Tabelle: Medium, Art, Urheber, Quelle, Lizenz, Link. Fehlende Angaben als TODO markieren.

### Phase 5 – Marke
Drei unterschiedliche Markenformen:
1. Wortbildmarke: Logo mit Schriftzug
2. Klangmarke: kurzer Sound-Jingle
3. Bewegungsmarke: animiertes Logo

About-us-Seite: Erklärung jeder Marke und ihrer Bedeutung, passende Nizza-Klassen als Vorschlag, z. B. 9, 41 und 42.
Abschnitt Markenrecherche zu Wort, Bild, Farbe, Form und Position als TODO RECHTLICH. Die Recherche mache ich selbst.

### Phase 6 – Abschluss
README.md mit Projektbeschreibung, Anleitung für GitHub Pages und Link-Platzhalter. Alles committen und PROJEKT-STATUS.md aktualisieren.
