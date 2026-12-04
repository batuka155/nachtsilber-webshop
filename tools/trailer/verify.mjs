// Prüft das erzeugte Video in Chrome: Dauer, Abmessungen, Tonspur hörbar, Bild nicht schwarz.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const __dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dir, "..", "a11y", "package.json"));
const puppeteer = require("puppeteer-core");
const ROOT = path.resolve(__dir, "..", ".."), PORT = 8131;
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "");
  const f = path.join(ROOT, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  const types = { ".webm": "video/webm", ".vtt": "text/vtt; charset=utf-8", ".html": "text/html; charset=utf-8" };
  res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
}).listen(PORT);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage();
await page.goto(`http://localhost:${PORT}/tools/trailer/trailer.html`);
const r = await page.evaluate(async () => {
  const v = document.createElement("video");
  v.src = "/assets/video/velmarath-trailer.webm"; v.muted = false; v.preload = "auto";
  document.body.appendChild(v);
  await new Promise(r => v.onloadedmetadata = r);
  const meta = { duration: v.duration, w: v.videoWidth, h: v.videoHeight };
  // Ton analysieren
  const ac = new AudioContext(); const src = ac.createMediaElementSource(v); const an = ac.createAnalyser(); an.fftSize = 2048;
  src.connect(an); an.connect(ac.destination);
  const levels = []; const c = document.createElement("canvas"); c.width = 160; c.height = 90; const cx = c.getContext("2d");
  const bright = [];
  v.currentTime = 0; await v.play();
  for (const t of [2, 8, 14, 20, 25]) {
    while (v.currentTime < t && !v.ended) await new Promise(r => setTimeout(r, 50));
    const buf = new Float32Array(an.fftSize); an.getFloatTimeDomainData(buf);
    levels.push(+Math.sqrt(buf.reduce((s, x) => s + x * x, 0) / buf.length).toFixed(4));
    cx.drawImage(v, 0, 0, 160, 90); const d = cx.getImageData(0, 0, 160, 90).data;
    let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2]; bright.push(+(sum / (d.length / 4) / 3).toFixed(1));
  }
  await new Promise(r => { if (v.ended) r(); else v.onended = r; });
  return { ...meta, durationAfterPlay: v.duration, audioRms: levels, avgBrightness: bright };
});
console.log(JSON.stringify(r));
await browser.close(); server.close();
