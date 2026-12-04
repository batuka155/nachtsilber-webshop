// Pixelgenaue Kontrastprüfung: Textfarbe gegen den hellsten (bzw. dunkelsten) echten Hintergrundpixel
// hinter jedem Textstück. Ergänzt axe dort, wo es Verläufe/Pseudo-Elemente nicht auswerten kann.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";
const __dir = path.dirname(fileURLToPath(import.meta.url));
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

import { PNG } from "pngjs";

const ROOT = path.resolve(__dir, "..", ".."), PORT = 8126;
const OUT = process.argv[2] || path.join(__dir, "results-kontrast.json");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".wav": "audio/wav", ".jpg": "image/jpeg", ".vtt": "text/vtt; charset=utf-8", ".webm": "video/webm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "") || "index.html";
  const f = path.join(ROOT, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
}).listen(PORT);

const PAGES = ["index", "spiel", "shop", "warenkorb", "kasse", "ueber-uns", "news", "lizenz", "kontakt", "impressum", "datenschutz", "barrierefreiheit", "medien"];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

const lum = ([r, g, b]) => { const c = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

const failures = [];
let checked = 0, minSeen = 99, minWhere = "";
for (const [w, h] of [[1280, 900], [375, 740]]) {
  for (const p of PAGES) {
    for (const banner of [false, true]) {
      if (banner && w !== 1280) continue;
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: h });
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.evaluateOnNewDocument((b) => {
        localStorage.clear();
        if (!b) localStorage.setItem("ns-consent", '{"necessary":true,"analytics":false}');
        localStorage.setItem("ns-cart", '{"velmarath-deluxe":1,"dlc-abtei":2}');
      }, banner);
      await page.goto(`http://localhost:${PORT}/${p}.html`, { waitUntil: "networkidle0" });
      await page.evaluate(() => document.fonts.ready);
      // Fehlerzustände sichtbar machen, damit auch Fehlermeldungen gemessen werden
      await page.evaluate(() => { const f = document.querySelector("form[data-validate]"); if (f) { f.requestSubmit(); window.scrollTo(0, 0); } });
      await new Promise(r => setTimeout(r, 150));
      const runs = await page.evaluate(() => {
        const out = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = walker.nextNode())) {
          if (!n.textContent.trim()) continue;
          const el = n.parentElement;
          if (el.closest(".visually-hidden, [hidden], noscript, script, style, .skip-link")) continue;
          const cs = getComputedStyle(el);
          if (cs.visibility === "hidden" || cs.display === "none") continue;
          const range = document.createRange(); range.selectNodeContents(n);
          const rects = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1);
          if (!rects.length) continue;
          const m = cs.color.match(/[\d.]+/g).map(Number);
          const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight, 10);
          const large = size >= 24 || (size >= 18.66 && weight >= 700);
          out.push({ text: n.textContent.trim().slice(0, 50), sel: el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""),
            color: m.slice(0, 3), alpha: m[3] ?? 1, large, inConsent: !!el.closest("#consent"), rects: rects.map(r => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height })) });
        }
        return out;
      });
      // Text unsichtbar machen und Seite fotografieren
      await page.addStyleTag({ content: "*, *::before, *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; } .consent { position: absolute !important; bottom: auto !important; top: var(--consent-top) !important; }" });
      if (banner) await page.evaluate(() => { const c = document.getElementById("consent"); document.documentElement.style.setProperty("--consent-top", (scrollY + innerHeight - c.offsetHeight) + "px"); });
      const buf = await page.screenshot({ fullPage: true, type: "png" });
      const png = PNG.sync.read(Buffer.from(buf));
      const px = (x, y) => { x = Math.max(0, Math.min(png.width - 1, Math.round(x))); y = Math.max(0, Math.min(png.height - 1, Math.round(y))); const i = (y * png.width + x) * 4; return [png.data[i], png.data[i + 1], png.data[i + 2]]; };
      for (const run of runs) {
        if (banner !== run.inConsent) continue; // Banner-Texte im Banner-Durchlauf, Seitentexte ohne Banner
        let worst = 99, worstBg = null;
        for (const r of run.rects) {
          for (let yy = r.y + 1; yy < r.y + r.h - 1; yy += Math.max(1, r.h / 6)) {
            for (let xx = r.x + 1; xx < r.x + r.w - 1; xx += Math.max(1, r.w / 24)) {
              const bg = px(xx, yy);
              const fg = run.alpha < 1 ? run.color.map((c, i) => c * run.alpha + bg[i] * (1 - run.alpha)) : run.color;
              const cr = ratio(fg, bg);
              if (cr < worst) { worst = cr; worstBg = bg; }
            }
          }
        }
        checked++;
        if (worst < minSeen) { minSeen = worst; minWhere = `${p} ${w}px: ${run.sel} „${run.text}“`; }
        const need = run.large ? 3 : 4.5;
        if (worst < need) failures.push({ page: p, viewport: w, banner, sel: run.sel, text: run.text, ratio: +worst.toFixed(2), need, color: run.color, bg: worstBg });
      }
      await page.close();
    }
  }
}
const uniq = [...new Map(failures.map(f => [f.page + f.viewport + f.sel + f.text, f])).values()];
fs.writeFileSync(OUT, JSON.stringify({ checked, minSeen: +minSeen.toFixed(2), minWhere, failures: uniq }, null, 2));
console.log(`Geprüfte Textstücke: ${checked}. Niedrigster Kontrast: ${minSeen.toFixed(2)} (${minWhere}). Unter Grenzwert: ${uniq.length}`);
uniq.slice(0, 40).forEach(f => console.log(`  ${f.page} ${f.viewport}px${f.banner ? " [Banner]" : ""}: ${f.sel} „${f.text}“ ${f.ratio}:1 (nötig ${f.need}) bg=${f.bg}`));
await browser.close(); server.close();
