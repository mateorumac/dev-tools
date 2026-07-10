// logic.ts — pure transforms for Favicon Generator.
// Input: one source File + FaviconSettings. Output: GeneratedAsset[] (PNGs, favicon.ico, site.webmanifest).

import { encodeMultiIco, type IcoImageEntry } from '@/lib/image-codec';

// ── Size table ────────────────────────────────────────────────────────

export interface FaviconSizeDef {
  filename: string;
  size: number;
  label: string;
  purpose: string;
  opaque: boolean; // apple-touch-icon must not be transparent (iOS renders it black)
}

export const FAVICON_SIZES: FaviconSizeDef[] = [
  { filename: 'favicon-16x16.png',           size: 16,  label: '16×16',   purpose: 'Browser tab',         opaque: false },
  { filename: 'favicon-32x32.png',           size: 32,  label: '32×32',   purpose: 'Taskbar & bookmarks', opaque: false },
  { filename: 'favicon-48x48.png',           size: 48,  label: '48×48',   purpose: 'Desktop shortcut',    opaque: false },
  { filename: 'apple-touch-icon.png',        size: 180, label: '180×180', purpose: 'iOS home screen',     opaque: true },
  { filename: 'android-chrome-192x192.png',  size: 192, label: '192×192', purpose: 'Android home screen', opaque: false },
  { filename: 'android-chrome-512x512.png',  size: 512, label: '512×512', purpose: 'PWA splash screen',   opaque: false },
];

// Sizes packed into favicon.ico
const ICO_SIZES = [16, 32, 48];

// ── Types ─────────────────────────────────────────────────────────────

export type SourceMode = 'upload' | 'letters' | 'emoji';

// Background shape drawn behind letters/emoji. Ignored for uploaded images
// and ignored for the Apple touch icon, which iOS rounds itself.
export type IconShape = 'square' | 'circle' | 'rounded';

export const ICON_SHAPES: { value: IconShape; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'circle', label: 'Circle' },
];

export const MAX_LETTERS = 2;

export interface FaviconSettings {
  appName: string;
  shortName: string;
  themeColor: string;       // #rrggbb
  backgroundColor: string;  // #rrggbb — manifest background_color + opaque fills + letters/emoji shape fill
  fillBackground: boolean;  // fill EVERY size with backgroundColor (upload mode only)
  padding: number;          // 0–25, % of canvas per side (upload mode only)
  sourceMode: SourceMode;
  shape: IconShape;         // background shape for letters/emoji modes
  letterText: string;       // 1–2 characters
  letterTextColor: string;  // #rrggbb
  emoji: string;            // selected emoji glyph
}

export const DEFAULT_SETTINGS: FaviconSettings = {
  appName: 'My App',
  shortName: 'App',
  themeColor: '#ffffff',
  backgroundColor: '#ffffff',
  fillBackground: false,
  padding: 0,
  sourceMode: 'upload',
  shape: 'rounded',
  letterText: '',
  letterTextColor: '#ffffff',
  emoji: '',
};

// Clamp free-typed input to at most MAX_LETTERS characters, uppercased for readability at small sizes.
export function clampLetterText(value: string): string {
  return Array.from(value).slice(0, MAX_LETTERS).join('').toUpperCase();
}

export interface EmojiCategory {
  label: string;
  emojis: string[];
}

// Curated set — no emoji-data dependency. A text input alongside it accepts
// any emoji pasted from the OS picker (Win+. / Ctrl+Cmd+Space).
export const EMOJI_CATEGORIES: EmojiCategory[] = [
  { label: 'Smileys', emojis: ['😀', '😎', '🤩', '😊', '🥳', '🤔', '😴', '🙂'] },
  { label: 'Nature', emojis: ['🔥', '⭐', '🌟', '✨', '🌙', '☀️', '⚡', '🌈'] },
  { label: 'Objects', emojis: ['🚀', '💡', '🔧', '📦', '🔑', '🎯', '🧩', '⚙️'] },
  { label: 'Symbols', emojis: ['❤️', '💯', '✅', '🔔', '🎵', '🔒', '📌', '🧠'] },
  { label: 'Food', emojis: ['🍕', '☕', '🍔', '🍩', '🍎', '🍦', '🍫', '🥑'] },
  { label: 'Travel', emojis: ['✈️', '🚗', '🗺️', '🏔️', '🏝️', '🚲', '🧭', '⛺'] },
];

// Does the current settings + optional image source amount to something renderable?
export function hasUsableSource(settings: FaviconSettings, imageSource: SourceImage | null): boolean {
  switch (settings.sourceMode) {
    case 'upload': return imageSource !== null;
    case 'letters': return settings.letterText.trim().length > 0;
    case 'emoji': return settings.emoji !== '';
  }
}

export interface SourceImage {
  file: File;
  name: string;
  size: number;
  previewUrl: string;
  width: number;   // 512 fallback for SVGs without intrinsic size
  height: number;
  isSvg: boolean;
}

export interface GeneratedAsset {
  filename: string;
  blob: Blob;
  url: string;
  bytes: number;
  kind: 'png' | 'ico' | 'manifest';
  size: number | null; // pixel dimension for PNGs, null for ico/manifest
  label: string;
  purpose: string;
}

export type ValidationError =
  | { code: 'unsupported-type'; message: string }
  | { code: 'too-large'; message: string };

// ── Validation ────────────────────────────────────────────────────────

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
export const ACCEPT_ATTR = ACCEPTED_TYPES.join(',');
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export function validateFile(file: File): ValidationError | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return {
      code: 'unsupported-type',
      message: `"${file.name}" isn't a supported format. Use PNG, JPEG, WebP, or SVG.`,
    };
  }
  if (file.size > MAX_FILE_SIZE) {
    return {
      code: 'too-large',
      message: `"${file.name}" is larger than 10 MB. Use a smaller image.`,
    };
  }
  return null;
}

export function sourceSizeWarning(source: SourceImage): string | null {
  if (source.isSvg) return null; // SVG scales losslessly
  const min = Math.min(source.width, source.height);
  if (min < 512) {
    return `Source is ${source.width}×${source.height} — the 512×512 icon will be upscaled. A 512×512+ source gives sharper results.`;
  }
  return null;
}

// ── Helpers ───────────────────────────────────────────────────────────

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function normalizeHex(value: string, fallback: string): string {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  return /^#[0-9a-fA-F]{6}$/.test(withHash) ? withHash.toLowerCase() : fallback;
}

// ── Source loading ────────────────────────────────────────────────────

function decodeImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This file could not be decoded as an image.'));
    img.src = url;
  });
}

export async function loadSourceImage(file: File): Promise<SourceImage> {
  const previewUrl = URL.createObjectURL(file);
  try {
    const img = await decodeImage(previewUrl);
    const isSvg = file.type === 'image/svg+xml';
    // SVGs without width/height attributes report 0 — treat as 512 square
    const width = img.naturalWidth || 512;
    const height = img.naturalHeight || 512;
    return { file, name: file.name, size: file.size, previewUrl, width, height, isSvg };
  } catch (err) {
    URL.revokeObjectURL(previewUrl);
    throw err;
  }
}

// ── Rendering ─────────────────────────────────────────────────────────

// Draw the source contained + centered in a size×size canvas.
// Padding shrinks the drawable area; opaque (or fillBackground) paints backgroundColor first.
async function renderIconPng(
  img: HTMLImageElement,
  source: SourceImage,
  size: number,
  opaque: boolean,
  settings: FaviconSettings,
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  if (opaque || settings.fillBackground) {
    ctx.fillStyle = normalizeHex(settings.backgroundColor, '#ffffff');
    ctx.fillRect(0, 0, size, size);
  }

  const pad = Math.round((settings.padding / 100) * size);
  const inner = size - pad * 2;
  const scale = Math.min(inner / source.width, inner / source.height);
  const drawW = Math.max(1, Math.round(source.width * scale));
  const drawH = Math.max(1, Math.round(source.height * scale));
  const dx = Math.round((size - drawW) / 2);
  const dy = Math.round((size - drawH) / 2);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, drawW, drawH);

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Icon rendering failed — canvas produced no output');
  return blob;
}

// Fill the canvas with the chosen background shape. Ignored by callers when
// rendering the (always-square) opaque Apple touch icon.
function drawShapeFill(ctx: CanvasRenderingContext2D, size: number, shape: IconShape, color: string): void {
  ctx.fillStyle = color;
  if (shape === 'square') {
    ctx.fillRect(0, 0, size, size);
    return;
  }
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  } else {
    const r = size * 0.22;
    ctx.moveTo(r, 0);
    ctx.arcTo(size, 0, size, size, r);
    ctx.arcTo(size, size, 0, size, r);
    ctx.arcTo(0, size, 0, 0, r);
    ctx.arcTo(0, 0, size, 0, r);
    ctx.closePath();
  }
  ctx.fill();
}

// Draw text optically centered using actual glyph metrics where available,
// falling back to a size-proportional estimate (metrics can be unsupported/imprecise).
function drawCenteredText(ctx: CanvasRenderingContext2D, text: string, size: number, color: string, font: string): void {
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const ascent = metrics.actualBoundingBoxAscent || size * 0.35;
  const descent = metrics.actualBoundingBoxDescent || size * 0.15;
  const offsetY = (ascent - descent) / 2;
  ctx.fillText(text, size / 2, size / 2 + offsetY);
}

async function renderLettersPng(size: number, opaque: boolean, settings: FaviconSettings): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const bg = normalizeHex(settings.backgroundColor, '#ffffff');
  const fg = normalizeHex(settings.letterTextColor, '#ffffff');
  const text = clampLetterText(settings.letterText);

  if (opaque) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size); // Apple touch icon: iOS rounds corners itself
  } else {
    drawShapeFill(ctx, size, settings.shape, bg);
  }

  const scale = text.length >= 2 ? 0.42 : 0.55;
  const fontSize = Math.round(size * scale);
  drawCenteredText(ctx, text, size, fg, `700 ${fontSize}px "Inter", system-ui, sans-serif`);

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Icon rendering failed — canvas produced no output');
  return blob;
}

async function renderEmojiPng(size: number, opaque: boolean, settings: FaviconSettings): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const bg = normalizeHex(settings.backgroundColor, '#ffffff');

  if (opaque) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size); // Apple touch icon: iOS rounds corners itself
  } else {
    drawShapeFill(ctx, size, settings.shape, bg);
  }

  const fontSize = Math.round(size * 0.62);
  // No custom font family — let the browser substitute its native color-emoji font.
  drawCenteredText(ctx, settings.emoji, size, '#000000', `${fontSize}px sans-serif`);

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Icon rendering failed — canvas produced no output');
  return blob;
}

// ── Text outputs ──────────────────────────────────────────────────────

export function buildManifest(settings: FaviconSettings): string {
  return JSON.stringify(
    {
      name: settings.appName,
      short_name: settings.shortName,
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: normalizeHex(settings.themeColor, '#ffffff'),
      background_color: normalizeHex(settings.backgroundColor, '#ffffff'),
      display: 'standalone',
    },
    null,
    2,
  );
}

export function buildHtmlSnippet(settings: FaviconSettings): string {
  return [
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
    '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
    `<meta name="theme-color" content="${normalizeHex(settings.themeColor, '#ffffff')}">`,
  ].join('\n');
}

// ── Asset generation ──────────────────────────────────────────────────

function toAsset(filename: string, blob: Blob, kind: GeneratedAsset['kind'], size: number | null, label: string, purpose: string): GeneratedAsset {
  return { filename, blob, url: URL.createObjectURL(blob), bytes: blob.size, kind, size, label, purpose };
}

// Render all PNG sizes, pack favicon.ico from the 16/32/48 renders, add the manifest.
// `imageSource` is required for sourceMode 'upload' and ignored otherwise.
export async function generateAssets(
  settings: FaviconSettings,
  imageSource: SourceImage | null,
): Promise<GeneratedAsset[]> {
  if (!hasUsableSource(settings, imageSource)) {
    throw new Error('Nothing to generate yet.');
  }

  const img = settings.sourceMode === 'upload' && imageSource
    ? await decodeImage(imageSource.previewUrl)
    : null;

  const assets: GeneratedAsset[] = [];
  const icoEntries: IcoImageEntry[] = [];

  for (const def of FAVICON_SIZES) {
    let blob: Blob;
    if (settings.sourceMode === 'upload') {
      blob = await renderIconPng(img as HTMLImageElement, imageSource as SourceImage, def.size, def.opaque, settings);
    } else if (settings.sourceMode === 'letters') {
      blob = await renderLettersPng(def.size, def.opaque, settings);
    } else {
      blob = await renderEmojiPng(def.size, def.opaque, settings);
    }
    assets.push(toAsset(def.filename, blob, 'png', def.size, def.label, def.purpose));
    if (ICO_SIZES.includes(def.size)) {
      icoEntries.push({ png: await blob.arrayBuffer(), width: def.size, height: def.size });
    }
  }

  const icoBuffer = encodeMultiIco(icoEntries);
  assets.push(toAsset(
    'favicon.ico',
    new Blob([icoBuffer], { type: 'image/x-icon' }),
    'ico', null, '16+32+48', 'Legacy browsers & crawlers',
  ));

  assets.push(toAsset(
    'site.webmanifest',
    new Blob([buildManifest(settings)], { type: 'application/manifest+json' }),
    'manifest', null, 'JSON', 'PWA metadata',
  ));

  return assets;
}
