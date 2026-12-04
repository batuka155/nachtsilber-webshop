// Trägt die Dauer in ein von MediaRecorder erzeugtes WebM ein (Segment > Info > Duration).
// Aufruf: node fix-duration.mjs <datei.webm> <sekunden>
import fs from "node:fs";

const [file, secondsArg] = process.argv.slice(2);
const buf = fs.readFileSync(file);

function readId(pos) {
  const first = buf[pos]; let len = 1;
  while (len <= 4 && !(first & (0x80 >> (len - 1)))) len++;
  let id = 0; for (let i = 0; i < len; i++) id = id * 256 + buf[pos + i];
  return { id, len };
}
function readSize(pos) {
  const first = buf[pos]; let len = 1;
  while (len <= 8 && !(first & (0x80 >> (len - 1)))) len++;
  let v = first & (0xff >> len); let unknown = v === (0xff >> len);
  for (let i = 1; i < len; i++) { v = v * 256 + buf[pos + i]; if (buf[pos + i] !== 0xff) unknown = false; }
  return { size: v, len, unknown };
}
function encodeSize(v, len) {
  const out = Buffer.alloc(len);
  for (let i = len - 1; i >= 0; i--) { out[i] = v % 256; v = Math.floor(v / 256); }
  out[0] |= 0x80 >> (len - 1);
  return out;
}

// EBML-Header überspringen
let p = 0;
let h = readId(p); let s = readSize(p + h.len);
if (h.id !== 0x1a45dfa3) throw new Error("Kein EBML");
p += h.len + s.len + s.size;
// Segment
h = readId(p); if (h.id !== 0x18538067) throw new Error("Kein Segment");
const segSizePos = p + h.len; const seg = readSize(segSizePos);
let q = segSizePos + seg.len;
// Info suchen
while (q < buf.length) {
  const id = readId(q); const sz = readSize(q + id.len);
  if (id.id === 0x1549a966) {
    const infoStart = q + id.len + sz.len, infoEnd = infoStart + sz.size;
    let r = infoStart, scale = 1000000, hasDuration = false;
    while (r < infoEnd) {
      const cid = readId(r); const csz = readSize(r + cid.len);
      const dpos = r + cid.len + csz.len;
      if (cid.id === 0x2ad7b1) { scale = 0; for (let i = 0; i < csz.size; i++) scale = scale * 256 + buf[dpos + i]; }
      if (cid.id === 0x4489) hasDuration = true;
      r = dpos + csz.size;
    }
    if (hasDuration) { console.log("Dauer bereits vorhanden – nichts zu tun."); process.exit(0); }
    const durVal = Number(secondsArg) * 1e9 / scale;
    const durEl = Buffer.alloc(11); durEl[0] = 0x44; durEl[1] = 0x89; durEl[2] = 0x88; durEl.writeDoubleBE(durVal, 3);
    const newInfoSize = sz.size + durEl.length;
    let sizeLen = sz.len; while (newInfoSize >= Math.pow(2, 7 * sizeLen) - 1) sizeLen++;
    const parts = [buf.subarray(0, q + id.len), encodeSize(newInfoSize, sizeLen), buf.subarray(infoStart, infoEnd), durEl, buf.subarray(infoEnd)];
    let out = Buffer.concat(parts);
    if (!seg.unknown) { // Segmentgröße anpassen
      const delta = durEl.length + (sizeLen - sz.len);
      encodeSize(seg.size + delta, seg.len).copy(out, segSizePos);
    }
    fs.writeFileSync(file, out);
    console.log(`Dauer ${secondsArg} s eingetragen (TimecodeScale ${scale}).`);
    process.exit(0);
  }
  if (sz.unknown) break;
  q += id.len + sz.len + sz.size;
}
throw new Error("Info-Element nicht gefunden");
