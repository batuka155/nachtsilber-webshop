// Erzeugt die Wortbildmarke und die Bewegungsmarke als SVG.
// Der Schriftzug wird mit opentype.js in Pfade umgewandelt (Schrift: Cormorant Garamond, SIL OFL 1.1),
// damit die Marke unabhängig von installierten Schriften identisch aussieht.
// Aufruf: cd tools/marke && npm install && node build-marke.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const __dir = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dir, "..", "..");
const OUT = path.join(ROOT, "assets", "img", "marke");
fs.mkdirSync(OUT, { recursive: true });

const fontFile = path.join(__dir, "node_modules", "@fontsource", "cormorant-garamond", "files", "cormorant-garamond-latin-600-normal.woff");
const fontSubFile = path.join(__dir, "node_modules", "@fontsource", "cormorant-garamond", "files", "cormorant-garamond-latin-500-normal.woff");
const toAB = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const font = opentype.parse(toAB(fs.readFileSync(fontFile)));
const fontSub = opentype.parse(toAB(fs.readFileSync(fontSubFile)));

// Text mit Laufweite in einen Pfad umwandeln
function textPath(f, str, x, baseline, size, tracking) {
  const p = new opentype.Path();
  const glyphs = f.stringToGlyphs(str);
  const scale = size / f.unitsPerEm;
  let cx = x;
  glyphs.forEach((g, i) => {
    p.extend(g.getPath(cx, baseline, size));
    cx += g.advanceWidth * scale + (i < glyphs.length - 1 ? tracking * size : 0);
    if (i < glyphs.length - 1) cx += f.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  return p;
}

// Laternen-Symbol (64er-Raster, identisch mit Favicon und Header)
const LANTERN = {
  ring: "M36 9a4 4 0 1 1-8 0a4 4 0 1 1 8 0z",
  cap: "M23 19l4-6h10l4 6z",
  body: "M23 19h18a2 2 0 0 1 2 2v24a2 2 0 0 1-2 2H23a2 2 0 0 1-2-2V21a2 2 0 0 1 2-2z",
  base: "M18 47h28l-4 6H22z",
  flame: "M32 25c6 7 5 14 0 17-5-3-6-10 0-17z"
};

// Layout
const L = 2.4;                // Skalierung des Symbols (64er-Raster -> 153 px)
const lanternBox = { x: 0, y: 0, w: 64 * L, h: 64 * L };
const wordSize = 104, wordX = lanternBox.w + 36;
const word = textPath(font, "NACHTSILBER", wordX, 0, wordSize, 0.12);
const wb = word.getBoundingBox();
// Großbuchstaben vertikal auf die Mitte des Laternenkörpers (y=33 im Raster) ausrichten
const capMid = (wb.y1 + wb.y2) / 2;
const shiftY = 33 * L - capMid - 10;
const wordD = textPath(font, "NACHTSILBER", wordX, shiftY, wordSize, 0.12);
const wbb = wordD.getBoundingBox();
const subSize = 30;
const subLine = textPath(fontSub, "INTERACTIVE", wordX + 4, wbb.y2 + 46, subSize, 0.62);
const sb = subLine.getBoundingBox();
// Unterzeile rechtsbündig auf die Breite des Schriftzugs strecken? Nein: linksbündig, Linie bis zum Ende
const ruleY = sb.y1 + (sb.y2 - sb.y1) / 2;
const width = Math.ceil(Math.max(wbb.x2, sb.x2) + 8);
const height = Math.ceil(Math.max(lanternBox.h, sb.y2 + 10));
const wordPath = wordD.toPathData(2);
const subPath = subLine.toPathData(2);

function lanternGroup(stroke, flame, extra = "") {
  return `<g transform="scale(${L})" fill="none" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"${extra}>
      <path class="bm-line" d="${LANTERN.ring}"/><path class="bm-line" d="${LANTERN.cap}"/><path class="bm-line" d="${LANTERN.body}"/><path class="bm-line" d="${LANTERN.base}"/>
      <path class="bm-flame" d="${LANTERN.flame}" fill="${flame}" stroke="none"/>
    </g>`;
}

function wortbildmarke({ text, accent, flame, title }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="t">
  <title id="t">${title}</title>
  <!-- Wortbildmarke „Nachtsilber Interactive“ © Nachtsilber Interactive. Schriftzug aus Cormorant Garamond (SIL OFL 1.1) in Pfade umgewandelt. -->
  ${lanternGroup(accent, flame)}
  <path d="${wordPath}" fill="${text}"/>
  <path d="${subPath}" fill="${accent}"/>
</svg>
`;
}

fs.writeFileSync(path.join(OUT, "wortbildmarke.svg"), wortbildmarke({ text: "#f3eee6", accent: "#d4675c", flame: "#f3e2c8", title: "Nachtsilber Interactive – Wortbildmarke" }));
fs.writeFileSync(path.join(OUT, "wortbildmarke-hell.svg"), wortbildmarke({ text: "#141216", accent: "#8f2a24", flame: "#c9733a", title: "Nachtsilber Interactive – Wortbildmarke (für helle Hintergründe)" }));

// ---------- Bewegungsmarke ----------
// Ablauf (2,6 s): Laterne zeichnet sich (0–0,7 s), Flamme entzündet sich (0,5–1,2 s),
// Lichtschein breitet sich aus (0,8–1,8 s), Schriftzug wird von links freigelegt (1,1–2,1 s),
// Unterzeile erscheint (1,8–2,6 s). Endzustand = Wortbildmarke.
const pad = 40;
const vbW = width + pad * 2, vbH = height + pad * 2;
const motionCss = `
.bm-line { stroke-dasharray: 120; stroke-dashoffset: 0; }
.bm-flame { transform-box: fill-box; transform-origin: 50% 100%; }
.bm-glow { transform-box: fill-box; transform-origin: 50% 50%; opacity: .55; }
.is-playing .bm-line { animation: bm-draw .7s ease-out both; }
.is-playing .bm-flame { animation: bm-ignite .7s .5s cubic-bezier(.2,.8,.3,1.4) both, bm-flicker 1.4s 1.2s ease-in-out 1; }
.is-playing .bm-glow { animation: bm-glow 1s .8s ease-out both; }
.is-playing .bm-word { animation: bm-reveal 1s 1.1s cubic-bezier(.2,.7,.2,1) both; }
.is-playing .bm-sub { animation: bm-fade .8s 1.8s ease-out both; }
@keyframes bm-draw { from { stroke-dashoffset: 120; } to { stroke-dashoffset: 0; } }
@keyframes bm-ignite { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes bm-flicker { 0%,100% { transform: scale(1); } 30% { transform: scale(.92,1.06); } 60% { transform: scale(1.04,.95); } }
@keyframes bm-glow { from { opacity: 0; transform: scale(.3); } to { opacity: .55; transform: scale(1); } }
@keyframes bm-reveal { from { clip-path: inset(0 100% 0 0); opacity: .2; } to { clip-path: inset(0 0 0 0); opacity: 1; } }
@keyframes bm-fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .is-playing * { animation: none !important; } }`;

function bewegungsInner(idPrefix) {
  return `<defs>
    <radialGradient id="${idPrefix}glow"><stop offset="0" stop-color="#f3e2c8" stop-opacity=".9"/><stop offset=".35" stop-color="#d4675c" stop-opacity=".35"/><stop offset="1" stop-color="#d4675c" stop-opacity="0"/></radialGradient>
  </defs>
  <g transform="translate(${pad} ${pad})">
    <circle class="bm-glow" cx="${32 * L}" cy="${33 * L}" r="${46 * L}" fill="url(#${idPrefix}glow)"/>
    ${lanternGroup("#d4675c", "#f3e2c8")}
    <path class="bm-word" d="${wordPath}" fill="#f3eee6"/>
    <path class="bm-sub" d="${subPath}" fill="#d4675c"/>
  </g>`;
}

// Eigenständige Datei: spielt beim Öffnen einmal ab
fs.writeFileSync(path.join(OUT, "bewegungsmarke.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" width="${vbW}" height="${vbH}" class="is-playing" role="img" aria-labelledby="t">
  <title id="t">Nachtsilber Interactive – Bewegungsmarke: Die Laterne zeichnet sich, die Flamme entzündet sich, der Schriftzug erscheint.</title>
  <!-- Bewegungsmarke © Nachtsilber Interactive. Dauer 2,6 s, einmaliger Ablauf. -->
  <style>${motionCss}</style>
  <rect width="100%" height="100%" fill="#0d0d0f"/>
  ${bewegungsInner("f-")}
</svg>
`);

// Inline-Version für ueber-uns.html (zwischen den Markierungen einsetzen)
const inline = `<!-- MARKE:BEWEGUNG START (erzeugt von tools/marke/build-marke.mjs) -->
        <svg class="bewegungsmarke-svg" viewBox="0 0 ${vbW} ${vbH}" role="img" aria-labelledby="bm-title">
          <title id="bm-title">Bewegungsmarke: Die Laterne zeichnet sich, die Flamme entzündet sich, der Schriftzug „Nachtsilber Interactive“ erscheint.</title>
          ${bewegungsInner("bm-")}
        </svg>
        <!-- MARKE:BEWEGUNG ENDE -->`;
fs.writeFileSync(path.join(__dir, "bewegungsmarke-inline.html"), inline);
fs.writeFileSync(path.join(__dir, "bewegungsmarke.css"), motionCss.trim() + "\n");

const page = path.join(ROOT, "ueber-uns.html");
let html = fs.readFileSync(page, "utf8");
const re = /<!-- MARKE:BEWEGUNG START[\s\S]*?<!-- MARKE:BEWEGUNG ENDE -->/;
if (re.test(html)) { html = html.replace(re, inline); fs.writeFileSync(page, html); console.log("ueber-uns.html: Bewegungsmarke aktualisiert"); }
else console.log("Hinweis: Markierung MARKE:BEWEGUNG nicht in ueber-uns.html gefunden – Inline-Version liegt in tools/marke/bewegungsmarke-inline.html");
console.log(`Wortbildmarke ${width}×${height}, Bewegungsmarke ${vbW}×${vbH}`);
