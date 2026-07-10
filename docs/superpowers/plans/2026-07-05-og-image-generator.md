# OG Image Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the Open Graph Image Generator as a live tool: type a title/subtitle/brand, optionally add a logo and a background (color, gradient, or image), pick a template and size, watch a live canvas preview, download PNG/JPEG/WebP (single size or all sizes as ZIP), and copy ready-to-paste OG + Twitter meta tags — 100% client-side.

**Architecture:** Follows the established tool pattern exactly (mirror the favicon generator, which is the newest reference implementation): registry entry exists (flip to `live`), thin `.astro` page, isolated island under `src/components/tools/og-image-generator/` with pure `logic.ts` + `useOgImage.ts` hook + panel components, namespaced `og-*` CSS file imported in `global.css`. Rendering draws the full-resolution artwork into one `<canvas>` (CSS-scaled for preview); exports re-render onto a fresh canvas and use `canvas.toBlob`. ZIP reuses `lib/zip.ts` (fflate, lazy-loaded). Downloads reuse `lib/download.ts`; copy reuses `lib/clipboard.ts`; persistence reuses `lib/storage.ts`.

**Tech Stack:** Astro 5, React 19 island, TypeScript strict, plain CSS (`og-*` namespace, amber accent via ToolLayout's `--tool-color*` vars), Canvas 2D API, fflate (already a dependency).

## Global Constraints

- **No new dependencies.** fflate is already installed; everything else is native browser APIs.
- **No test runner in this project.** Verification per task = `npm run check` (0 errors) + the manual browser step given in the task. Final task also runs `npm run build`.
- **100% client-side.** Images and text never leave the browser. No network calls.
- **TypeScript strict**: no `any` (use `unknown` + narrowing), no unjustified `!`.
- **CSS**: all in `src/styles/tools/og-image-generator.css`, `og-*` BEM-lite namespace, imported into `layer(components)`. Accent comes from ToolLayout's `--tool-color*` custom properties (amber from the registry: `#B45309` / `#FFFBEB` / `#FDE68A` / `#92400E`) — **do not hardcode accent hexes in CSS; use `var(--tool-color)` etc.**, exactly like `favicon-generator.css` does.
- **Do not modify** other tools, homepage, header, footer, or global styles — except the three required touchpoints: `src/data/tools.ts` (status flip), `src/pages/og-image-generator.astro` (replace coming-soon body), `src/styles/global.css` (one `@import` line).
- **Fonts:** the site ships no webfont files (the `--font-sans` "Inter" entry falls back to system fonts). Canvas text therefore uses a system font stack constant (`OG_FONT` in logic.ts). Await `document.fonts.ready` before rendering. Do not add font files.
- **Accessibility**: labels on every input, keyboard-operable upload buttons with file-picker fallback, `aria-live` for render status / copy feedback / errors, visible `:focus-visible`, color never the sole signal.
- Dev server for manual checks: `npm run dev` → `http://localhost:4321/og-image-generator`.

## File Structure

| File | Action | Responsibility |
|---|---|---|
| `src/data/tools.ts` | Modify | Flip `og-image-generator` status `coming-soon` → `live` |
| `src/pages/og-image-generator.astro` | Modify | Replace coming-soon body with `ToolLayout hideHeader` + island |
| `src/components/tools/og-image-generator/logic.ts` | Create | Pure transforms: sizes, templates, settings types, validation, image loading, text wrapping/fitting, canvas rendering, export encoding, meta snippet builder |
| `src/components/tools/og-image-generator/useOgImage.ts` | Create | React state: settings (persisted), logo/background lifecycle, debounced canvas render, downloads, ZIP, copy |
| `src/components/tools/og-image-generator/OgImageGenerator.tsx` | Create | Island root: hero, two-column layout, feature cards, about/related |
| `src/components/tools/og-image-generator/PreviewPanel.tsx` | Create | Canvas preview + size chips + render status |
| `src/components/tools/og-image-generator/TemplatePicker.tsx` | Create | 4 template buttons with CSS mini-thumbnails |
| `src/components/tools/og-image-generator/TextPanel.tsx` | Create | Title / subtitle / brand inputs + text & accent color fields |
| `src/components/tools/og-image-generator/BackgroundPanel.tsx` | Create | Background mode (solid/gradient/image), overlay slider, logo upload |
| `src/components/tools/og-image-generator/ExportPanel.tsx` | Create | Format picker, Download button, Download-all-sizes ZIP |
| `src/components/tools/og-image-generator/MetaSnippetCard.tsx` | Create | Page/image URL inputs + copyable meta tag snippet |
| `src/components/tools/og-image-generator/StickyBar.tsx` | Create | Mobile sticky download bar |
| `src/styles/tools/og-image-generator.css` | Create | All tool styles, `og-*` namespace |
| `src/styles/global.css` | Modify | One `@import` line |

## Product Decisions (locked)

- **Text inputs:** title (≤120 chars, soft warning above 90 — long titles get truncated by social platforms), subtitle (≤200), brand/site name (≤40). All optional at render time — the canvas simply skips empty parts. Defaults prefill sample copy so the preview is never blank (the tool's "empty state" is a good-looking sample image).
- **Sizes (4):** `1200×630` Open Graph default, `1600×900` Twitter/X large, `1200×1200` square, `1080×1080` social square. One size is active at a time (chips above the preview); "Download all sizes" exports all four as PNGs in a ZIP.
- **Formats:** PNG (default), JPEG (0.92), WebP (0.92) — all via native `canvas.toBlob`, same approach the image converter already uses.
- **Templates (4):** `classic` (left-aligned text, brand row bottom-left), `centered` (logo above centered text), `banner` (classic + accent bar on the left edge), `strip` (full-width accent strip at the bottom carrying logo + brand).
- **Backgrounds:** solid color, 2-stop linear gradient (angle 0–360), or uploaded image (cover-fit + adjustable black overlay 0–80% for text contrast). Image mode with no image uploaded falls back to the solid color.
- **Uploads (logo + background):** PNG, JPEG, WebP, SVG; max 5 MB each. Invalid file → inline error, previous image kept.
- **Layout math is resolution-independent:** all dimensions derive from a design unit `u = width / 1200`, so every export size renders the same composition. Title auto-shrinks from `72u` down to `40u` to fit ≤3 lines, then ellipsizes; subtitle wraps to ≤2 lines with ellipsis.
- **Persistence:** all scalar settings + meta URLs persist to localStorage (`lib/storage.ts`). Uploaded images are **not** persisted.
- **Meta snippet:** `og:type/url/title/description/image/image:width/image:height/site_name` + `twitter:card/title/description/image`, built from the current settings; page/image URL inputs with `https://example.com/…` placeholders used when empty. Values are HTML-attribute-escaped.

---

### Task 1: Pure tool logic (`logic.ts`)

**Files:**
- Create: `src/components/tools/og-image-generator/logic.ts`

**Interfaces:**
- Consumes: nothing from other tasks (pure, framework-free; DOM canvas types only).
- Produces (used by Task 2's hook and Tasks 4–8 components):
  - Constants: `SIZES: SizeDef[]`, `TEMPLATES: TemplateDef[]`, `DEFAULT_SETTINGS: OgSettings`, `ACCEPT_ATTR: string`, `TITLE_MAX`, `SUBTITLE_MAX`, `BRAND_MAX`, `FORMAT_EXT`
  - Types: `OgSettings`, `SizeId`, `SizeDef`, `TemplateId`, `TemplateDef`, `BackgroundMode`, `ExportFormat`, `LoadedImage`, `RenderImages`
  - Functions: `getSize(id)`, `normalizeHex(value, fallback)`, `validateImageFile(file)`, `titleWarning(title)`, `loadImage(file)`, `wrapText(ctx, text, maxWidth)`, `clampLines(ctx, lines, maxLines, maxWidth)`, `fitText(ctx, text, opts)`, `renderOgImage(canvas, settings, images)`, `exportImage(settings, images, sizeId, format)`, `exportFilename(sizeId, format)`, `buildMetaSnippet(settings, pageUrl, imageUrl)`

- [ ] **Step 1: Create the file with the complete implementation**

```ts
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

// ── Templates ─────────────────────────────────────────────────────────

export type TemplateId = 'classic' | 'centered' | 'banner' | 'strip';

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
];

// ── Settings ──────────────────────────────────────────────────────────

export type BackgroundMode = 'solid' | 'gradient' | 'image';
export type ExportFormat = 'png' | 'jpeg' | 'webp';

export interface OgSettings {
  title: string;
  subtitle: string;
  brand: string;
  template: TemplateId;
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
```

- [ ] **Step 2: Verify types**

Run: `npm run check`
Expected: `0 errors, 0 warnings`

- [ ] **Step 3: Commit**

```bash
git add src/components/tools/og-image-generator/logic.ts
git commit -m "feat: og image generator pure logic — sizes, templates, rendering, meta snippet"
```

---

### Task 2: State hook (`useOgImage.ts`)

**Files:**
- Create: `src/components/tools/og-image-generator/useOgImage.ts`

**Interfaces:**
- Consumes: everything from `./logic` (Task 1); `downloadBlob` from `@/lib/download`; `copyText` from `@/lib/clipboard`; `createZip` from `@/lib/zip`; `storageGet`/`storageSet` from `@/lib/storage`.
- Produces: `useOgImage(): UseOgImageReturn` — the exact shape below is what Tasks 3–8 wire into components.

- [ ] **Step 1: Create the hook**

```ts
import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  DEFAULT_SETTINGS,
  SIZES,
  validateImageFile,
  titleWarning,
  loadImage,
  renderOgImage,
  exportImage,
  exportFilename,
  buildMetaSnippet,
  type OgSettings,
  type LoadedImage,
} from './logic';
import { downloadBlob } from '@/lib/download';
import { copyText } from '@/lib/clipboard';
import { createZip } from '@/lib/zip';
import { storageGet, storageSet } from '@/lib/storage';

export type RenderState = 'idle' | 'rendering' | 'done' | 'error';

const SETTINGS_KEY = 'og-settings';
const URLS_KEY = 'og-meta-urls';

interface MetaUrls {
  pageUrl: string;
  imageUrl: string;
}

function loadSettings(): OgSettings {
  const saved = storageGet<Partial<OgSettings>>(SETTINGS_KEY);
  if (!saved) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...saved };
}

function loadUrls(): MetaUrls {
  return storageGet<MetaUrls>(URLS_KEY) ?? { pageUrl: '', imageUrl: '' };
}

export interface UseOgImageReturn {
  settings: OgSettings;
  setSetting: <K extends keyof OgSettings>(key: K, value: OgSettings[K]) => void;
  logo: LoadedImage | null;
  background: LoadedImage | null;
  logoError: string | null;
  backgroundError: string | null;
  setLogo: (file: File) => Promise<void>;
  clearLogo: () => void;
  setBackground: (file: File) => Promise<void>;
  clearBackground: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  renderState: RenderState;
  exporting: boolean;
  exportError: string | null;
  warning: string | null;
  pageUrl: string;
  imageUrl: string;
  setPageUrl: (v: string) => void;
  setImageUrl: (v: string) => void;
  snippet: string;
  copied: boolean;
  download: () => Promise<void>;
  downloadAllSizes: () => Promise<void>;
  copySnippet: () => Promise<void>;
}

export function useOgImage(): UseOgImageReturn {
  const [settings, setSettings] = useState<OgSettings>(loadSettings);
  const [logo, setLogoState] = useState<LoadedImage | null>(null);
  const [background, setBackgroundState] = useState<LoadedImage | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  const [renderState, setRenderState] = useState<RenderState>('idle');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [urls, setUrls] = useState<MetaUrls>(loadUrls);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Monotonic counter so a stale (slow) render can't clobber a newer one
  const renderRef = useRef(0);

  const warning = useMemo(() => titleWarning(settings.title), [settings.title]);
  const snippet = useMemo(
    () => buildMetaSnippet(settings, urls.pageUrl, urls.imageUrl),
    [settings, urls],
  );

  // ── Persistence (debounced like the other tools) ───────────────────
  useEffect(() => {
    const timer = setTimeout(() => storageSet(SETTINGS_KEY, settings), 400);
    return () => clearTimeout(timer);
  }, [settings]);

  useEffect(() => {
    const timer = setTimeout(() => storageSet(URLS_KEY, urls), 400);
    return () => clearTimeout(timer);
  }, [urls]);

  const setSetting = useCallback(
    <K extends keyof OgSettings>(key: K, value: OgSettings[K]) => {
      setSettings(prev => ({ ...prev, [key]: value }));
    },
    [],
  );

  // ── Image management ───────────────────────────────────────────────

  const setLogo = useCallback(async (file: File) => {
    const err = validateImageFile(file);
    if (err) { setLogoError(err); return; }
    setLogoError(null);
    try {
      const loaded = await loadImage(file);
      setLogoState(prev => {
        if (prev) URL.revokeObjectURL(prev.url);
        return loaded;
      });
    } catch (e) {
      setLogoError(e instanceof Error ? e.message : 'Failed to load the image.');
    }
  }, []);

  const clearLogo = useCallback(() => {
    setLogoError(null);
    setLogoState(prev => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
  }, []);

  const setBackground = useCallback(async (file: File) => {
    const err = validateImageFile(file);
    if (err) { setBackgroundError(err); return; }
    setBackgroundError(null);
    try {
      const loaded = await loadImage(file);
      setBackgroundState(prev => {
        if (prev) URL.revokeObjectURL(prev.url);
        return loaded;
      });
    } catch (e) {
      setBackgroundError(e instanceof Error ? e.message : 'Failed to load the image.');
    }
  }, []);

  const clearBackground = useCallback(() => {
    setBackgroundError(null);
    setBackgroundState(prev => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
  }, []);

  // ── Debounced live render ──────────────────────────────────────────

  useEffect(() => {
    const timer = setTimeout(() => {
      const run = ++renderRef.current;
      setRenderState('rendering');
      // System fonts are ready immediately, but this guards any late-loaded face
      void document.fonts.ready.then(() => {
        if (run !== renderRef.current) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        try {
          renderOgImage(canvas, settings, { logo, background });
          setRenderState('done');
        } catch {
          setRenderState('error');
        }
      });
    }, 150);
    return () => clearTimeout(timer);
  }, [settings, logo, background]);

  // ── Downloads ──────────────────────────────────────────────────────

  const download = useCallback(async () => {
    setExporting(true);
    setExportError(null);
    try {
      const blob = await exportImage(settings, { logo, background }, settings.sizeId, settings.format);
      downloadBlob(blob, exportFilename(settings.sizeId, settings.format));
    } catch (e) {
      setExportError(e instanceof Error ? e.message : 'Export failed.');
    } finally {
      setExporting(false);
    }
  }, [settings, logo, background]);

  const downloadAllSizes = useCallback(async () => {
    setExporting(true);
    setExportError(null);
    try {
      const entries: { name: string; data: Blob }[] = [];
      for (const size of SIZES) {
        entries.push({
          name: exportFilename(size.id, 'png'),
          data: await exportImage(settings, { logo, background }, size.id, 'png'),
        });
      }
      const zipBlob = await createZip(entries);
      downloadBlob(zipBlob, 'og-images.zip');
    } catch (e) {
      setExportError(e instanceof Error ? e.message : 'ZIP export failed.');
    } finally {
      setExporting(false);
    }
  }, [settings, logo, background]);

  // ── Meta snippet ───────────────────────────────────────────────────

  const setPageUrl = useCallback((v: string) => setUrls(prev => ({ ...prev, pageUrl: v })), []);
  const setImageUrl = useCallback((v: string) => setUrls(prev => ({ ...prev, imageUrl: v })), []);

  const copySnippet = useCallback(async () => {
    const ok = await copyText(snippet);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [snippet]);

  return {
    settings, setSetting,
    logo, background, logoError, backgroundError,
    setLogo, clearLogo, setBackground, clearBackground,
    canvasRef, renderState, exporting, exportError, warning,
    pageUrl: urls.pageUrl, imageUrl: urls.imageUrl, setPageUrl, setImageUrl,
    snippet, copied,
    download, downloadAllSizes, copySnippet,
  };
}
```

- [ ] **Step 2: Verify types**

Run: `npm run check`
Expected: `0 errors, 0 warnings`

- [ ] **Step 3: Commit**

```bash
git add src/components/tools/og-image-generator/useOgImage.ts
git commit -m "feat: og image generator state hook — debounced render, exports, meta snippet"
```

---

### Task 3: Registry flip, page, island root with hero, CSS foundation

**Files:**
- Modify: `src/data/tools.ts` (og-image-generator entry: `status: "coming-soon"` → `status: "live"`)
- Modify: `src/pages/og-image-generator.astro` (replace coming-soon body)
- Create: `src/components/tools/og-image-generator/OgImageGenerator.tsx`
- Create: `src/styles/tools/og-image-generator.css`
- Modify: `src/styles/global.css` (add import after the favicon-generator line)

**Interfaces:**
- Consumes: `useOgImage` (Task 2). Panels don't exist yet — root renders placeholder comments that Tasks 4–8 replace one by one.
- Produces: live route `/og-image-generator`; `.og-root`, `.og-hero*`, `.og-layout`, `.og-left`, `.og-right`, `.og-panel`, `.og-btn*`, `.og-field*`, `.og-input`, `.og-notice*` CSS foundations all later tasks build on.

- [ ] **Step 1: Flip registry status**

In `src/data/tools.ts`, og-image-generator entry:

```ts
    status: "live",
```

- [ ] **Step 2: Rewrite `src/pages/og-image-generator.astro`**

Replace the whole file with:

```astro
---
import ToolLayout from "@/layouts/ToolLayout.astro";
import { getTool } from "@/data/tools";
import { OgImageGenerator as OgImageGeneratorIsland } from "@/components/tools/og-image-generator/OgImageGenerator";

const tool = getTool("og-image-generator");
---

<ToolLayout tool={tool} hideHeader={true}>
  <OgImageGeneratorIsland client:load />
</ToolLayout>
```

- [ ] **Step 3: Create `OgImageGenerator.tsx` (hero + layout skeleton)**

```tsx
import { tools } from '@/data/tools';
import { useOgImage } from './useOgImage';

const RELATED_SLUGS = ['seo-package-generator', 'favicon-generator', 'image-converter'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
  'favicon-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  ),
  'image-converter': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.75"/>
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
      <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};

export function OgImageGenerator() {
  const og = useOgImage();
  void og; // wired in Tasks 4–8

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  return (
    <div className="og-root">

      {/* ── Tool Hero ──────────────────────────────────────────────── */}
      <div className="og-hero">
        <span className="og-hero__live" aria-label="Status: Live">Live</span>
        <div className="og-hero__inner">
          <div className="og-hero__icon-wrap" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.75"/>
              <circle cx="8" cy="10" r="1.5" fill="currentColor" stroke="none"/>
              <path d="m2 15 5-4 4 3 3-2 6 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="og-hero__content">
            <div className="og-hero__top-row">
              <span className="og-hero__category">SEO</span>
            </div>
            <h1 className="og-hero__title">Open Graph Image Generator</h1>
            <p className="og-hero__desc">
              Design a social share image with your title, brand, and logo. Pick a
              template and size, preview it live, then download the image and copy
              the matching meta tags.
            </p>
            <p className="og-hero__privacy">
              <span className="og-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Everything renders in your browser. Images and text never leave your device.
            </p>
          </div>
        </div>
      </div>

      {/* ── Main two-column layout — panels land in Tasks 4–7 ──────── */}
      <div className="og-layout">
        <div className="og-left">
          {/* Task 5: <TemplatePicker /> */}
          {/* Task 5: <TextPanel /> */}
          {/* Task 6: <BackgroundPanel /> */}
        </div>
        <div className="og-right">
          {/* Task 4: <PreviewPanel /> */}
          {/* Task 7: <ExportPanel /> */}
          {/* Task 7: <MetaSnippetCard /> */}
        </div>
      </div>

      {/* Task 8: <StickyBar /> */}

      {/* ── Feature cards ─────────────────────────────────────────── */}
      <div className="og-features" aria-label="Tool features">
        {[
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: '100% Private',
            desc: 'Rendered locally with the Canvas API.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                <path d="M3 10h18" stroke="currentColor" strokeWidth="1.75"/>
              </svg>
            ),
            title: 'Four Templates',
            desc: 'Classic, centered, accent bar, and brand strip.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75"/>
                <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75"/>
                <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75"/>
                <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75"/>
              </svg>
            ),
            title: 'Every Size',
            desc: '1200×630 plus Twitter and square formats.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="m8 8-5 4 5 4M16 8l5 4-5 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Copy-Ready Tags',
            desc: 'OG and Twitter meta tags built for you.',
          },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="og-feature">
            <div className="og-feature__icon" aria-hidden="true">{icon}</div>
            <div className="og-feature__body">
              <p className="og-feature__title">{title}</p>
              <p className="og-feature__desc">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── About + Related ───────────────────────────────────────── */}
      <div className="og-about-related">
        <div className="og-about">
          <h2 className="og-section-title">About this tool</h2>
          <p className="og-about__body">
            Open Graph Image Generator composes your title, subtitle, brand, and logo
            into a share image using the Canvas API, entirely in your browser. Text
            wraps and scales automatically so it always fits, and every size renders
            the same composition. Download PNG, JPEG, or WebP — or all sizes at once —
            and paste the generated meta tags into your page head.
          </p>
          <a href="/" className="og-learn-btn">Learn more</a>
        </div>

        <div className="og-related">
          <h2 className="og-section-title">Related tools</h2>
          <div className="og-related-list">
            {relatedTools.map(tool => (
              <a key={tool.slug} href={`/${tool.slug}`} className="og-related-item">
                <span
                  className="og-related-icon"
                  style={{ backgroundColor: tool.accent.subtle, color: tool.accent.color }}
                  aria-hidden="true"
                >
                  {RELATED_ICONS[tool.slug] ?? null}
                </span>
                <div className="og-related-content">
                  <span className="og-related-name">{tool.title}</span>
                  <span className="og-related-desc">{tool.shortDescription}</span>
                </div>
                <svg className="og-related-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
```

- [ ] **Step 4: Create `src/styles/tools/og-image-generator.css` (foundation)**

Open `src/styles/tools/favicon-generator.css` and copy these blocks verbatim, renaming `fg-` → `og-` (they read the accent from `--tool-color*` vars that ToolLayout sets, so no color changes are needed): `.fg-root`, `.fg-hero` (+ `::after`, `> *`), `.fg-hero__inner`, `.fg-hero__icon-wrap`, `.fg-hero__content`, `.fg-hero__top-row`, `.fg-hero__category`, `.fg-hero__live`, `.fg-hero__title`, `.fg-hero__desc`, `.fg-hero__privacy`, `.fg-hero__privacy-icon`, the hero media queries, `.fg-features`, `.fg-feature*`, `.fg-about-related`, `.fg-about*`, `.fg-section-title`, `.fg-learn-btn`, `.fg-related*`, and the shared form primitives: `.fg-panel`, `.fg-panel__title`, `.fg-panel__header`, `.fg-btn` (+ `--primary`, `--ghost`, `--danger` variants), `.fg-field*`, `.fg-input`, `.fg-color-input*`, `.fg-range`, `.fg-notice` (+ `--error`, `--warning`). The file header comment becomes:

```css
/* ================================================================== */
/* OPEN GRAPH IMAGE GENERATOR — .og-* namespace                       */
/* Accent comes from --tool-color* vars set by ToolLayout (amber)     */
/* ================================================================== */
```

Then add the tool-specific two-column layout (preview column is wider, and comes first on mobile):

```css
/* ── Layout ────────────────────────────────────────────────────────── */

.og-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
}

.og-left,
.og-right {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  min-width: 0;
}

/* Preview above controls on small screens */
.og-right { order: -1; }

@media (min-width: 1024px) {
  .og-layout {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  }
  .og-right { order: 0; }
}
```

- [ ] **Step 5: Register the stylesheet in `src/styles/global.css`**

After the `favicon-generator.css` line:

```css
@import "./tools/og-image-generator.css"      layer(components);
```

- [ ] **Step 6: Verify in browser**

Run: `npm run check` → expected `0 errors`.
Run: `npm run dev`, open `http://localhost:4321/og-image-generator`.
Expected: amber hero with image icon, "Open Graph Image Generator" title, Live badge, SEO category label, privacy line; feature cards and About/Related below; empty middle. Landing page (`/`) shows the tool as Live. The old "Coming soon" block is gone.

- [ ] **Step 7: Commit**

```bash
git add src/data/tools.ts src/pages/og-image-generator.astro src/components/tools/og-image-generator/OgImageGenerator.tsx src/styles/tools/og-image-generator.css src/styles/global.css
git commit -m "feat: og image generator page, hero, and CSS foundation; registry live"
```

---

### Task 4: PreviewPanel — live canvas, size chips, render status

**Files:**
- Create: `src/components/tools/og-image-generator/PreviewPanel.tsx`
- Modify: `src/components/tools/og-image-generator/OgImageGenerator.tsx` (replace Task-4 placeholder in `.og-right`, remove `void og;`)
- Modify: `src/styles/tools/og-image-generator.css` (append)

**Interfaces:**
- Consumes: `SIZES`, `getSize`, `SizeId` from `./logic`; `RenderState` from `./useOgImage`; hook fields `canvasRef`, `settings.sizeId`, `renderState`, `setSetting`.
- Produces: `<PreviewPanel canvasRef sizeId renderState onSizeChange />` with `onSizeChange: (id: SizeId) => void`.

- [ ] **Step 1: Create `PreviewPanel.tsx`**

```tsx
import { SIZES, getSize, type SizeId } from './logic';
import type { RenderState } from './useOgImage';

interface PreviewPanelProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  sizeId: SizeId;
  renderState: RenderState;
  onSizeChange: (id: SizeId) => void;
}

export function PreviewPanel({ canvasRef, sizeId, renderState, onSizeChange }: PreviewPanelProps) {
  const size = getSize(sizeId);

  return (
    <section className="og-panel" aria-labelledby="og-preview-title">
      <div className="og-panel__header">
        <h2 className="og-panel__title" id="og-preview-title">Preview</h2>
        <span className="og-panel__status" aria-live="polite">
          {renderState === 'rendering' && 'Rendering…'}
          {renderState === 'done' && `${size.width} × ${size.height} px`}
          {renderState === 'error' && 'Rendering failed'}
        </span>
      </div>

      <div className="og-size-chips" role="radiogroup" aria-label="Image size">
        {SIZES.map(s => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={s.id === sizeId}
            className={`og-chip${s.id === sizeId ? ' og-chip--active' : ''}`}
            onClick={() => onSizeChange(s.id)}
            title={s.hint}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        className="og-preview-frame"
        style={{ aspectRatio: `${size.width} / ${size.height}` }}
      >
        <canvas
          ref={canvasRef}
          className="og-canvas"
          aria-label={`Open Graph image preview, ${size.width} by ${size.height} pixels`}
        />
      </div>
      <p className="og-field__hint">{size.hint}</p>
    </section>
  );
}
```

- [ ] **Step 2: Wire into root** — replace the Task-4 placeholder inside `.og-right` and delete the `void og;` line:

```tsx
import { PreviewPanel } from './PreviewPanel';
// …inside .og-right:
<PreviewPanel
  canvasRef={og.canvasRef}
  sizeId={og.settings.sizeId}
  renderState={og.renderState}
  onSizeChange={id => og.setSetting('sizeId', id)}
/>
```

- [ ] **Step 3: Append CSS**

```css
/* ── Preview ───────────────────────────────────────────────────────── */

.og-panel__status {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.og-size-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.og-chip {
  padding: var(--space-1) var(--space-3);
  min-height: 32px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: border-color var(--transition-fast), background-color var(--transition-fast), color var(--transition-fast);
}

.og-chip:hover { border-color: var(--tool-color-muted); color: var(--color-text); }
.og-chip--active {
  background: var(--tool-color-subtle);
  border-color: var(--tool-color);
  color: var(--tool-color);
}
.og-chip:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }

.og-preview-frame {
  width: 100%;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-bg);
  /* aspect-ratio comes inline from the active size — reserves space, no CLS */
}

.og-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
```

- [ ] **Step 4: Verify in browser**

`npm run check` → 0 errors. In the dev server: the default sample image renders on load (dark gradient, bold white title, muted subtitle, amber brand text bottom-left); clicking each size chip changes the frame's aspect ratio and re-renders the same composition; the status flips to "Rendering…" then to the pixel dimensions; no layout jump when switching sizes.

- [ ] **Step 5: Commit**

```bash
git add src/components/tools/og-image-generator/PreviewPanel.tsx src/components/tools/og-image-generator/OgImageGenerator.tsx src/styles/tools/og-image-generator.css
git commit -m "feat: og image generator live canvas preview with size chips"
```

---

### Task 5: TemplatePicker, ColorField, TextPanel

**Files:**
- Create: `src/components/tools/og-image-generator/TemplatePicker.tsx`
- Create: `src/components/tools/og-image-generator/ColorField.tsx` (shared field primitive used here and in Task 6 — small addition to the File Structure table)
- Create: `src/components/tools/og-image-generator/TextPanel.tsx`
- Modify: `OgImageGenerator.tsx` (replace both Task-5 placeholders in `.og-left`)
- Modify: `src/styles/tools/og-image-generator.css` (append)

**Interfaces:**
- Consumes: `TEMPLATES`, `TemplateId`, `TITLE_MAX`, `SUBTITLE_MAX`, `BRAND_MAX`, `normalizeHex`, `OgSettings` from `./logic`; hook fields `settings`, `setSetting`, `warning`.
- Produces: `<TemplatePicker value onChange />`, `<ColorField id label value fallback onChange />`, `<TextPanel settings warning onChange />` with `onChange: <K extends keyof OgSettings>(key: K, value: OgSettings[K]) => void`.

- [ ] **Step 1: Create `TemplatePicker.tsx`**

```tsx
import { TEMPLATES, type TemplateId } from './logic';

interface TemplatePickerProps {
  value: TemplateId;
  onChange: (id: TemplateId) => void;
}

export function TemplatePicker({ value, onChange }: TemplatePickerProps) {
  return (
    <section className="og-panel" aria-labelledby="og-template-title">
      <h2 className="og-panel__title" id="og-template-title">Template</h2>
      <div className="og-templates" role="radiogroup" aria-label="Layout template">
        {TEMPLATES.map(t => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={t.id === value}
            className={`og-template${t.id === value ? ' og-template--active' : ''}`}
            onClick={() => onChange(t.id)}
          >
            <span className={`og-template__thumb og-template__thumb--${t.id}`} aria-hidden="true">
              <i /><i /><i />
            </span>
            <span className="og-template__label">{t.label}</span>
            <span className="og-template__desc">{t.desc}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `ColorField.tsx`** (same pattern the favicon generator uses inline)

```tsx
import { normalizeHex } from './logic';

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  fallback: string;
  onChange: (v: string) => void;
}

export function ColorField({ id, label, value, fallback, onChange }: ColorFieldProps) {
  return (
    <div className="og-field">
      <label className="og-field__label" htmlFor={id}>{label}</label>
      <div className="og-color-input">
        <input
          type="color"
          id={id}
          value={normalizeHex(value, fallback)}
          onChange={e => onChange(e.target.value)}
          aria-label={`${label} color picker`}
        />
        <input
          type="text"
          className="og-input og-color-input__hex"
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={e => onChange(normalizeHex(e.target.value, fallback))}
          aria-label={`${label} hex value`}
          spellCheck={false}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `TextPanel.tsx`**

```tsx
import { TITLE_MAX, SUBTITLE_MAX, BRAND_MAX, type OgSettings } from './logic';
import { ColorField } from './ColorField';

interface TextPanelProps {
  settings: OgSettings;
  warning: string | null;
  onChange: <K extends keyof OgSettings>(key: K, value: OgSettings[K]) => void;
}

export function TextPanel({ settings, warning, onChange }: TextPanelProps) {
  return (
    <section className="og-panel" aria-labelledby="og-text-title">
      <h2 className="og-panel__title" id="og-text-title">Content</h2>
      <div className="og-settings">
        <div className="og-field">
          <label className="og-field__label" htmlFor="og-title-input">
            Title <span className="og-field__value">{settings.title.length}/{TITLE_MAX}</span>
          </label>
          <textarea
            id="og-title-input"
            className="og-input og-input--multiline"
            rows={2}
            maxLength={TITLE_MAX}
            value={settings.title}
            onChange={e => onChange('title', e.target.value)}
            placeholder="Your page title"
          />
        </div>
        <div aria-live="polite">
          {warning && <p className="og-notice og-notice--warning">{warning}</p>}
        </div>

        <div className="og-field">
          <label className="og-field__label" htmlFor="og-subtitle-input">
            Subtitle <span className="og-field__value">{settings.subtitle.length}/{SUBTITLE_MAX}</span>
          </label>
          <textarea
            id="og-subtitle-input"
            className="og-input og-input--multiline"
            rows={2}
            maxLength={SUBTITLE_MAX}
            value={settings.subtitle}
            onChange={e => onChange('subtitle', e.target.value)}
            placeholder="A short description of the page"
          />
        </div>

        <div className="og-field">
          <label className="og-field__label" htmlFor="og-brand-input">Brand / site name</label>
          <input
            type="text"
            id="og-brand-input"
            className="og-input"
            maxLength={BRAND_MAX}
            value={settings.brand}
            onChange={e => onChange('brand', e.target.value)}
            placeholder="yoursite.com"
          />
          <p className="og-field__hint">Shown in the brand row, in the accent color.</p>
        </div>

        <div className="og-color-grid">
          <ColorField
            id="og-text-color" label="Text color" fallback="#ffffff"
            value={settings.textColor}
            onChange={v => onChange('textColor', v)}
          />
          <ColorField
            id="og-accent-color" label="Accent color" fallback="#f59e0b"
            value={settings.accentColor}
            onChange={v => onChange('accentColor', v)}
          />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Wire into root** — replace both Task-5 placeholders inside `.og-left`:

```tsx
import { TemplatePicker } from './TemplatePicker';
import { TextPanel } from './TextPanel';
// …inside .og-left:
<TemplatePicker value={og.settings.template} onChange={id => og.setSetting('template', id)} />
<TextPanel settings={og.settings} warning={og.warning} onChange={og.setSetting} />
```

- [ ] **Step 5: Append CSS**

```css
/* ── Template picker ───────────────────────────────────────────────── */

.og-templates {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.og-template {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  cursor: pointer;
  text-align: left;
  transition: border-color var(--transition-fast), background-color var(--transition-fast);
}

.og-template:hover { border-color: var(--tool-color-muted); }
.og-template--active {
  border-color: var(--tool-color);
  background: var(--tool-color-subtle);
}
.og-template:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }

/* Mini layout schematic: i1 = title, i2 = subtitle, i3 = accent element */
.og-template__thumb {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1200 / 630;
  border-radius: var(--radius-sm);
  background: var(--gray-800);
  overflow: hidden;
  margin-bottom: var(--space-1);
}

.og-template__thumb i { position: absolute; display: block; border-radius: 1px; }
.og-template__thumb i:nth-child(1) { height: 14%; background: var(--white); }
.og-template__thumb i:nth-child(2) { height: 8%;  background: var(--gray-400); }
.og-template__thumb i:nth-child(3) { background: var(--tool-color); }

.og-template__thumb--classic i:nth-child(1) { left: 12%; top: 34%; width: 56%; }
.og-template__thumb--classic i:nth-child(2) { left: 12%; top: 54%; width: 40%; }
.og-template__thumb--classic i:nth-child(3) { left: 12%; bottom: 12%; width: 18%; height: 8%; }

.og-template__thumb--centered i:nth-child(1) { left: 22%; top: 42%; width: 56%; }
.og-template__thumb--centered i:nth-child(2) { left: 32%; top: 62%; width: 36%; }
.og-template__thumb--centered i:nth-child(3) { left: 44%; top: 16%; width: 12%; height: 18%; border-radius: 2px; }

.og-template__thumb--banner i:nth-child(1) { left: 18%; top: 34%; width: 56%; }
.og-template__thumb--banner i:nth-child(2) { left: 18%; top: 54%; width: 40%; }
.og-template__thumb--banner i:nth-child(3) { left: 0; top: 0; width: 5%; height: 100%; }

.og-template__thumb--strip i:nth-child(1) { left: 12%; top: 30%; width: 56%; }
.og-template__thumb--strip i:nth-child(2) { left: 12%; top: 50%; width: 40%; }
.og-template__thumb--strip i:nth-child(3) { left: 0; bottom: 0; width: 100%; height: 16%; }

.og-template__label { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--color-text); }
.og-template__desc { font-size: var(--text-xs); color: var(--color-text-muted); }

/* ── Text panel extras ─────────────────────────────────────────────── */

.og-input--multiline {
  resize: vertical;
  min-height: 64px;
  font-family: inherit;
  line-height: var(--leading-normal);
}

.og-color-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

@media (max-width: 480px) {
  .og-color-grid { grid-template-columns: minmax(0, 1fr); }
  .og-templates { grid-template-columns: minmax(0, 1fr); }
}
```

- [ ] **Step 6: Verify in browser**

Typing in the title updates the preview ~150 ms after you stop; a very long title wraps to 3 lines and visibly shrinks; passing 90 characters shows the amber warning notice; the counter tracks length. Each template button's schematic matches what the canvas draws, and switching templates re-lays-out the preview (bar appears for Accent bar, strip for Brand strip, text centers for Centered). Text and accent color changes recolor the canvas. Reloading the page restores all typed text (localStorage).

- [ ] **Step 7: Commit**

```bash
git add src/components/tools/og-image-generator/TemplatePicker.tsx src/components/tools/og-image-generator/ColorField.tsx src/components/tools/og-image-generator/TextPanel.tsx src/components/tools/og-image-generator/OgImageGenerator.tsx src/styles/tools/og-image-generator.css
git commit -m "feat: og image generator template picker and content panel"
```

---

### Task 6: BackgroundPanel — background modes, overlay, logo upload

**Files:**
- Create: `src/components/tools/og-image-generator/BackgroundPanel.tsx`
- Modify: `OgImageGenerator.tsx` (replace Task-6 placeholder in `.og-left`, below TextPanel)
- Modify: `src/styles/tools/og-image-generator.css` (append)

**Interfaces:**
- Consumes: `ACCEPT_ATTR`, `BackgroundMode`, `LoadedImage`, `OgSettings` from `./logic`; `ColorField` (Task 5); hook fields `settings`, `setSetting`, `logo`, `background`, `logoError`, `backgroundError`, `setLogo`, `clearLogo`, `setBackground`, `clearBackground`.
- Produces: `<BackgroundPanel settings onChange background backgroundError onSelectBackground onClearBackground logo logoError onSelectLogo onClearLogo />` where the select callbacks are `(file: File) => void`.

- [ ] **Step 1: Create `BackgroundPanel.tsx`**

```tsx
import { useRef } from 'react';
import { ACCEPT_ATTR, type BackgroundMode, type LoadedImage, type OgSettings } from './logic';
import { ColorField } from './ColorField';

const MODES: { value: BackgroundMode; label: string }[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'image', label: 'Image' },
];

interface ImagePickerRowProps {
  id: string;
  label: string;
  image: LoadedImage | null;
  error: string | null;
  onSelect: (file: File) => void;
  onClear: () => void;
}

function ImagePickerRow({ id, label, image, error, onSelect, onClear }: ImagePickerRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="og-field">
      <span className="og-field__label" id={`${id}-label`}>{label}</span>
      {!image ? (
        <button
          type="button"
          className="og-btn og-btn--ghost og-upload-btn"
          aria-describedby={`${id}-label`}
          onClick={() => inputRef.current?.click()}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 16V4m0 0-4 4m4-4 4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
          </svg>
          Choose image
        </button>
      ) : (
        <div className="og-upload-row">
          <img className="og-upload-thumb" src={image.url} alt="" />
          <span className="og-upload-name" title={image.name}>{image.name}</span>
          <button type="button" className="og-btn og-btn--ghost" onClick={() => inputRef.current?.click()}>
            Replace
          </button>
          <button type="button" className="og-btn og-btn--ghost og-btn--danger" onClick={onClear}>
            Remove
          </button>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="visually-hidden"
        aria-label={`Choose ${label.toLowerCase()} file`}
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) onSelect(file);
          e.target.value = '';
        }}
      />
      <div aria-live="polite">
        {error && <p className="og-notice og-notice--error" role="alert">{error}</p>}
      </div>
    </div>
  );
}

interface BackgroundPanelProps {
  settings: OgSettings;
  onChange: <K extends keyof OgSettings>(key: K, value: OgSettings[K]) => void;
  background: LoadedImage | null;
  backgroundError: string | null;
  onSelectBackground: (file: File) => void;
  onClearBackground: () => void;
  logo: LoadedImage | null;
  logoError: string | null;
  onSelectLogo: (file: File) => void;
  onClearLogo: () => void;
}

export function BackgroundPanel({
  settings, onChange,
  background, backgroundError, onSelectBackground, onClearBackground,
  logo, logoError, onSelectLogo, onClearLogo,
}: BackgroundPanelProps) {
  return (
    <section className="og-panel" aria-labelledby="og-bg-title">
      <h2 className="og-panel__title" id="og-bg-title">Background &amp; logo</h2>
      <div className="og-settings">
        <div className="og-segment" role="radiogroup" aria-label="Background type">
          {MODES.map(m => (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={settings.backgroundMode === m.value}
              className={`og-segment__btn${settings.backgroundMode === m.value ? ' og-segment__btn--active' : ''}`}
              onClick={() => onChange('backgroundMode', m.value)}
            >
              {m.label}
            </button>
          ))}
        </div>

        {settings.backgroundMode === 'solid' && (
          <ColorField
            id="og-bg-color" label="Background color" fallback="#0e0e0b"
            value={settings.bgColor}
            onChange={v => onChange('bgColor', v)}
          />
        )}

        {settings.backgroundMode === 'gradient' && (
          <>
            <div className="og-color-grid">
              <ColorField
                id="og-grad-start" label="Start color" fallback="#111827"
                value={settings.gradientStart}
                onChange={v => onChange('gradientStart', v)}
              />
              <ColorField
                id="og-grad-end" label="End color" fallback="#334155"
                value={settings.gradientEnd}
                onChange={v => onChange('gradientEnd', v)}
              />
            </div>
            <div className="og-field">
              <label className="og-field__label" htmlFor="og-grad-angle">
                Angle <span className="og-field__value">{settings.gradientAngle}°</span>
              </label>
              <input
                type="range" id="og-grad-angle" className="og-range"
                min={0} max={360} step={5}
                value={settings.gradientAngle}
                onChange={e => onChange('gradientAngle', Number(e.target.value))}
              />
            </div>
          </>
        )}

        {settings.backgroundMode === 'image' && (
          <>
            <ImagePickerRow
              id="og-bg-image" label="Background image"
              image={background} error={backgroundError}
              onSelect={onSelectBackground} onClear={onClearBackground}
            />
            {!background && (
              <p className="og-field__hint">
                No image yet — the solid background color is used until you add one.
              </p>
            )}
            <div className="og-field">
              <label className="og-field__label" htmlFor="og-overlay">
                Darken overlay <span className="og-field__value">{settings.overlayOpacity}%</span>
              </label>
              <input
                type="range" id="og-overlay" className="og-range"
                min={0} max={80} step={5}
                value={settings.overlayOpacity}
                onChange={e => onChange('overlayOpacity', Number(e.target.value))}
              />
              <p className="og-field__hint">Keeps text readable on busy photos.</p>
            </div>
          </>
        )}

        <hr className="og-divider" />

        <ImagePickerRow
          id="og-logo" label="Logo (optional)"
          image={logo} error={logoError}
          onSelect={onSelectLogo} onClear={onClearLogo}
        />
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Wire into root** — replace the Task-6 placeholder inside `.og-left`:

```tsx
import { BackgroundPanel } from './BackgroundPanel';
// …inside .og-left, after <TextPanel />:
<BackgroundPanel
  settings={og.settings}
  onChange={og.setSetting}
  background={og.background}
  backgroundError={og.backgroundError}
  onSelectBackground={file => void og.setBackground(file)}
  onClearBackground={og.clearBackground}
  logo={og.logo}
  logoError={og.logoError}
  onSelectLogo={file => void og.setLogo(file)}
  onClearLogo={og.clearLogo}
/>
```

- [ ] **Step 3: Append CSS**

```css
/* ── Segmented control ─────────────────────────────────────────────── */

.og-segment {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-surface);
}

.og-segment__btn {
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.og-segment__btn + .og-segment__btn { border-left: 1px solid var(--color-border); }
.og-segment__btn--active {
  background: var(--tool-color-subtle);
  color: var(--tool-color);
  font-weight: var(--weight-semibold);
}
.og-segment__btn:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: -2px; }

/* ── Upload rows ───────────────────────────────────────────────────── */

.og-upload-btn {
  width: 100%;
  justify-content: center;
  border-style: dashed;
  min-height: 48px;
}

.og-upload-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.og-upload-thumb {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  object-fit: contain;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background:
    repeating-conic-gradient(var(--color-border) 0% 25%, transparent 0% 50%)
    0 0 / 12px 12px;               /* checkerboard reveals transparency */
}

.og-upload-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--text-sm);
}

.og-divider {
  border: none;
  border-top: 1px solid var(--color-border);
  margin: var(--space-2) 0;
}
```

- [ ] **Step 4: Verify in browser**

Solid mode fills the canvas with the picked color; gradient mode shows both stops and the angle slider visibly rotates the gradient; image mode with no upload shows the hint and falls back to the solid color; uploading a photo cover-fills the frame and the overlay slider darkens it; a `.txt` file shows the error notice and keeps the previous state; the logo appears in the brand row (bottom-left for Classic/Accent bar, above the title for Centered, inside the strip for Brand strip); Replace and Remove both work for logo and background; keyboard-only: Tab reaches every segment button, slider, and upload button; Enter opens the file picker.

- [ ] **Step 5: Commit**

```bash
git add src/components/tools/og-image-generator/BackgroundPanel.tsx src/components/tools/og-image-generator/OgImageGenerator.tsx src/styles/tools/og-image-generator.css
git commit -m "feat: og image generator background modes, overlay, and logo upload"
```

---

### Task 7: ExportPanel + MetaSnippetCard — downloads, ZIP, copyable meta tags

**Files:**
- Create: `src/components/tools/og-image-generator/ExportPanel.tsx`
- Create: `src/components/tools/og-image-generator/MetaSnippetCard.tsx`
- Modify: `OgImageGenerator.tsx` (replace both Task-7 placeholders in `.og-right`, below PreviewPanel)
- Modify: `src/styles/tools/og-image-generator.css` (append)

**Interfaces:**
- Consumes: `getSize`, `FORMAT_EXT`, `ExportFormat`, `OgSettings` from `./logic`; hook fields `settings`, `setSetting`, `exporting`, `exportError`, `download`, `downloadAllSizes`, `pageUrl`, `imageUrl`, `setPageUrl`, `setImageUrl`, `snippet`, `copied`, `copySnippet`.
- Produces: `<ExportPanel settings exporting exportError onFormatChange onDownload onDownloadAll />`, `<MetaSnippetCard snippet copied pageUrl imageUrl onPageUrl onImageUrl onCopy />`.

- [ ] **Step 1: Create `ExportPanel.tsx`**

```tsx
import { getSize, FORMAT_EXT, type ExportFormat, type OgSettings } from './logic';

const FORMATS: ExportFormat[] = ['png', 'jpeg', 'webp'];

interface ExportPanelProps {
  settings: OgSettings;
  exporting: boolean;
  exportError: string | null;
  onFormatChange: (f: ExportFormat) => void;
  onDownload: () => void;
  onDownloadAll: () => void;
}

export function ExportPanel({
  settings, exporting, exportError, onFormatChange, onDownload, onDownloadAll,
}: ExportPanelProps) {
  const size = getSize(settings.sizeId);

  return (
    <section className="og-panel" aria-labelledby="og-export-title">
      <h2 className="og-panel__title" id="og-export-title">Download</h2>
      <div className="og-settings">
        <div className="og-segment" role="radiogroup" aria-label="Export format">
          {FORMATS.map(f => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={settings.format === f}
              className={`og-segment__btn${settings.format === f ? ' og-segment__btn--active' : ''}`}
              onClick={() => onFormatChange(f)}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="og-export-actions">
          <button type="button" className="og-btn og-btn--primary" onClick={onDownload} disabled={exporting}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 4v12m0 0-4-4m4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {exporting ? 'Exporting…' : `Download ${size.label} .${FORMAT_EXT[settings.format]}`}
          </button>
          <button type="button" className="og-btn og-btn--ghost" onClick={onDownloadAll} disabled={exporting}>
            All sizes (ZIP)
          </button>
        </div>

        <div aria-live="polite">
          {exportError && <p className="og-notice og-notice--error" role="alert">{exportError}</p>}
        </div>

        <p className="og-field__hint">
          PNG is lossless; JPEG and WebP are smaller. The ZIP contains all four sizes as PNG.
        </p>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `MetaSnippetCard.tsx`**

```tsx
interface MetaSnippetCardProps {
  snippet: string;
  copied: boolean;
  pageUrl: string;
  imageUrl: string;
  onPageUrl: (v: string) => void;
  onImageUrl: (v: string) => void;
  onCopy: () => void;
}

export function MetaSnippetCard({
  snippet, copied, pageUrl, imageUrl, onPageUrl, onImageUrl, onCopy,
}: MetaSnippetCardProps) {
  return (
    <section className="og-panel" aria-labelledby="og-snippet-title">
      <div className="og-panel__header">
        <h2 className="og-panel__title" id="og-snippet-title">Meta tags for your &lt;head&gt;</h2>
        <button type="button" className="og-btn og-btn--ghost" onClick={onCopy}>
          {copied ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.75"/>
              <path d="M5 15V5a2 2 0 0 1 2-2h10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          )}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <span className="visually-hidden" aria-live="polite">
        {copied ? 'Meta tags copied to clipboard' : ''}
      </span>

      <div className="og-url-grid">
        <div className="og-field">
          <label className="og-field__label" htmlFor="og-page-url">Page URL</label>
          <input
            type="url" id="og-page-url" className="og-input"
            value={pageUrl}
            onChange={e => onPageUrl(e.target.value)}
            placeholder="https://example.com/page"
            spellCheck={false}
          />
        </div>
        <div className="og-field">
          <label className="og-field__label" htmlFor="og-image-url">Image URL</label>
          <input
            type="url" id="og-image-url" className="og-input"
            value={imageUrl}
            onChange={e => onImageUrl(e.target.value)}
            placeholder="https://example.com/og-image.png"
            spellCheck={false}
          />
        </div>
      </div>

      <pre className="og-snippet"><code>{snippet}</code></pre>
      <p className="og-field__hint">
        Upload the downloaded image to your site, then set the Image URL to its public address.
      </p>
    </section>
  );
}
```

- [ ] **Step 3: Wire into root** — replace both Task-7 placeholders inside `.og-right`:

```tsx
import { ExportPanel } from './ExportPanel';
import { MetaSnippetCard } from './MetaSnippetCard';
// …inside .og-right, after <PreviewPanel />:
<ExportPanel
  settings={og.settings}
  exporting={og.exporting}
  exportError={og.exportError}
  onFormatChange={f => og.setSetting('format', f)}
  onDownload={() => void og.download()}
  onDownloadAll={() => void og.downloadAllSizes()}
/>
<MetaSnippetCard
  snippet={og.snippet}
  copied={og.copied}
  pageUrl={og.pageUrl}
  imageUrl={og.imageUrl}
  onPageUrl={og.setPageUrl}
  onImageUrl={og.setImageUrl}
  onCopy={() => void og.copySnippet()}
/>
```

- [ ] **Step 4: Append CSS**

```css
/* ── Export & snippet ──────────────────────────────────────────────── */

.og-export-actions {
  display: flex;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.og-export-actions .og-btn--primary {
  flex: 1;
  min-width: 200px;
}

.og-url-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

@media (min-width: 640px) {
  .og-url-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

.og-snippet {
  margin: 0;
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  line-height: 1.6;
  overflow-x: auto;               /* wide code scrolls inside the card */
}
```

- [ ] **Step 5: Verify in browser**

Download saves `og-image-1200x630.png` and the file opens with exactly the previewed composition at full resolution; switching to JPEG/WebP changes the button label and the saved file type; "All sizes (ZIP)" saves `og-images.zip` containing four PNGs named by their dimensions; the ZIP renders match the preview per size. In the snippet: typing a title with quotes and ampersands (`Tom & Jerry's "Guide"`) produces escaped attribute values; clearing the URL fields swaps in `https://example.com/…` placeholders; `og:image:width/height` follow the selected size; Copy flips to "Copied" for 2 s and the pasted text matches the display.

- [ ] **Step 6: Commit**

```bash
git add src/components/tools/og-image-generator/ExportPanel.tsx src/components/tools/og-image-generator/MetaSnippetCard.tsx src/components/tools/og-image-generator/OgImageGenerator.tsx src/styles/tools/og-image-generator.css
git commit -m "feat: og image generator export panel and meta tag snippet card"
```

---

### Task 8: StickyBar, responsive pass, final verification

**Files:**
- Create: `src/components/tools/og-image-generator/StickyBar.tsx`
- Modify: `OgImageGenerator.tsx` (replace Task-8 placeholder after `.og-layout`)
- Modify: `src/styles/tools/og-image-generator.css` (append)

**Interfaces:**
- Consumes: `getSize`, `FORMAT_EXT` from `./logic`; hook fields `settings`, `exporting`, `download`.
- Produces: mobile-only sticky download bar (hidden ≥768px), matching the pattern the other tools use.

- [ ] **Step 1: Create `StickyBar.tsx`**

```tsx
interface StickyBarProps {
  label: string;
  exporting: boolean;
  onDownload: () => void;
}

export function StickyBar({ label, exporting, onDownload }: StickyBarProps) {
  return (
    <div className="og-sticky-bar">
      <button
        type="button"
        className="og-btn og-btn--primary og-sticky-bar__main"
        onClick={onDownload}
        disabled={exporting}
      >
        {exporting ? 'Exporting…' : label}
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Wire into root** — replace the Task-8 placeholder (after the `.og-layout` closing div):

```tsx
import { getSize, FORMAT_EXT } from './logic';
import { StickyBar } from './StickyBar';
// …after </div> closing .og-layout:
<StickyBar
  label={`Download ${getSize(og.settings.sizeId).label} .${FORMAT_EXT[og.settings.format]}`}
  exporting={og.exporting}
  onDownload={() => void og.download()}
/>
```

- [ ] **Step 3: Append CSS**

```css
/* ── Mobile sticky bar ─────────────────────────────────────────────── */

.og-sticky-bar {
  position: fixed;
  inset-inline: 0;
  bottom: 0;
  z-index: var(--z-sticky);
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  padding-bottom: calc(var(--space-3) + env(safe-area-inset-bottom, 0px));
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}

.og-sticky-bar__main { flex: 1; }

@media (min-width: 768px) {
  .og-sticky-bar { display: none; }
}

/* Keep the sticky bar from covering the last content on mobile */
@media (max-width: 767px) {
  .og-root { padding-bottom: 72px; }
}
```

- [ ] **Step 4: Full manual verification (Testing Checklist)**

Run: `npm run check` → `0 errors, 0 warnings`.
Run: `npm run build` → success, `/og-image-generator` page emitted.

Then in the dev server, walk this checklist:

1. **Happy path:** default sample renders on load; edit title/subtitle/brand → preview follows; download PNG → file matches preview at 1200×630.
2. **Every template × every size:** all 16 combinations render with sensible spacing — no clipped text, no overlapping brand row, strip/bar scale with size.
3. **Text extremes:** 120-char title shrinks then ellipsizes at 3 lines; a single unbroken 60-char word hard-wraps without escaping the margins; all three text fields cleared → background-only image, no crash, no stray gaps.
4. **Backgrounds:** solid color; gradient at 0°/90°/135°/360°; photo background cover-fits without distortion at both 1200×630 and 1080×1080; overlay 0% vs 80% visibly changes.
5. **Logo:** raster logo keeps aspect ratio; SVG logo (viewBox only, no width/height) renders; wide logos don't push the brand text off-canvas.
6. **Bad inputs:** `.txt` upload → format error; 6 MB image → size error; corrupt file renamed `.png` → decode error; each error clears on the next valid upload and never wipes the current image.
7. **Exports:** PNG/JPEG/WebP each download and open; ZIP contains 4 correctly named PNGs; rapid double-click on Download doesn't double-fire (button disables while exporting).
8. **Snippet:** quotes/ampersands escaped; URL fields persist after reload; empty description/brand omit their tags; dimensions track the active size.
9. **Persistence:** reload restores text, colors, template, size, format, URLs; uploaded images are gone after reload (expected) and the preview falls back gracefully.
10. **Keyboard-only:** every chip, segment, template, slider, upload button, and copy button reachable and operable; focus rings visible; render status and copy feedback announced via `aria-live`.
11. **Responsive:** 320px — preview stacks above controls, readable, sticky bar shows, no horizontal scroll, tap targets ≥40px; 768px — sticky bar hides; 1024px+ — controls left, preview right, no cramping; snippet scrolls inside its card.
12. **No CLS:** size switches keep the frame area stable (aspect-ratio reserves space); panels don't jump as content loads.
13. **Isolation:** `/favicon-generator`, `/image-converter`, `/seo-package-generator`, and `/` unchanged apart from the Live badge on the OG card.

- [ ] **Step 5: Commit**

```bash
git add src/components/tools/og-image-generator/StickyBar.tsx src/components/tools/og-image-generator/OgImageGenerator.tsx src/styles/tools/og-image-generator.css
git commit -m "feat: og image generator sticky bar and responsive polish"
```

---

## Edge Cases Covered (map to tasks)

| Edge case | Handled in |
|---|---|
| Empty title/subtitle/brand — blocks skipped, layout recenters | Task 1 `layoutTitleSub` + template `switch` guards |
| Single word wider than a line | Task 1 `breakWord` character split |
| Title still too long at minimum size | Task 1 `clampLines` ellipsis |
| SVG upload without intrinsic dimensions (`naturalWidth === 0`) | Task 1 `loadImage` (512 fallback) |
| Image mode with no image uploaded | Task 1 `paintBackground` solid fallback + Task 6 hint |
| Non-matching aspect background photo | Task 1 cover-fit (crop, never stretch) |
| Low-contrast text on busy photos | Task 6 overlay slider (0–80% black) |
| Rapid typing racing the canvas render | Task 2 debounce (150 ms) + monotonic render counter |
| Object URL leaks for logo/background | Task 2 revoke on replace/clear |
| `canvas.toBlob` returning null (e.g. unsupported WebP) | Task 1 throw → Task 2 `exportError` → Task 7 notice |
| Invalid hex color input | Task 1 `normalizeHex` + Task 5 `ColorField` blur snap |
| Quotes/ampersands/angle brackets in meta content | Task 1 `escapeAttr` |
| Clipboard API unavailable | `lib/clipboard.ts` textarea fallback (existing) |
| Double-click on export buttons | Task 2 `exporting` flag disables buttons |

## Out of Scope (YAGNI)

- No custom font upload or Google Fonts picker — system stack keeps it dependency-free; revisit if requested.
- No free-form canvas editor (drag-positioning, multiple text layers, image filters beyond the overlay).
- No per-size layout overrides — the `u = width / 1200` design unit keeps one composition consistent everywhere.
- No Web Worker — at most 4 on-demand renders; the favicon generator proved main-thread canvas is fine at this scale.
- No server-side rendering or URL-based image API (would violate the client-side principle).
- No preview "frames" mocking Twitter/Facebook chrome — the plain canvas is the honest preview; social chrome changes constantly.
