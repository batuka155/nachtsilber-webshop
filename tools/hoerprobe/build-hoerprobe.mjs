// Rendert die Hörprobe (hoerprobe.html) in Headless-Chrome mit OfflineAudioContext und speichert sie als WAV.
// Aufruf: cd tools/hoerprobe && node build-hoerprobe.mjs   (puppeteer-core aus tools/a11y wird mitbenutzt)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const __dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dir, "..", "a11y", "package.json"));
const puppeteer = require("puppeteer-core");
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ROOT = path.resolve(__dir, "..", ".."), PORT = 8133;
const server = http.createServer((req, res) => {
  const f = path.join(__dir, "hoerprobe.html");
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); fs.createReadStream(f).pipe(res);
}).listen(PORT);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.goto(`http://localhost:${PORT}/`);
const b64 = await page.evaluate(() => window.renderWav());
const outDir = path.join(ROOT, "assets", "audio"); fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, "hoerprobe-laternenlicht.wav");
fs.writeFileSync(file, Buffer.from(b64, "base64"));
console.log("Gespeichert:", file, Math.round(fs.statSync(file).size / 1024), "KB");
await browser.close(); server.close();
