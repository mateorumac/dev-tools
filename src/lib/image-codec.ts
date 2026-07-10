// image-codec.ts — shared browser image encoding utilities
// Used by image.worker.ts (worker) and logic.ts (main-thread fallback).
// No React or DOM imports — safe to run in any JS context.

// Map output format keys to MIME types
const FORMAT_TO_MIME: Record<string, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  ico: 'image/x-icon',
  gif: 'image/gif',
};

// Map MIME types back to display labels
const MIME_TO_LABEL: Record<string, string> = {
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
  'image/avif': 'AVIF',
  'image/x-icon': 'ICO',
  'image/gif': 'GIF',
  'image/bmp': 'BMP',
  'image/svg+xml': 'SVG',
};

export function getMimeType(format: string, originalMime = ''): string {
  if (format === 'original') return originalMime;
  return FORMAT_TO_MIME[format] ?? originalMime;
}

export function mimeToLabel(mime: string): string {
  return MIME_TO_LABEL[mime] ?? mime.split('/')[1]?.toUpperCase() ?? 'IMG';
}

export interface TargetDimensions {
  width: number;
  height: number;
}

export interface ResizeOptions {
  resize: boolean;
  resizePreset: number | 'custom'; // number = percentage (25/50/75/100), 'custom' = pixel inputs
  width: string;
  height: string;
  allowUpscale: boolean;
}

// Compute the output dimensions for a given source image and settings.
// When resizePreset is a number, it applies a percentage to THIS file's dimensions
// so batch conversions resize each file relative to its own size.
export function resolveTargetDimensions(
  originalWidth: number,
  originalHeight: number,
  opts: ResizeOptions,
): TargetDimensions {
  if (!opts.resize) return { width: originalWidth, height: originalHeight };

  let targetW: number;
  let targetH: number;

  if (typeof opts.resizePreset === 'number') {
    const pct = opts.resizePreset / 100;
    targetW = Math.round(originalWidth * pct);
    targetH = Math.round(originalHeight * pct);
  } else {
    const parsedW = parseFloat(opts.width);
    const parsedH = parseFloat(opts.height);
    targetW = !isNaN(parsedW) && parsedW > 0 ? Math.round(parsedW) : originalWidth;
    targetH = !isNaN(parsedH) && parsedH > 0 ? Math.round(parsedH) : originalHeight;
  }

  if (!opts.allowUpscale) {
    targetW = Math.min(targetW, originalWidth);
    targetH = Math.min(targetH, originalHeight);
  }

  return { width: Math.max(1, targetW), height: Math.max(1, targetH) };
}

// Extract the APP1 (EXIF) segment from a raw JPEG ArrayBuffer.
// The returned Uint8Array starts with 0xFF 0xE1 (marker bytes) and includes the full segment.
// Returns null if no APP1 segment is found or the input is not a JPEG.
export function extractJpegExif(buffer: ArrayBuffer): Uint8Array | null {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null; // not a JPEG

  let offset = 2;
  while (offset + 3 < bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];

    if (marker === 0xe1) {
      // APP1: length field (2 bytes) covers everything after the marker
      const segLen = (bytes[offset + 2] << 8) | bytes[offset + 3];
      const end = offset + 2 + segLen;
      return end <= bytes.length ? bytes.slice(offset, end) : null;
    }

    // EOI or SOS — stop scanning
    if (marker === 0xd9 || marker === 0xda) break;

    const segLen = (bytes[offset + 2] << 8) | bytes[offset + 3];
    offset += 2 + segLen;
  }
  return null;
}

// Inject an EXIF APP1 segment into an output JPEG ArrayBuffer.
// Inserts after the SOI marker and after any APP0 (JFIF) segment if present.
export function injectJpegExif(jpegBuffer: ArrayBuffer, exif: Uint8Array): ArrayBuffer {
  const src = new Uint8Array(jpegBuffer);
  if (src[0] !== 0xff || src[1] !== 0xd8) return jpegBuffer;

  // Skip APP0 if it immediately follows SOI
  let insertAt = 2;
  if (src[2] === 0xff && src[3] === 0xe0) {
    const app0Len = (src[4] << 8) | src[5];
    insertAt = 2 + 2 + app0Len;
  }

  const result = new Uint8Array(src.length + exif.length);
  result.set(src.subarray(0, insertAt), 0);
  result.set(exif, insertAt);
  result.set(src.subarray(insertAt), insertAt + exif.length);
  return result.buffer;
}

// Wrap a PNG ArrayBuffer in ICO container format (single image entry).
// ICO supports a maximum image size of 256×256; dimensions are clamped automatically.
export function encodeAsIco(pngBuffer: ArrayBuffer, width: number, height: number): ArrayBuffer {
  const pngBytes = new Uint8Array(pngBuffer);
  const w = Math.min(256, width);
  const h = Math.min(256, height);

  // ICO header: ICONDIR (6 bytes) + ICONDIRENTRY (16 bytes) = 22 bytes total
  const header = new DataView(new ArrayBuffer(22));

  // ICONDIR
  header.setUint16(0, 0, true); // reserved
  header.setUint16(2, 1, true); // type: 1 = ICO
  header.setUint16(4, 1, true); // image count

  // ICONDIRENTRY — 0 in width/height means 256
  header.setUint8(6, w >= 256 ? 0 : w);
  header.setUint8(7, h >= 256 ? 0 : h);
  header.setUint8(8, 0);          // color palette count (0 = no palette)
  header.setUint8(9, 0);          // reserved
  header.setUint16(10, 1, true);  // color planes
  header.setUint16(12, 32, true); // bits per pixel
  header.setUint32(14, pngBytes.length, true); // size of image data
  header.setUint32(18, 22, true); // offset to image data

  const result = new Uint8Array(22 + pngBytes.length);
  result.set(new Uint8Array(header.buffer), 0);
  result.set(pngBytes, 22);
  return result.buffer;
}

export interface IcoImageEntry {
  png: ArrayBuffer;
  width: number;
  height: number;
}

// Pack multiple PNG buffers into a single ICO container.
// Standard favicon.ico carries 16/32/48 entries; ICO caps dimensions at 256.
export function encodeMultiIco(entries: IcoImageEntry[]): ArrayBuffer {
  const count = entries.length;
  const headerSize = 6 + 16 * count;
  const dataSize = entries.reduce((sum, e) => sum + e.png.byteLength, 0);

  const result = new Uint8Array(headerSize + dataSize);
  const view = new DataView(result.buffer);

  // ICONDIR
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: 1 = ICO
  view.setUint16(4, count, true);

  let offset = headerSize;
  entries.forEach((entry, i) => {
    const base = 6 + 16 * i;
    const w = Math.min(256, entry.width);
    const h = Math.min(256, entry.height);

    // ICONDIRENTRY — 0 in width/height means 256
    view.setUint8(base, w >= 256 ? 0 : w);
    view.setUint8(base + 1, h >= 256 ? 0 : h);
    view.setUint8(base + 2, 0);           // color palette count
    view.setUint8(base + 3, 0);           // reserved
    view.setUint16(base + 4, 1, true);    // color planes
    view.setUint16(base + 6, 32, true);   // bits per pixel
    view.setUint32(base + 8, entry.png.byteLength, true);
    view.setUint32(base + 12, offset, true);

    result.set(new Uint8Array(entry.png), offset);
    offset += entry.png.byteLength;
  });

  return result.buffer;
}
