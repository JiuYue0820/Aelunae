'use strict';
const MAX_PREVIEW_BYTES = 6 * 1024 * 1024;

// Bound both the wire size and the amount of image data Chromium may decode.
// GIF images and extensions are each followed by a series of length-prefixed blocks.
function inspectPreviewGif(bytes) {
  if (bytes.length < 14 || bytes.length > MAX_PREVIEW_BYTES) return null;
  const header = Buffer.from(bytes.subarray(0, 6)).toString('ascii');
  if (header !== 'GIF87a' && header !== 'GIF89a') return null;
  const u16 = offset => bytes[offset] + 256 * bytes[offset + 1];
  const table = flags => flags & 0x80 ? 3 << ((flags & 7) + 1) : 0;
  const width = u16(6), height = u16(8);
  if (!width || !height || width > 1920 || height > 1080) return null;
  let offset = 13 + table(bytes[10]), frames = 0, pixels = 0;
  while (offset < bytes.length) {
    const block = bytes[offset++];
    if (block === 0x3b) return frames && offset === bytes.length ? { width, height, frames } : null;
    if (block === 0x2c) {
      if (offset + 9 >= bytes.length) return null;
      const w = u16(offset + 4), h = u16(offset + 6);
      if (!w || !h || u16(offset) + w > width || u16(offset + 2) + h > height) return null;
      pixels += w * h;
      if (++frames > 180 || pixels > 150_000_000) return null;
      offset += 10 + table(bytes[offset + 8]); // descriptor, palette, LZW code size
    } else if (block === 0x21) {
      offset++; // extension label
    } else return null;
    for (;;) {
      if (offset >= bytes.length) return null;
      const length = bytes[offset++];
      if (!length) break;
      offset += length;
    }
  }
  return null;
}

module.exports = { inspectPreviewGif, MAX_PREVIEW_BYTES };
