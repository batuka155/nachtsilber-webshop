// Nimmt den Trailer in Headless-Chrome auf und speichert Video und Standbild unter assets/video/.
// Aufruf: cd tools/trailer && node record.mjs   (puppeteer-core aus tools/a11y wird mitbenutzt)
//         node record.mjs frames   -> nur Vorschaubilder einzelner Zeitpunkte in tools/trailer/frames/
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dir, "..", "a11y", "package.json"));
const puppeteer = require("puppeteer-core");
const ROOT = path.resolve(__dir, "..", "..");
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 8130;
const TYPES = { ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".js": "text/javascript" };

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "");
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
}).listen(PORT);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--autoplay-policy=no-user-gesture-required"], protocolTimeout: 180000 });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
page.on("pageerror", e => console.error("Seitenfehler:", e));
await page.goto(`http://localhost:${PORT}/tools/trailer/trailer.html`, { waitUntil: "networkidle0" });

const outDir = path.join(ROOT, "assets", "video");
fs.mkdirSync(outDir, { recursive: true });

if (process.argv[2] === "frames") {
  const fd = path.join(__dir, "frames"); fs.mkdirSync(fd, { recursive: true });
  for (const t of [3.5, 9.5, 15.5, 21.5, 25.5]) {
    const b64 = await page.evaluate(t => window.poster(t), t);
    fs.writeFileSync(path.join(fd, `t${t}.jpg`), Buffer.from(b64, "base64"));
  }
  console.log("Vorschaubilder in", fd);
} else {
  const poster = await page.evaluate(() => window.poster(21.5));
  fs.writeFileSync(path.join(outDir, "velmarath-trailer-standbild.jpg"), Buffer.from(poster, "base64"));
  console.log("Aufnahme läuft (ca. 30 s) …");
  const { mime, base64, seconds } = await page.evaluate(() => window.record());
  const file = path.join(outDir, "velmarath-trailer.webm");
  fs.writeFileSync(file, Buffer.from(base64, "base64"));
  console.log("Gespeichert:", mime, Math.round(Buffer.from(base64, "base64").length / 1024), "KB,", seconds.toFixed(2), "s");
  // MediaRecorder schreibt keine Gesamtdauer – nachtragen, damit Player Länge und Zeitleiste anzeigen
  const { execFileSync } = await import("node:child_process");
  console.log(execFileSync(process.execPath, [path.join(__dir, "fix-duration.mjs"), file, seconds.toFixed(3)]).toString().trim());
}
await browser.close(); server.close();
