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
  | 'split' | 'minimal' | 'overlay' | 'card';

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
];

// ── Decorations ──────────────────────────────────────────────────────

export type DecorationId = 'none' | 'blobs' | 'dots' | 'shapes' | 'stripes';

export interface DecorationDef {
  id: DecorationId;
  label: string;
}

export const DECORATIONS: DecorationDef[] = [
  { id: 'none',    label: 'None' },
  { id: 'blobs',   label: 'Blobs' },
  { id: 'dots',    label: 'Dot grid' },
  { id: 'shapes',  label: 'Shapes' },
  { id: 'stripes', label: 'Stripes' },
];

// ── Settings ──────────────────────────────────────────────────────────

export type BackgroundMode = 'solid' | 'gradient' | 'image';
export type ExportFormat = 'png' | 'jpeg' | 'webp';

export interface OgSettings {
  title: string;
  subtitle: string;
  brand: string;
  template: TemplateId;
  decoration: DecorationId;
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
  decoration: 'none',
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

// The site self-hosts no webfonts, so canvas text uses the system stack for
// deterministic, zero-download rendering.
export const OG_FONT = '-apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

function setFont(ctx: CanvasRenderingContext2D, size: number, weight: number): void {
  ctx.font = `${weight} ${Math.round(size)}px ${OG_FONT}`;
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
// Low-opacity accent-color decoration painted after the background and
// before any text. Positions are fixed (no randomness) so preview and
// full-resolution export always render identically.

function paintBlobs(ctx: CanvasRenderingContext2D, w: number, h: number, color: string): void {
  const u = w / 1200;
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.filter = `blur(${Math.round(48 * u)}px)`;
  ctx.fillStyle = color;
  const blobs: [number, number, number][] = [
    [w * 0.88, h * 0.08, 210 * u],
    [w * 0.98, h * 0.32, 150 * u],
    [w * 0.78, h * 0.28, 110 * u],
  ];
  for (const [cx, cy, r] of blobs) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintDots(ctx: CanvasRenderingContext2D, w: number, h: number, color: string): void {
  const u = w / 1200;
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = color;
  const spacing = 26 * u;
  const radius = 2.5 * u;
  const cols = 7;
  const rows = 7;
  const originX = w - spacing * cols - 32 * u;
  const originY = h - spacing * rows - 32 * u;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      ctx.beginPath();
      ctx.arc(originX + col * spacing, originY + row * spacing, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function paintShapes(ctx: CanvasRenderingContext2D, w: number, color: string): void {
  const u = w / 1200;
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3 * u;

  // Ring
  ctx.beginPath();
  ctx.arc(w - 130 * u, 120 * u, 70 * u, 0, Math.PI * 2);
  ctx.stroke();

  // Filled circle
  ctx.beginPath();
  ctx.arc(w - 260 * u, 220 * u, 30 * u, 0, Math.PI * 2);
  ctx.fill();

  // Triangle outline
  ctx.beginPath();
  ctx.moveTo(w - 60 * u, 220 * u);
  ctx.lineTo(w - 20 * u, 300 * u);
  ctx.lineTo(w - 100 * u, 300 * u);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

function paintStripes(ctx: CanvasRenderingContext2D, w: number, h: number, color: string): void {
  const u = w / 1200;
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = color;
  ctx.lineWidth = 14 * u;
  ctx.lineCap = 'round';
  const rayLen = Math.hypot(w, h);
  const originX = -40 * u;
  const originY = -40 * u;
  const angles = [22, 34, 46, 58]; // degrees from the top-left corner
  for (const deg of angles) {
    const rad = (deg * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + Math.cos(rad) * rayLen, originY + Math.sin(rad) * rayLen);
    ctx.stroke();
  }
  ctx.restore();
}

function paintDecoration(ctx: CanvasRenderingContext2D, w: number, h: number, settings: OgSettings): void {
  if (settings.decoration === 'none') return;
  const color = normalizeHex(settings.accentColor, '#f59e0b');
  switch (settings.decoration) {
    case 'blobs':   paintBlobs(ctx, w, h, color); break;
    case 'dots':    paintDots(ctx, w, h, color); break;
    case 'shapes':  paintShapes(ctx, w, color); break;
    case 'stripes': paintStripes(ctx, w, h, color); break;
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
  const image = escapeAttr(imageUrl.trim() || `https://example.com/${exportFilename(settings.sizeId, 'png')}`);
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
