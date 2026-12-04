// A11y-Prüfung: axe-core (WCAG 2.0/2.1/2.2 A+AA + Best Practices) über alle Seiten und Zustände,
// dazu eine eigene Prüfung für WCAG 2.4.11 (Fokus nicht verdeckt) per Tab-Durchlauf.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";
const __dir = path.dirname(fileURLToPath(import.meta.url));
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";


const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dir, "..", "..");
const OUT = process.argv[2] || path.join(__dir, "results-axe.json");
const PORT = 8124;
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".wav": "audio/wav", ".txt": "text/plain; charset=utf-8", ".vtt": "text/vtt; charset=utf-8", ".webm": "video/webm", ".mp4": "video/mp4", ".png": "image/png", ".jpg": "image/jpeg" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "") || "index.html";
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(PORT);

const PAGES = ["index", "spiel", "shop", "warenkorb", "kasse", "ueber-uns", "news", "lizenz", "kontakt", "impressum", "datenschutz", "barrierefreiheit", "medien"];
const CART = JSON.stringify({ "velmarath-deluxe": 1, "dlc-abtei": 2 });
const CONSENT = JSON.stringify({ necessary: true, analytics: false, date: "2026-01-01T00:00:00Z" });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-first-run", "--no-default-browser-check"]
});

async function newPage({ width = 1280, height = 900, reduced = true, storage = {} } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  if (reduced) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("requestfailed", r => { if (r.failure() && r.failure().errorText === "net::ERR_ABORTED" && /\.(webm|mp4|ogg|mp3)$/.test(r.url())) return; /* Medien-Vorabrequest, normal */ errors.push("Request failed: " + r.url()); });
  page.on("request", r => { if (!r.url().startsWith(`http://localhost:${PORT}`) && !r.url().startsWith("data:")) errors.push("EXTERNE ANFRAGE: " + r.url()); });
  await page.evaluateOnNewDocument((s) => {
    if (sessionStorage.getItem("__seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    sessionStorage.setItem("__seeded", "1");
  }, storage);
  return { page, errors };
}

async function runAxe(page) {
  await page.evaluate(AXE);
  return page.evaluate(async () => {
    const r = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
      resultTypes: ["violations", "incomplete"]
    });
    const map = v => ({ id: v.id, impact: v.impact, help: v.help, tags: v.tags.filter(t => t.startsWith("wcag")), nodes: v.nodes.length,
      samples: v.nodes.slice(0, 4).map(n => ({ target: n.target.join(" "), html: n.html.slice(0, 160), summary: (n.failureSummary || "").slice(0, 300) })) });
    return { violations: r.violations.map(map), incomplete: r.incomplete.map(map) };
  });
}

// WCAG 2.4.11: Fokus darf nicht vollständig verdeckt sein (Header/Cookie-Banner)
async function focusObscured(page, maxTabs = 200) {
  const fwd = await focusPass(page, maxTabs, false);
  const back = await focusPass(page, maxTabs, true);
  focusStats.push(fwd.count + back.count);
  return [...fwd.problems, ...back.problems.map(p => ({ ...p, problem: p.problem + " (Shift+Tab)" }))];
}
async function focusPass(page, maxTabs, reverse) {
  const problems = [];
  let first = null, count = 0;
  for (let i = 0; i < maxTabs; i++) {
    if (reverse) { await page.keyboard.down("Shift"); await page.keyboard.press("Tab"); await page.keyboard.up("Shift"); }
    else await page.keyboard.press("Tab");
    await new Promise(r => setTimeout(r, 15));
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const b = el.getBoundingClientRect();
      const label = (el.tagName + " " + (el.id ? "#" + el.id + " " : "") + (el.innerText || el.getAttribute("aria-label") || el.name || "")).trim().slice(0, 70);
      if (b.width === 0 && b.height === 0) return { label, sig: label + b.x + b.y, hidden: true };
      const pts = []; for (let gx = 0; gx <= 6; gx++) for (let gy = 0; gy <= 6; gy++) pts.push([b.left + 2 + (b.width - 4) * gx / 6, b.top + 2 + (b.height - 4) * gy / 6]);
      const visible = pts.some(([x, y]) => {
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
        const hit = document.elementFromPoint(x, y);
        return hit && (hit === el || el.contains(hit) || hit.contains(el) || (el.labels && [...el.labels].some(l => l.contains(hit))));
      });
      const style = getComputedStyle(el);
      return { label, sig: el.outerHTML.slice(0, 120) + b.x + b.y, visible, outline: style.outlineStyle !== "none" || style.boxShadow !== "none" };
    });
    if (!info) continue;
    if (first && info.sig === first) break;
    if (!first) first = info.sig;
    count++;
    if (info.hidden) problems.push({ el: info.label, problem: "fokussiert, aber ohne Größe (unsichtbar)" });
    else if (!info.visible) problems.push({ el: info.label, problem: "Fokus vollständig verdeckt oder außerhalb des Viewports" });
    else if (!info.outline) problems.push({ el: info.label, problem: "kein sichtbarer Fokusindikator (outline/box-shadow)" });
  }
  return { problems, count };
}
const focusStats = [];

const results = [];
async function scenario(name, url, opts, action) {
  const { page, errors } = await newPage(opts);
  await page.goto(`http://localhost:${PORT}/${url}`, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  if (action) await action(page);
  const axe = await runAxe(page);
  let focus = [];
  if (opts && opts.focusCheck) {
    await page.goto(`http://localhost:${PORT}/${url}`, { waitUntil: "networkidle0" });
    focus = await focusObscured(page);
  }
  results.push({ name, url, errors, ...axe, focus });
  console.log(`${name.padEnd(40)} Verstöße: ${axe.violations.length}  unklar: ${axe.incomplete.length}  Fokus: ${focus.length}  Fehler: ${errors.length}`);
  await page.close();
}

const submit = sel => async page => { await page.evaluate(s => document.querySelector(s).requestSubmit(), sel); await new Promise(r => setTimeout(r, 200)); };

for (const p of PAGES) {
  await scenario(`${p} (Erstbesuch, Banner sichtbar)`, `${p}.html`, { focusCheck: true });
  await scenario(`${p} (nach Einwilligung)`, `${p}.html`, { storage: { "ns-consent": CONSENT }, focusCheck: true });
}
await scenario("warenkorb (mit Artikeln)", "warenkorb.html", { storage: { "ns-consent": CONSENT, "ns-cart": CART }, focusCheck: true });
await scenario("kasse (mit Artikeln, Fehler angezeigt)", "kasse.html", { storage: { "ns-consent": CONSENT, "ns-cart": CART } }, submit("#checkout-form"));
await scenario("kasse (abgeschlossen)", "kasse.html", { storage: { "ns-consent": CONSENT, "ns-cart": CART } }, async page => {
  await page.type("#co-name", "Test Person"); await page.type("#co-email", "test@beispiel.at");
  await page.select("#co-land", "Österreich"); await page.click("#zahlung-karte"); await page.click("#co-lizenz"); await page.click("#co-ruecktritt");
  await submit("#checkout-form")(page);
});
await scenario("kontakt (Fehler angezeigt)", "kontakt.html", { storage: { "ns-consent": CONSENT } }, submit("#contact-form"));
await scenario("index (mobil 375px, Menü offen, Banner)", "index.html", { width: 375, height: 740, focusCheck: true }, async page => { await page.click(".nav-toggle"); });
await scenario("kasse (mobil 375px, Banner)", "kasse.html", { width: 375, height: 740, storage: { "ns-cart": CART }, focusCheck: true });
await scenario("index (ohne reduzierte Bewegung)", "index.html", { reduced: false, storage: { "ns-consent": CONSENT } }, async page => {
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); await new Promise(r => setTimeout(r, 1200)); });
});
// 400 % Zoom / Reflow (WCAG 1.4.10): 320 CSS-Pixel breit, kein horizontales Scrollen
const reflow = [];
for (const p of PAGES) {
  const { page } = await newPage({ width: 320, height: 640, storage: { "ns-consent": CONSENT, "ns-cart": CART } });
  await page.goto(`http://localhost:${PORT}/${p}.html`, { waitUntil: "networkidle0" });
  const r = await page.evaluate(() => {
    const over = [...document.querySelectorAll("body *")].filter(e => { const b = e.getBoundingClientRect(); return b.right > innerWidth + 1 && !e.closest(".table-wrap") && getComputedStyle(e).position !== "fixed"; }).slice(0, 5).map(e => e.tagName + "." + e.className + " " + Math.round(e.getBoundingClientRect().right));
    return { scroll: document.documentElement.scrollWidth > innerWidth, over };
  });
  if (r.scroll || r.over.length) reflow.push({ page: p, ...r });
  await page.close();
}
console.log("Reflow-Probleme (320px):", JSON.stringify(reflow));

// WCAG 1.4.12 Textabstände: keine abgeschnittenen Texte
const spacing = [];
for (const p of PAGES) {
  const { page } = await newPage({ width: 1280, height: 900, storage: { "ns-consent": CONSENT, "ns-cart": CART } });
  await page.goto(`http://localhost:${PORT}/${p}.html`, { waitUntil: "networkidle0" });
  await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }" });
  await new Promise(r => setTimeout(r, 100));
  const clipped = await page.evaluate(() => [...document.querySelectorAll("body *")].filter(e => {
    const cs = getComputedStyle(e);
    if (!/(hidden|clip)/.test(cs.overflow + cs.overflowX + cs.overflowY) || e.closest(".visually-hidden") || !e.innerText || !e.innerText.trim()) return false;
    return e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2;
  }).map(e => e.tagName + "." + e.className + " " + e.scrollWidth + "/" + e.clientWidth + " " + e.scrollHeight + "/" + e.clientHeight).slice(0, 5));
  if (clipped.length) spacing.push({ page: p, clipped });
  await page.close();
}
console.log("Textabstand-Probleme:", JSON.stringify(spacing));

// WCAG 2.2.2: Pause-Schalter für die Nebel-Animation
const { page: mp } = await newPage({ reduced: false, storage: { "ns-consent": CONSENT } });
await mp.goto(`http://localhost:${PORT}/index.html`, { waitUntil: "networkidle0" });
const motion = await mp.evaluate(() => {
  const btn = document.querySelector("[data-motion-toggle]"); const hero = document.querySelector(".hero");
  const before = getComputedStyle(hero, "::before").animationPlayState;
  btn.click();
  return { visible: !!btn.offsetWidth, before, after: getComputedStyle(hero, "::before").animationPlayState, pressed: btn.getAttribute("aria-pressed") };
});
await mp.close();
console.log("Pause-Schalter:", JSON.stringify(motion));

// Marken: Klangmarke und Bewegungsmarke starten nur auf Klick
const { page: bp, errors: bErr } = await newPage({ reduced: false, storage: { "ns-consent": CONSENT } });
await bp.goto(`http://localhost:${PORT}/ueber-uns.html`, { waitUntil: "networkidle0" });
const brand = await bp.evaluate(async () => {
  const mark = document.querySelector("[data-motion-mark]");
  const before = { playing: mark.classList.contains("is-playing"), anims: mark.getAnimations({ subtree: true }).length };
  document.querySelector("[data-play-motion]").click();
  await new Promise(r => setTimeout(r, 100));
  const after = { playing: mark.classList.contains("is-playing"), anims: mark.getAnimations({ subtree: true }).length };
  const autoplayMedia = [...document.querySelectorAll("audio[autoplay], video[autoplay]")].length;
  document.querySelector("[data-play-audio]").click();
  await new Promise(r => setTimeout(r, 400));
  return { before, after, autoplayMedia, live: document.getElementById("live-region").textContent };
});
await bp.close();
brand.errors = bErr;
console.log("Marken:", JSON.stringify(brand));
console.log("Per Tab erreichte Elemente (vor + zurück, Summe über Szenarien):", focusStats.reduce((a, b) => a + b, 0), "Minimum je Szenario:", Math.min(...focusStats));

fs.writeFileSync(OUT, JSON.stringify({ date: new Date().toISOString(), results, reflow, spacing, motion, brand, focusStats }, null, 2));
await browser.close();
server.close();
