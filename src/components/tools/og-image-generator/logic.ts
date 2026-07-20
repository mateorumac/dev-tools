// logic.ts — pure transforms for OG Image Generator.
// Input: OgSettings + optionally loaded logo/background images. Output: rendered canvas, export Blobs, meta tag snippet.

// ── Sizes ─────────────────────────────────────────────────────────────

export type SizeId = 'og' | 'twitter' | 'square' | 'insta';

export interface SizeDef {
  id: SizeId;
  width: number;
  height: number;
  label: string;
  hint: string;
}

export const SIZES: SizeDef[] = [
  { id: 'og',      width: 1200, height: 630,  label: '1200×630',  hint: 'Open Graph — Facebook, LinkedIn, Slack' },
  { id: 'twitter', width: 1600, height: 900,  label: '1600×900',  hint: 'Twitter/X large summary card' },
  { id: 'square',  width: 1200, height: 1200, label: '1200×1200', hint: 'Square — WhatsApp & generic previews' },
  { id: 'insta',   width: 1080, height: 1080, label: '1080×1080', hint: 'Instagram & social square' },
];

export function getSize(id: SizeId): SizeDef {
  const def = SIZES.find(s => s.id === id);
  if (!def) throw new Error(`Unknown size: "${id}"`);
  return def;
}

// ── Templates ─────────────────────────────────────────────────────

export type TemplateId =
  | 'classic' | 'centered' | 'banner' | 'strip'
  | 'split' | 'minimal' | 'overlay' | 'card'
  | 'frame' | 'quote';

export interface TemplateDef {
  id: TemplateId;
  label: string;
  desc: string;
}

export const TEMPLATES: TemplateDef[] = [
  { id: 'classic',  label: 'Classic',     desc: 'Left-aligned title, brand row at the bottom' },
  { id: 'centered', label: 'Centered',    desc: 'Logo above a centered title and subtitle' },
  { id: 'banner',   label: 'Accent bar',  desc: 'Classic with a bold bar on the left edge' },
  { id: 'strip',    label: 'Brand strip', desc: 'Full-width accent strip along the bottom' },
  { id: 'split',    label: 'Split',       desc: 'Accent-color panel beside the title and brand' },
  { id: 'minimal',  label: 'Minimal',     desc: 'Big type only — no brand row or logo' },
  { id: 'overlay',  label: 'Overlay',     desc: 'Bottom gradient scrim holds the title' },
  { id: 'card',     label: 'Card',        desc: 'Title floats in an inset panel over the background' },
  { id: 'frame',    label: 'Frame',       desc: 'Thin inset border around the whole canvas' },
  { id: 'quote',    label: 'Quote',       desc: 'Large quotation mark above centered text' },
];

// ── Decorations ──────────────────────────────────────────────────────

// A decoration id is one visual motif; settings.decorations is a list of
// active ones, layered together — there's no "none" id, an empty list means no decoration.
export type DecorationId = 'blobs' | 'dots' | 'shapes' | 'stripes' | 'waves';

export interface DecorationDef {
  id: DecorationId;
  label: string;
}

export const DECORATIONS: DecorationDef[] = [
  { id: 'blobs',   label: 'Blobs' },
  { id: 'dots',    label: 'Dot grid' },
  { id: 'shapes',  label: 'Shapes' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'waves',   label: 'Waves' },
];

export type DecorationPosition =
  | 'top-left' | 'top-right' | 'left' | 'right' | 'bottom-left' | 'bottom-right'
  | 'center' | 'all';

export interface DecorationPositionDef {
  id: DecorationPosition;
  label: string;
}

export const DECORATION_POSITIONS: DecorationPositionDef[] = [
  { id: 'top-left',     label: 'Top left' },
  { id: 'top-right',    label: 'Top right' },
  { id: 'left',         label: 'Left' },
  { id: 'right',        label: 'Right' },
  { id: 'bottom-left',  label: 'Bottom left' },
  { id: 'bottom-right', label: 'Bottom right' },
  { id: 'center',       label: 'Center' },
  { id: 'all',          label: 'All corners' },
];

// Each decoration is independently configurable — its own color, position,
// size, rotation, and density — rather than sharing one set of controls.
export interface DecorationLayer {
  id: DecorationId;
  enabled: boolean;
  color: string;              // #rrggbb — independent of accentColor
  opacity: number;            // 0–100 (%)
  position: DecorationPosition;
  scale: number;               // 5–200 (%)
  rotation: number;            // 0–360 (deg)
  density: number;             // 1–5, sparse → dense
}

function defaultDecorationLayer(id: DecorationId): DecorationLayer {
  return { id, enabled: false, color: '#f59e0b', opacity: 20, position: 'top-right', scale: 100, rotation: 0, density: 3 };
}

const DEFAULT_DECORATION_LAYERS: DecorationLayer[] = DECORATIONS.map(d => defaultDecorationLayer(d.id));

// Reconciles persisted settings against the current decoration set — a save from
// before decorations became per-layer (a plain id array, or missing entries)
// falls back to defaults per id instead of the whole panel going blank.
export function normalizeDecorations(saved: unknown): DecorationLayer[] {
  const arr = Array.isArray(saved) ? saved : [];
  return DECORATIONS.map(d => {
    const found = arr.find(l => l && typeof l === 'object' && (l as { id?: unknown }).id === d.id);
    if (found && typeof (found as { enabled?: unknown }).enabled === 'boolean') {
      return { ...defaultDecorationLayer(d.id), ...(found as Partial<DecorationLayer>), id: d.id };
    }
    return defaultDecorationLayer(d.id);
  });
}

// ── Settings ──────────────────────────────────────────────────────────

export type BackgroundMode = 'solid' | 'gradient' | 'image';
export type ExportFormat = 'png' | 'jpeg' | 'webp';

export interface OgSettings {
  title: string;
  subtitle: string;
  brand: string;
  template: TemplateId;
  fontFamily: FontId;
  decorations: DecorationLayer[]; // one entry per DecorationId, independently styled
  sizeId: SizeId;
  backgroundMode: BackgroundMode;
  bgColor: string;          // #rrggbb
  gradientStart: string;    // #rrggbb
  gradientEnd: string;      // #rrggbb
  gradientAngle: number;    // 0–360, CSS convention (0 = to top)
  overlayOpacity: number;   // 0–80 — % black overlay over background images
  textColor: string;        // #rrggbb
  accentColor: string;      // #rrggbb — bars, strips, brand text
  format: ExportFormat;
}

export const DEFAULT_SETTINGS: OgSettings = {
  title: 'Everything you need to ship your next website',
  subtitle: 'Free, privacy-first developer tools that run entirely in your browser.',
  brand: 'yoursite.com',
  template: 'classic',
  fontFamily: 'sans',
  decorations: DEFAULT_DECORATION_LAYERS,
  sizeId: 'og',
  backgroundMode: 'gradient',
  bgColor: '#0e0e0b',
  gradientStart: '#111827',
  gradientEnd: '#334155',
  gradientAngle: 135,
  overlayOpacity: 40,
  textColor: '#ffffff',
  accentColor: '#f59e0b',
  format: 'png',
};

export const TITLE_MAX = 120;
export const SUBTITLE_MAX = 200;
export const BRAND_MAX = 40;
const TITLE_WARN_AT = 90;

// ── Validation & helpers ──────────────────────────────────────────────

export function normalizeHex(value: string, fallback: string): string {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  return /^#[0-9a-fA-F]{6}$/.test(withHash) ? withHash.toLowerCase() : fallback;
}

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
export const ACCEPT_ATTR = ACCEPTED_TYPES.join(',');
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return `"${file.name}" isn't a supported format. Use PNG, JPEG, WebP, or SVG.`;
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return `"${file.name}" is larger than 5 MB. Use a smaller image.`;
  }
  return null;
}

export function titleWarning(title: string): string | null {
  if (title.length > TITLE_WARN_AT) {
    return `Long titles (${title.length} chars) may be cut off by social platforms — under ${TITLE_WARN_AT} is safest.`;
  }
  return null;
}

// ── Image loading ─────────────────────────────────────────────────────

export interface LoadedImage {
  file: File;
  name: string;
  url: string;              // object URL — owner must revoke
  img: HTMLImageElement;
  width: number;            // 512 fallback for SVGs without intrinsic size
  height: number;
}

export interface RenderImages {
  logo: LoadedImage | null;
  background: LoadedImage | null;
}

function decodeImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This file could not be decoded as an image.'));
    img.src = url;
  });
}

export async function loadImage(file: File): Promise<LoadedImage> {
  const url = URL.createObjectURL(file);
  try {
    const img = await decodeImage(url);
    // SVGs without width/height attributes report 0 — treat as 512 square
    const width = img.naturalWidth || 512;
    const height = img.naturalHeight || 512;
    return { file, name: file.name, url, img, width, height };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

// ── Text layout ───────────────────────────────────────────────────────

// The site self-hosts no webfonts — every option below is a system font
// stack, so text renders with zero downloads and no layout-shift wait.
export type FontId = 'sans' | 'serif' | 'mono';

export const FONT_STACKS: Record<FontId, string> = {
  sans: '-apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  serif: 'Georgia, "Times New Roman", Times, serif',
  mono: '"SF Mono", "Cascadia Code", Consolas, "Liberation Mono", monospace',
};

export const FONTS: { id: FontId; label: string }[] = [
  { id: 'sans', label: 'Sans' },
  { id: 'serif', label: 'Serif' },
  { id: 'mono', label: 'Mono' },
];

// Set once at the top of drawArtwork for the current render pass — setFont
// reads it instead of taking a font-stack param at every one of its ~15 call sites.
let activeFontStack: string = FONT_STACKS.sans;

function setFont(ctx: CanvasRenderingContext2D, size: number, weight: number): void {
  ctx.font = `${weight} ${Math.round(size)}px ${activeFontStack}`;
}

// Split a single word wider than maxWidth into measured character chunks.
function breakWord(ctx: CanvasRenderingContext2D, word: string, maxWidth: number): string[] {
  const parts: string[] = [];
  let chunk = '';
  for (const ch of Array.from(word)) {
    if (chunk && ctx.measureText(chunk + ch).width > maxWidth) {
      parts.push(chunk);
      chunk = ch;
    } else {
      chunk += ch;
    }
  }
  if (chunk) parts.push(chunk);
  return parts;
}

// Greedy word wrap using the ctx's CURRENT font. Call setFont first.
export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const pieces = ctx.measureText(word).width > maxWidth ? breakWord(ctx, word, maxWidth) : [word];
    for (const piece of pieces) {
      const candidate = current ? `${current} ${piece}` : piece;
      if (current && ctx.measureText(candidate).width > maxWidth) {
        lines.push(current);
        current = piece;
      } else {
        current = candidate;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

// Keep at most maxLines; ellipsize the last kept line to fit maxWidth.
export function clampLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  maxLines: number,
  maxWidth: number,
): string[] {
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1).trimEnd();
  }
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

export interface FitTextOptions {
  maxWidth: number;
  maxLines: number;
  baseSize: number;
  minSize: number;
  weight: number;
}

export interface FitResult {
  size: number;
  lines: string[];
}

// Shrink from baseSize until the text fits maxLines; at minSize, ellipsize.
export function fitText(ctx: CanvasRenderingContext2D, text: string, opts: FitTextOptions): FitResult {
  for (let size = opts.baseSize; size >= opts.minSize; size -= 2) {
    setFont(ctx, size, opts.weight);
    const lines = wrapText(ctx, text, opts.maxWidth);
    if (lines.length <= opts.maxLines) return { size, lines };
  }
  setFont(ctx, opts.minSize, opts.weight);
  const lines = clampLines(ctx, wrapText(ctx, text, opts.maxWidth), opts.maxLines, opts.maxWidth);
  return { size: opts.minSize, lines };
}

// ── Background painting ───────────────────────────────────────────────

function paintBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  settings: OgSettings,
  background: LoadedImage | null,
): void {
  if (settings.backgroundMode === 'image' && background) {
    // cover fit: fill the frame, crop overflow, center
    const scale = Math.max(w / background.width, h / background.height);
    const dw = background.width * scale;
    const dh = background.height * scale;
    ctx.drawImage(background.img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    if (settings.overlayOpacity > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${settings.overlayOpacity / 100})`;
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  if (settings.backgroundMode === 'gradient') {
    // CSS-style angle: 0deg points up, 90deg points right
    const rad = ((settings.gradientAngle - 90) * Math.PI) / 180;
    const half = Math.hypot(w, h) / 2;
    const grad = ctx.createLinearGradient(
      w / 2 - Math.cos(rad) * half, h / 2 - Math.sin(rad) * half,
      w / 2 + Math.cos(rad) * half, h / 2 + Math.sin(rad) * half,
    );
    grad.addColorStop(0, normalizeHex(settings.gradientStart, '#111827'));
    grad.addColorStop(1, normalizeHex(settings.gradientEnd, '#334155'));
    ctx.fillStyle = grad;
  } else {
    // solid — also the fallback for image mode with no image uploaded
    ctx.fillStyle = normalizeHex(settings.bgColor, '#0e0e0b');
  }
  ctx.fillRect(0, 0, w, h);
}

// ── Decoration ────────────────────────────────────────────────────────
// Low-opacity decoration painted after the background and before any text.
// Every preset is authored in a fixed "local" coordinate space assuming a
// top-left anchor with "inward" (toward canvas center) = +x, +y. Position,
// rotation, scale, and mirroring are applied uniformly via a canvas
// transform, so one set of shape coordinates serves all 5 positions.
// Positions are fixed (no randomness) so preview and full-resolution
// export always render identically.

interface Anchor { ax: number; ay: number; mx: number; my: number; }

interface DecorationRenderOpts {
  color: string;
  opacity: number;             // 0–100
  anchor: Anchor;
  effScale: number;            // combined resolution (u) + user scale factor
  rotationRad: number;
  density: number;             // 1–5
}

type CornerPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';

// Where the local origin lands in canvas space, and how the local axes mirror.
function cornerAnchor(w: number, h: number, position: CornerPosition, effScale: number): Anchor {
  switch (position) {
    case 'top-left':     return { ax: 0,   ay: 0,   mx: 1,  my: 1 };
    case 'top-right':    return { ax: w,   ay: 0,   mx: -1, my: 1 };
    case 'bottom-left':  return { ax: 0,   ay: h,   mx: 1,  my: -1 };
    case 'bottom-right': return { ax: w,   ay: h,   mx: -1, my: -1 };
    case 'center': {
      // Approximate centering nudge — good enough for a low-opacity accent.
      const nudge = 150 * effScale;
      return { ax: w / 2 - nudge, ay: h / 2 - nudge, mx: 1, my: 1 };
    }
  }
}

// 'all' fans a decoration across all 4 corners. 'left'/'right' mirror the motif
// both above and below the edge midpoint (two anchors, my flipped) so it reads
// as a diagonal spread hugging that edge, not a one-sided fan into a corner.
// Every other position resolves to exactly one anchor.
function resolveAnchors(w: number, h: number, position: DecorationPosition, effScale: number): Anchor[] {
  switch (position) {
    case 'all':
      return (['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const)
        .map(p => cornerAnchor(w, h, p, effScale));
    case 'left':
      return [
        { ax: 0, ay: h / 2, mx: 1, my: 1 },
        { ax: 0, ay: h / 2, mx: 1, my: -1 },
      ];
    case 'right':
      return [
        { ax: w, ay: h / 2, mx: -1, my: 1 },
        { ax: w, ay: h / 2, mx: -1, my: -1 },
      ];
    default:
      return [cornerAnchor(w, h, position, effScale)];
  }
}

// pivot is the local-space point the decoration spins around — roughly the
// centroid of its shapes — so rotation turns it in place instead of
// swinging the whole cluster around the far-off anchor corner.
function applyDecorationTransform(
  ctx: CanvasRenderingContext2D, opts: DecorationRenderOpts, pivot: [number, number],
): void {
  const { ax, ay, mx, my } = opts.anchor;
  ctx.translate(ax, ay);
  ctx.scale(mx * opts.effScale, my * opts.effScale);
  ctx.translate(pivot[0], pivot[1]);
  ctx.rotate(opts.rotationRad);
  ctx.translate(-pivot[0], -pivot[1]);
}

const BLOB_POOL: [number, number, number][] = [
  [90, 60, 150], [10, 170, 110], [130, 150, 80], [190, 40, 60], [60, 230, 50],
];
const BLOB_PIVOT: [number, number] = [95, 130];

function paintBlobs(ctx: CanvasRenderingContext2D, _w: number, _h: number, opts: DecorationRenderOpts): void {
  ctx.save();
  ctx.globalAlpha = opts.opacity / 100;
  ctx.filter = `blur(${Math.round(48 * opts.effScale)}px)`;
  ctx.fillStyle = opts.color;
  applyDecorationTransform(ctx, opts, BLOB_PIVOT);
  for (const [x, y, r] of BLOB_POOL.slice(0, opts.density)) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const DOTS_PIVOT: [number, number] = [100, 100];

function paintDots(ctx: CanvasRenderingContext2D, _w: number, _h: number, opts: DecorationRenderOpts): void {
  ctx.save();
  ctx.globalAlpha = opts.opacity / 100;
  ctx.fillStyle = opts.color;
  applyDecorationTransform(ctx, opts, DOTS_PIVOT);
  const spacing = 26;
  const radius = 2.5;
  const cols = 3 + opts.density;
  const rows = 3 + opts.density;
  const originX = 32;
  const originY = 32;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      ctx.beginPath();
      ctx.arc(originX + col * spacing, originY + row * spacing, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

type ShapeDesc =
  | { kind: 'ring'; x: number; y: number; r: number }
  | { kind: 'circle'; x: number; y: number; r: number }
  | { kind: 'triangle'; pts: [number, number][] };

const SHAPE_POOL: ShapeDesc[] = [
  { kind: 'ring',     x: 130, y: 120, r: 70 },
  { kind: 'circle',   x: 260, y: 220, r: 30 },
  { kind: 'triangle', pts: [[60, 220], [20, 300], [100, 300]] },
  { kind: 'ring',     x: 40,  y: 80,  r: 36 },
  { kind: 'circle',   x: 180, y: 280, r: 18 },
];
const SHAPE_PIVOT: [number, number] = [135, 195];

function paintShapes(ctx: CanvasRenderingContext2D, _w: number, _h: number, opts: DecorationRenderOpts): void {
  ctx.save();
  ctx.globalAlpha = opts.opacity / 100;
  ctx.strokeStyle = opts.color;
  ctx.fillStyle = opts.color;
  ctx.lineWidth = 3;
  applyDecorationTransform(ctx, opts, SHAPE_PIVOT);
  for (const shape of SHAPE_POOL.slice(0, opts.density)) {
    ctx.beginPath();
    if (shape.kind === 'ring') {
      ctx.arc(shape.x, shape.y, shape.r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape.kind === 'circle') {
      ctx.arc(shape.x, shape.y, shape.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const [[x0, y0], [x1, y1], [x2, y2]] = shape.pts;
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
}

const STRIPE_ANGLE_POOL = [14, 26, 38, 50, 62, 74]; // degrees, +x axis toward +y
const STRIPE_ORIGIN: [number, number] = [-40, -40];

function paintStripes(ctx: CanvasRenderingContext2D, w: number, h: number, opts: DecorationRenderOpts): void {
  ctx.save();
  ctx.globalAlpha = opts.opacity / 100;
  ctx.strokeStyle = opts.color;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  // Pivot on the ray origin itself, so rotation just changes ray direction in place.
  applyDecorationTransform(ctx, opts, STRIPE_ORIGIN);
  const rayLen = Math.hypot(w, h) / opts.effScale; // local-space length still reaches past the canvas edge
  const [originX, originY] = STRIPE_ORIGIN;
  const count = 1 + opts.density;
  for (const deg of STRIPE_ANGLE_POOL.slice(0, count)) {
    const rad = (deg * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + Math.cos(rad) * rayLen, originY + Math.sin(rad) * rayLen);
    ctx.stroke();
  }
  ctx.restore();
}

const WAVES_PIVOT: [number, number] = [160, 150];

function paintWaves(ctx: CanvasRenderingContext2D, _w: number, _h: number, opts: DecorationRenderOpts): void {
  ctx.save();
  ctx.globalAlpha = opts.opacity / 100;
  ctx.strokeStyle = opts.color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  applyDecorationTransform(ctx, opts, WAVES_PIVOT);
  const count = 2 + opts.density; // 3–7 bands
  const bandWidth = 320;
  const amplitude = 26;
  const spacing = 34;
  for (let i = 0; i < count; i++) {
    const yOffset = i * spacing;
    ctx.beginPath();
    for (let x = 0; x <= bandWidth; x += 4) {
      const y = yOffset + Math.sin((x / bandWidth) * Math.PI * 2 + i * 0.6) * amplitude;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function paintOneDecoration(ctx: CanvasRenderingContext2D, w: number, h: number, id: DecorationId, opts: DecorationRenderOpts): void {
  switch (id) {
    case 'blobs':   paintBlobs(ctx, w, h, opts); break;
    case 'dots':    paintDots(ctx, w, h, opts); break;
    case 'shapes':  paintShapes(ctx, w, h, opts); break;
    case 'stripes': paintStripes(ctx, w, h, opts); break;
    case 'waves':   paintWaves(ctx, w, h, opts); break;
  }
}

function paintDecoration(ctx: CanvasRenderingContext2D, w: number, h: number, settings: OgSettings): void {
  const u = w / 1200;
  for (const layer of settings.decorations) {
    if (!layer.enabled) continue;
    const effScale = u * (layer.scale / 100);
    const base = {
      color: normalizeHex(layer.color, '#f59e0b'),
      opacity: layer.opacity,
      effScale,
      rotationRad: (layer.rotation * Math.PI) / 180,
      density: layer.density,
    };
    for (const anchor of resolveAnchors(w, h, layer.position, effScale)) {
      paintOneDecoration(ctx, w, h, layer.id, { ...base, anchor });
    }
  }
}

// ── Text block (title + subtitle) measure & draw ──────────────────────

interface TextBlock {
  titleFit: FitResult | null;
  subLines: string[];
  titleLH: number;
  subLH: number;
  subSize: number;
  gap: number;
  height: number;
}

function layoutTitleSub(
  ctx: CanvasRenderingContext2D,
  u: number,
  maxWidth: number,
  title: string,
  subtitle: string,
): TextBlock {
  const titleFit = title
    ? fitText(ctx, title, { maxWidth, maxLines: 3, baseSize: 72 * u, minSize: 40 * u, weight: 700 })
    : null;
  const subSize = 30 * u;
  setFont(ctx, subSize, 400);
  const subLines = subtitle ? clampLines(ctx, wrapText(ctx, subtitle, maxWidth), 2, maxWidth) : [];
  const titleLH = titleFit ? titleFit.size * 1.15 : 0;
  const subLH = subSize * 1.45;
  const gap = titleFit && subLines.length > 0 ? 26 * u : 0;
  const height = (titleFit ? titleFit.lines.length * titleLH : 0) + gap + subLines.length * subLH;
  return { titleFit, subLines, titleLH, subLH, subSize, gap, height };
}

// Draws at the ctx's CURRENT textAlign; x is the left edge (align left) or centerline (align center).
function drawTitleSub(
  ctx: CanvasRenderingContext2D,
  block: TextBlock,
  x: number,
  y: number,
  textColor: string,
): void {
  let cursor = y;
  if (block.titleFit) {
    ctx.fillStyle = textColor;
    setFont(ctx, block.titleFit.size, 700);
    for (const line of block.titleFit.lines) {
      ctx.fillText(line, x, cursor);
      cursor += block.titleLH;
    }
    cursor += block.gap;
  }
  if (block.subLines.length > 0) {
    ctx.fillStyle = textColor;
    setFont(ctx, block.subSize, 400);
    ctx.globalAlpha = 0.82; // subtitle slightly muted against any background
    for (const line of block.subLines) {
      ctx.fillText(line, x, cursor);
      cursor += block.subLH;
    }
    ctx.globalAlpha = 1;
  }
}

// Hand-drawn double quotation mark (a block with a tapered tail, repeated
// twice) — avoids relying on the system font's glyph, which renders as
// blocky slabs at large sizes on some platforms. Path is authored in a
// 24-unit box; boxSize is the rendered width/height of that box.
const QUOTE_MARK_PATH: [number, number][] = [
  [6, 17], [9, 17], [11, 13], [11, 7], [5, 7], [5, 13], [8, 13],
];

function drawQuoteMark(ctx: CanvasRenderingContext2D, x: number, y: number, boxSize: number): void {
  const scale = boxSize / 24;
  for (const dx of [0, 8]) {
    ctx.beginPath();
    QUOTE_MARK_PATH.forEach(([px, py], i) => {
      const cx = x + (px + dx) * scale;
      const cy = y + py * scale;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.closePath();
    ctx.fill();
  }
}

// Draw the logo scaled to targetH (contain), returns drawn width.
function drawLogoRow(ctx: CanvasRenderingContext2D, logo: LoadedImage, x: number, y: number, targetH: number): number {
  const scale = targetH / logo.height;
  const dw = logo.width * scale;
  ctx.drawImage(logo.img, x, y, dw, targetH);
  return dw;
}

// ── Artwork ───────────────────────────────────────────────────────────

function drawArtwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  settings: OgSettings,
  images: RenderImages,
): void {
  activeFontStack = FONT_STACKS[settings.fontFamily] ?? FONT_STACKS.sans;

  paintBackground(ctx, w, h, settings, images.background);
  paintDecoration(ctx, w, h, settings);

  const u = w / 1200; // design unit — layouts scale with export size
  const margin = Math.round(88 * u);
  const textColor = normalizeHex(settings.textColor, '#ffffff');
  const accent = normalizeHex(settings.accentColor, '#f59e0b');
  const title = settings.title.trim();
  const subtitle = settings.subtitle.trim();
  const brand = settings.brand.trim();
  const logo = images.logo;

  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  switch (settings.template) {
    case 'classic':
    case 'banner': {
      const barW = settings.template === 'banner' ? Math.round(18 * u) : 0;
      if (barW > 0) {
        ctx.fillStyle = accent;
        ctx.fillRect(0, 0, barW, h);
      }
      const x = margin + barW;
      const maxWidth = w - x - margin;
      const block = layoutTitleSub(ctx, u, maxWidth, title, subtitle);
      const rowH = brand || logo ? 44 * u : 0;
      const bottom = h - margin - (rowH > 0 ? rowH + 12 * u : 0);
      const y = margin + Math.max(0, (bottom - margin - block.height) / 2);
      drawTitleSub(ctx, block, x, y, textColor);
      if (rowH > 0) {
        const rowY = h - margin - rowH;
        let bx = x;
        if (logo) bx += drawLogoRow(ctx, logo, bx, rowY, rowH) + 16 * u;
        if (brand) {
          setFont(ctx, 26 * u, 600);
          ctx.fillStyle = accent;
          ctx.fillText(brand, bx, rowY + (rowH - 26 * u) / 2);
        }
      }
      break;
    }

    case 'centered': {
      const maxWidth = w - margin * 2;
      const block = layoutTitleSub(ctx, u, maxWidth, title, subtitle);
      const logoH = logo ? 88 * u : 0;
      const logoGap = logo ? 36 * u : 0;
      const brandH = brand ? 26 * u : 0;
      const bottom = h - margin - (brandH > 0 ? brandH + 12 * u : 0);
      const totalH = logoH + logoGap + block.height;
      let y = margin + Math.max(0, (bottom - margin - totalH) / 2);
      if (logo) {
        const dw = logo.width * (logoH / logo.height);
        ctx.drawImage(logo.img, (w - dw) / 2, y, dw, logoH);
        y += logoH + logoGap;
      }
      ctx.textAlign = 'center';
      drawTitleSub(ctx, block, w / 2, y, textColor);
      if (brand) {
        setFont(ctx, 26 * u, 600);
        ctx.fillStyle = accent;
        ctx.fillText(brand, w / 2, h - margin - brandH);
      }
      ctx.textAlign = 'left';
      break;
    }

    case 'strip': {
      const stripH = Math.round(100 * u);
      const maxWidth = w - margin * 2;
      const block = layoutTitleSub(ctx, u, maxWidth, title, subtitle);
      const bottom = h - stripH - margin;
      const y = margin + Math.max(0, (bottom - margin - block.height) / 2);
      drawTitleSub(ctx, block, margin, y, textColor);
      ctx.fillStyle = accent;
      ctx.fillRect(0, h - stripH, w, stripH);
      const rowH = 44 * u;
      const rowY = h - stripH + (stripH - rowH) / 2;
      let bx = margin;
      if (logo) bx += drawLogoRow(ctx, logo, bx, rowY, rowH) + 16 * u;
      if (brand) {
        setFont(ctx, 26 * u, 600);
        ctx.fillStyle = '#ffffff'; // strip is accent-filled; white keeps contrast
        ctx.fillText(brand, bx, rowY + (rowH - 26 * u) / 2);
      }
      break;
    }

    case 'split': {
      const panelW = Math.round(w * 0.38);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, panelW, h);
      if (logo) {
        const maxLogoW = panelW - 64 * u;
        const maxLogoH = h * 0.3;
        const scale = Math.min(maxLogoH / logo.height, maxLogoW / logo.width);
        const dw = logo.width * scale;
        const dh = logo.height * scale;
        ctx.drawImage(logo.img, (panelW - dw) / 2, (h - dh) / 2, dw, dh);
      }
      const x = panelW + margin;
      const maxWidth = w - x - margin;
      const block = layoutTitleSub(ctx, u, maxWidth, title, subtitle);
      const rowH = brand ? 40 * u : 0;
      const bottom = h - margin - (rowH > 0 ? rowH + 12 * u : 0);
      const y = margin + Math.max(0, (bottom - margin - block.height) / 2);
      drawTitleSub(ctx, block, x, y, textColor);
      if (brand) {
        setFont(ctx, 26 * u, 600);
        ctx.fillStyle = accent;
        ctx.fillText(brand, x, h - margin - rowH + (rowH - 26 * u) / 2);
      }
      break;
    }

    case 'minimal': {
      const maxWidth = w - margin * 2;
      const titleFit = title
        ? fitText(ctx, title, { maxWidth, maxLines: 3, baseSize: 104 * u, minSize: 56 * u, weight: 800 })
        : null;
      if (titleFit) {
        const lineH = titleFit.size * 1.12;
        const totalH = titleFit.lines.length * lineH;
        let y = (h - totalH) / 2;
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        setFont(ctx, titleFit.size, 800);
        for (const line of titleFit.lines) {
          ctx.fillText(line, w / 2, y);
          y += lineH;
        }
        ctx.textAlign = 'left';
      }
      break;
    }

    case 'overlay': {
      const scrimH = Math.round(h * 0.5);
      const grad = ctx.createLinearGradient(0, h - scrimH, 0, h);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, h - scrimH, w, scrimH);

      const maxWidth = w - margin * 2;
      const block = layoutTitleSub(ctx, u, maxWidth, title, subtitle);
      const rowH = brand || logo ? 44 * u : 0;
      const bottom = h - margin - (rowH > 0 ? rowH + 12 * u : 0);
      const y = Math.max(margin, bottom - block.height);
      drawTitleSub(ctx, block, margin, y, textColor);
      if (rowH > 0) {
        const rowY = h - margin - rowH;
        let bx = margin;
        if (logo) bx += drawLogoRow(ctx, logo, bx, rowY, rowH) + 16 * u;
        if (brand) {
          setFont(ctx, 26 * u, 600);
          ctx.fillStyle = accent;
          ctx.fillText(brand, bx, rowY + (rowH - 26 * u) / 2);
        }
      }
      break;
    }

    case 'card': {
      const inset = Math.round(64 * u);
      const cardX = inset;
      const cardY = inset;
      const cardW = w - inset * 2;
      const cardH = h - inset * 2;
      const radius = 24 * u;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cardX + radius, cardY);
      ctx.arcTo(cardX + cardW, cardY, cardX + cardW, cardY + cardH, radius);
      ctx.arcTo(cardX + cardW, cardY + cardH, cardX, cardY + cardH, radius);
      ctx.arcTo(cardX, cardY + cardH, cardX, cardY, radius);
      ctx.arcTo(cardX, cardY, cardX + cardW, cardY, radius);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.fill();
      ctx.lineWidth = 2 * u;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.stroke();
      ctx.clip();

      const cardMargin = Math.round(56 * u);
      const maxWidth = cardW - cardMargin * 2;
      const block = layoutTitleSub(ctx, u, maxWidth, title, subtitle);
      const rowH = brand || logo ? 44 * u : 0;
      const innerTop = cardY + cardMargin;
      const innerBottom = cardY + cardH - cardMargin - (rowH > 0 ? rowH + 12 * u : 0);
      const y = innerTop + Math.max(0, (innerBottom - innerTop - block.height) / 2);
      drawTitleSub(ctx, block, cardX + cardMargin, y, textColor);
      if (rowH > 0) {
        const rowY = cardY + cardH - cardMargin - rowH;
        let bx = cardX + cardMargin;
        if (logo) bx += drawLogoRow(ctx, logo, bx, rowY, rowH) + 16 * u;
        if (brand) {
          setFont(ctx, 26 * u, 600);
          ctx.fillStyle = accent;
          ctx.fillText(brand, bx, rowY + (rowH - 26 * u) / 2);
        }
      }
      ctx.restore();
      break;
    }

    case 'frame': {
      const inset = Math.round(40 * u);
      const strokeW = Math.max(2, Math.round(3 * u));
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = strokeW;
      ctx.strokeRect(
        inset + strokeW / 2, inset + strokeW / 2,
        w - inset * 2 - strokeW, h - inset * 2 - strokeW,
      );
      ctx.restore();

      const maxWidth = w - margin * 2;
      const block = layoutTitleSub(ctx, u, maxWidth, title, subtitle);
      const rowH = brand || logo ? 44 * u : 0;
      const bottom = h - margin - (rowH > 0 ? rowH + 12 * u : 0);
      const y = margin + Math.max(0, (bottom - margin - block.height) / 2);
      drawTitleSub(ctx, block, margin, y, textColor);
      if (rowH > 0) {
        const rowY = h - margin - rowH;
        let bx = margin;
        if (logo) bx += drawLogoRow(ctx, logo, bx, rowY, rowH) + 16 * u;
        if (brand) {
          setFont(ctx, 26 * u, 600);
          ctx.fillStyle = accent;
          ctx.fillText(brand, bx, rowY + (rowH - 26 * u) / 2);
        }
      }
      break;
    }

    case 'quote': {
      const maxWidth = w - margin * 2;
      const block = layoutTitleSub(ctx, u, maxWidth, title, subtitle);
      const boxSize = 84 * u;
      const quoteGap = 24 * u;
      const brandH = brand ? 26 * u : 0;
      const bottom = h - margin - (brandH > 0 ? brandH + 12 * u : 0);
      const totalH = boxSize + quoteGap + block.height;
      let y = margin + Math.max(0, (bottom - margin - totalH) / 2);

      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.55;
      drawQuoteMark(ctx, w / 2 - boxSize / 2, y, boxSize);
      ctx.globalAlpha = 1;
      y += boxSize + quoteGap;

      ctx.textAlign = 'center';
      drawTitleSub(ctx, block, w / 2, y, textColor);
      if (brand) {
        setFont(ctx, 26 * u, 600);
        ctx.fillStyle = accent;
        ctx.fillText(brand, w / 2, h - margin - brandH);
      }
      ctx.textAlign = 'left';
      break;
    }
  }
}

// ── Render & export ───────────────────────────────────────────────────

// Sizes the canvas to the settings' active size and draws the full artwork.
export function renderOgImage(
  canvas: HTMLCanvasElement,
  settings: OgSettings,
  images: RenderImages,
): void {
  const { width, height } = getSize(settings.sizeId);
  canvas.width = width;   // also clears the canvas
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  drawArtwork(ctx, width, height, settings, images);
}

const FORMAT_MIME: Record<ExportFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export const FORMAT_EXT: Record<ExportFormat, string> = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp',
};

export function exportFilename(sizeId: SizeId, format: ExportFormat): string {
  const s = getSize(sizeId);
  return `og-image-${s.width}x${s.height}.${FORMAT_EXT[format]}`;
}

// Renders at full resolution on a fresh canvas and encodes to the requested format.
export async function exportImage(
  settings: OgSettings,
  images: RenderImages,
  sizeId: SizeId,
  format: ExportFormat,
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  renderOgImage(canvas, { ...settings, sizeId }, images);
  const quality = format === 'png' ? undefined : 0.92;
  const blob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, FORMAT_MIME[format], quality),
  );
  if (!blob) throw new Error('Export failed — canvas produced no output');
  return blob;
}

// ── Meta tag snippet ──────────────────────────────────────────────────

function escapeAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function buildMetaSnippet(settings: OgSettings, pageUrl: string, imageUrl: string): string {
  const size = getSize(settings.sizeId);
  const page = escapeAttr(pageUrl.trim() || 'https://example.com/page');
  const image = escapeAttr(imageUrl.trim() || `https://example.com/${exportFilename(settings.sizeId, settings.format)}`);
  const title = escapeAttr(settings.title.trim() || 'Page title');
  const description = escapeAttr(settings.subtitle.trim());
  const brand = escapeAttr(settings.brand.trim());

  const lines = [
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${page}">`,
    `<meta property="og:title" content="${title}">`,
    ...(description ? [`<meta property="og:description" content="${description}">`] : []),
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="${size.width}">`,
    `<meta property="og:image:height" content="${size.height}">`,
    ...(brand ? [`<meta property="og:site_name" content="${brand}">`] : []),
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    ...(description ? [`<meta name="twitter:description" content="${description}">`] : []),
    `<meta name="twitter:image" content="${image}">`,
  ];
  return lines.join('\n');
}
