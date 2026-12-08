import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const crcVal = crc32(Buffer.concat([typeBuf, data]));
  crcBuf.writeUInt32BE(crcVal, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter none
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function sdRoundedBox(px, py, cx, cy, halfW, halfH, r) {
  const dx = Math.abs(px - cx) - (halfW - r);
  const dy = Math.abs(py - cy) - (halfH - r);
  const ox = Math.max(dx, 0);
  const oy = Math.max(dy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - r;
}

function blendPixel(rgba, idx, r, g, b, a) {
  if (a <= 0) return;
  const srcA = a / 255;
  const dstA = rgba[idx + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA <= 0) return;
  rgba[idx] = Math.round((r * srcA + rgba[idx] * dstA * (1 - srcA)) / outA);
  rgba[idx + 1] = Math.round((g * srcA + rgba[idx + 1] * dstA * (1 - srcA)) / outA);
  rgba[idx + 2] = Math.round((b * srcA + rgba[idx + 2] * dstA * (1 - srcA)) / outA);
  rgba[idx + 3] = Math.round(outA * 255);
}

function renderNarwalIcon(size) {
  const rgba = Buffer.alloc(size * size * 4, 0);
  const scale = size / 512;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x / scale;
      const py = y / scale;
      const idx = (y * size + x) * 4;

      // Outer rounded squircle
      const bgDist = sdRoundedBox(px, py, 256, 256, 240, 240, 110);
      if (bgDist < 1) {
        const alpha = Math.max(0, Math.min(1, 0.5 - bgDist)) * 255;
        const t = (px + py) / 1024;
        const bgR = Math.round(44 * (1 - t) + 20 * t);
        const bgG = Math.round(34 * (1 - t) + 16 * t);
        const bgB = Math.round(27 * (1 - t) + 13 * t);
        blendPixel(rgba, idx, bgR, bgG, bgB, alpha);
      }

      // Base station tower
      const towerDist = sdRoundedBox(px, py, 256, 232, 138, 164, 38);
      if (towerDist < 1) {
        const alpha = Math.max(0, Math.min(1, 0.5 - towerDist)) * 255;
        const t = (px - 118 + (py - 68)) / 604;
        const r = Math.round(229 * (1 - t) + 155 * t);
        const g = Math.round(225 * (1 - t) + 148 * t);
        const b = Math.round(218 * (1 - t) + 138 * t);
        blendPixel(rgba, idx, r, g, b, alpha);
      }

      // Left dirty tank window
      const dirtyDist = sdRoundedBox(px, py, 196, 138, 54, 36, 14);
      if (dirtyDist < 1) {
        const alpha = Math.max(0, Math.min(1, 0.5 - dirtyDist)) * 255;
        blendPixel(rgba, idx, 238, 235, 230, alpha * 0.45);
        if (py > 144) {
          blendPixel(rgba, idx, 146, 96, 52, alpha * 0.52);
        }
      }

      // Right clean tank window (sky blue water)
      const cleanDist = sdRoundedBox(px, py, 316, 138, 54, 36, 14);
      if (cleanDist < 1) {
        const alpha = Math.max(0, Math.min(1, 0.5 - cleanDist)) * 255;
        blendPixel(rgba, idx, 238, 235, 230, alpha * 0.45);
        if (py > 124) {
          blendPixel(rgba, idx, 32, 164, 232, alpha * 0.78);
        }
      }

      // Dock garage dark recess
      const bayDist = sdRoundedBox(px, py, 256, 327, 138, 69, 26);
      if (bayDist < 1) {
        const alpha = Math.max(0, Math.min(1, 0.5 - bayDist)) * 255;
        blendPixel(rgba, idx, 29, 25, 22, alpha);
      }

      // Docked robot body
      const robotDist = sdRoundedBox(px, py, 256, 358, 118, 26, 22);
      if (robotDist < 1) {
        const alpha = Math.max(0, Math.min(1, 0.5 - robotDist)) * 255;
        blendPixel(rgba, idx, 59, 54, 49, alpha);
      }

      // Robot top dome
      const domeNorm = Math.hypot((px - 256) / 114, (py - 342) / 22);
      if (domeNorm < 1) {
        const alpha = Math.max(0, Math.min(1, (1 - domeNorm) * 14)) * 255;
        blendPixel(rgba, idx, 199, 193, 184, alpha);
      }

      // Glowing emerald LiDAR ring
      const ringDist = Math.abs(Math.hypot((px - 256) / 44, (py - 322) / 10) - 1);
      if (ringDist < 0.18) {
        const alpha = Math.max(0, Math.min(1, (0.18 - ringDist) * 8)) * 255;
        blendPixel(rgba, idx, 74, 222, 128, alpha);
      }
    }
  }

  return encodePng(size, size, rgba);
}

fs.mkdirSync('icons', { recursive: true });
fs.mkdirSync('public/icons', { recursive: true });

const icon256 = renderNarwalIcon(256);
const icon512 = renderNarwalIcon(512);

fs.writeFileSync('icons/icon.png', icon256);
fs.writeFileSync('icons/icon@2x.png', icon512);
fs.writeFileSync('public/icons/icon.png', icon256);
fs.writeFileSync('public/icons/icon@2x.png', icon512);
fs.copyFileSync('icons/narwal-flow-2-icon.svg', 'public/icons/narwal-flow-2-icon.svg');
fs.copyFileSync('icons/narwal-flow-2-logo.svg', 'public/icons/narwal-flow-2-logo.svg');

console.log('Generated Home Assistant icons in icons/ and public/icons/');
