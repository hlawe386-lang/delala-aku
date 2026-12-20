// Generates PWA PNG icons: deep-green rounded square + gold ring/dot.
// Run: node scripts/make-icons.mjs
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const BRAND = [14, 69, 50];   // #0e4532
const GOLD = [242, 181, 61];  // #f2b53d

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  let c = 0xffffffff;
  for (const b of buf) c = table[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function makePng(size, { maskable = false } = {}) {
  const px = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  // safe-zone padding for maskable icons
  const pad = maskable ? size * 0.18 : size * 0.06;
  const outer = size / 2 - pad;
  const ringR = outer * 0.62;
  const dotR = outer * 0.30;
  const corner = maskable ? 0 : outer * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const dx = Math.abs(x + 0.5 - cx);
      const dy = Math.abs(y + 0.5 - cx);
      // rounded-rect test
      const qx = Math.max(dx - (outer - corner), 0);
      const qy = Math.max(dy - (outer - corner), 0);
      const inRound = qx * qx + qy * qy <= corner * corner || (dx <= outer - corner && dy <= outer);
      const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cx);
      let [r, g, b, a] = [0, 0, 0, 0];
      if (inRound) [r, g, b, a] = [...BRAND, 255];
      if (inRound && dist >= ringR - size * 0.012 && dist <= ringR + size * 0.012) {
        [r, g, b, a] = [...GOLD, 255];
      }
      if (inRound && dist <= dotR) [r, g, b, a] = [...GOLD, 255];
      px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = a;
    }
  }

  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

mkdirSync("public/icons", { recursive: true });
for (const [name, size, maskable] of [
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["icon-maskable-512.png", 512, true],
]) {
  writeFileSync(`public/icons/${name}`, makePng(size, { maskable }));
  console.log(`wrote public/icons/${name}`);
}
