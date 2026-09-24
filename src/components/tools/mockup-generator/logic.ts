// Inputs: a screenshot (href/HTMLImageElement + natural size), frame theme, and export width → macOS window mockup as SVG markup or a PNG/WebP Blob.

export type FrameTheme = 'light' | 'dark';
export type StageBackground = 'light' | 'dark' | 'transparent';
export type ExportFormat = 'png' | 'webp' | 'svg';

/** Target width of the whole exported mockup. Presets only ever downscale. */
export type WidthPreset = 'original' | 1920 | 1280 | 800;
export const WIDTH_PRESETS: WidthPreset[] = ['original', 1920, 1280, 800];

export interface MockupSettings {
  frame: FrameTheme;
  stage: StageBackground;
  width: WidthPreset;
}

export const DEFAULT_SETTINGS: MockupSettings = { frame: 'light', stage: 'light', width: 'original' };

/** Guard persisted settings — an unknown stored width falls back to the default. */
export function normalizeSettings(saved: Partial<MockupSettings> | null): MockupSettings {
  const merged = { ...DEFAULT_SETTINGS, ...saved };
  if (!WIDTH_PRESETS.includes(merged.width)) merged.width = DEFAULT_SETTINGS.width;
  return merged;
}

/** A preset applies only when it is narrower than the full-size mockup. */
export function isPresetAvailable(preset: WidthPreset, fullWidth: number | null): boolean {
  return preset === 'original' || fullWidth === null || preset < fullWidth;
}

export interface OutputSize {
  width: number;
  height: number;
  scale: number;        // 1 = native resolution
}

/** Final export dimensions for an image at the chosen preset (never upscaled). */
export function getOutputSize(imgW: number, imgH: number, preset: WidthPreset): OutputSize {
  const g = getGeometry(imgW, imgH);
  if (!isPresetAvailable(preset, g.width) || preset === 'original') {
    return { width: g.width, height: g.height, scale: 1 };
  }
  const scale = preset / g.width;
  return { width: preset, height: Math.round(g.height * scale), scale };
}

export const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'];
export const ACCEPT_ATTR = ACCEPTED_TYPES.join(',');
const MAX_BYTES = 30 * 1024 * 1024;

export interface LoadedImage {
  file: File;
  url: string;          // object URL — used for the live preview and PNG export
  name: string;
  width: number;
  height: number;
  element: HTMLImageElement;
}

// ── Frame palette (output content, not UI styling) ───────────────────

export interface FramePalette {
  barTop: string;
  barBottom: string;
  body: string;
  border: string;
  divider: string;
}

export const PALETTES: Record<FrameTheme, FramePalette> = {
  light: { barTop: '#e5e6ea', barBottom: '#d9dce2', body: '#f5f5f7', border: '#bfc3cb', divider: '#c6cad1' },
  dark:  { barTop: '#303238', barBottom: '#222429', body: '#202226', border: '#484b52', divider: '#151619' },
};

export const TRAFFIC_LIGHTS = ['#ff5f57', '#febc2e', '#28c840'];
const SHADOW_COLOR = '#111111';
const SHADOW_OPACITY = 0.19;
const SHADOW_RGBA = `rgba(17, 17, 17, ${SHADOW_OPACITY})`;

// ── Geometry ─────────────────────────────────────────────────────────

export interface MockupGeometry {
  width: number;        // total output width
  height: number;       // total output height
  margin: number;       // transparent padding around the window (room for the shadow)
  border: number;
  titleBar: number;
  radius: number;
  windowWidth: number;
  windowHeight: number;
  imageX: number;
  imageY: number;
  shadowOffset: number;
  shadowBlur: number;   // Gaussian standard deviation
  dotRadius: number;
  dotSpacing: number;
  dotStart: number;
}

/** Chrome scales with image width; tiny images get chrome sized as if 600px wide. */
export function getGeometry(imgW: number, imgH: number): MockupGeometry {
  const u = Math.max(imgW, 600);
  const margin = Math.round(u * 0.045);
  const border = 2;
  const titleBar = Math.round(u * 0.04);
  const radius = Math.round(u * 0.012);
  const windowWidth = imgW + 2 * border;
  const windowHeight = titleBar + imgH + radius;
  return {
    width: windowWidth + 2 * margin,
    height: windowHeight + 2 * margin,
    margin,
    border,
    titleBar,
    radius,
    windowWidth,
    windowHeight,
    imageX: margin + border,
    imageY: margin + titleBar,
    shadowOffset: u * 0.012,
    shadowBlur: u * 0.009,
    dotRadius: u * 0.0073,
    dotSpacing: u * 0.025,
    dotStart: u * 0.024,
  };
}

// ── SVG ──────────────────────────────────────────────────────────────

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Build the mockup as standalone SVG markup. `href` is embedded as the image
 * source — pass an object URL for the in-page preview, a data URL for export.
 * `output` sets the display width/height attributes; the viewBox (and the
 * embedded image) always stay at full resolution, so nothing is lost.
 */
export function buildMockupSvg(
  href: string, imgW: number, imgH: number, theme: FrameTheme, output?: OutputSize,
): string {
  const g = getGeometry(imgW, imgH);
  const c = PALETTES[theme];
  const { margin: m, radius: r, windowWidth: ww, windowHeight: wh, imageY: iy } = g;
  const right = m + ww;

  const dots = TRAFFIC_LIGHTS.map((fill, i) =>
    `<circle cx="${r2(m + g.dotStart + i * g.dotSpacing)}" cy="${r2(m + g.titleBar / 2)}" r="${r2(g.dotRadius)}" fill="${fill}"/>`,
  ).join('');

  const outW = output?.width ?? g.width;
  const outH = output?.height ?? g.height;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${outW}" height="${outH}" viewBox="0 0 ${g.width} ${g.height}">
<title>macOS window mockup</title>
<defs>
<linearGradient id="mk-bar" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c.barTop}"/><stop offset="1" stop-color="${c.barBottom}"/></linearGradient>
<filter id="mk-shadow" x="-20%" y="-25%" width="140%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${r2(g.shadowBlur)}"/></filter>
</defs>
<g id="window-shadow"><rect x="${m}" y="${r2(m + g.shadowOffset)}" width="${ww}" height="${wh}" rx="${r}" fill="${SHADOW_COLOR}" opacity="${SHADOW_OPACITY}" filter="url(#mk-shadow)"/></g>
<g id="window-frame"><rect x="${m}" y="${m}" width="${ww}" height="${wh}" rx="${r}" fill="${c.body}" stroke="${c.border}" stroke-width="1"/>
<path d="M ${m + r} ${m} H ${right - r} Q ${right} ${m} ${right} ${m + r} V ${iy} H ${m} V ${m + r} Q ${m} ${m} ${m + r} ${m} Z" fill="url(#mk-bar)"/>
<path d="M ${m} ${iy - 0.5} H ${right}" stroke="${c.divider}"/>
${dots}
</g>
<g id="screenshot"><image x="${g.imageX}" y="${iy}" width="${imgW}" height="${imgH}" preserveAspectRatio="xMidYMid meet" xlink:href="${href}"/></g>
</svg>`;
}

// ── Canvas (PNG / WebP) ──────────────────────────────────────────────

/** Draw the same mockup onto a canvas, scaled down to `output` (native resolution at scale 1). */
export function renderMockupToCanvas(
  canvas: HTMLCanvasElement, img: HTMLImageElement, theme: FrameTheme, output: OutputSize,
): void {
  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const g = getGeometry(imgW, imgH);
  const c = PALETTES[theme];
  const { margin: m, radius: r, windowWidth: ww, windowHeight: wh, imageY: iy } = g;
  const s = output.scale;

  canvas.width = output.width;
  canvas.height = output.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');
  ctx.clearRect(0, 0, output.width, output.height);
  // Draw in full-size coordinates; the transform does the downscale
  ctx.scale(s, s);
  ctx.imageSmoothingQuality = 'high';

  // Window body, casting the drop shadow. shadowBlur ≈ 2 × Gaussian σ, and
  // unlike ctx.filter it works in every browser (older Safari lacks filter).
  ctx.save();
  ctx.shadowColor = SHADOW_RGBA;
  // Shadow values ignore the transform, so scale them by hand
  ctx.shadowBlur = g.shadowBlur * 2 * s;
  ctx.shadowOffsetY = g.shadowOffset * s;
  ctx.beginPath();
  ctx.roundRect(m, m, ww, wh, r);
  ctx.fillStyle = c.body;
  ctx.fill();
  ctx.restore();

  // Title bar, clipped to the rounded window shape
  ctx.save();
  ctx.clip();
  const bar = ctx.createLinearGradient(0, m, 0, iy);
  bar.addColorStop(0, c.barTop);
  bar.addColorStop(1, c.barBottom);
  ctx.fillStyle = bar;
  ctx.fillRect(m, m, ww, iy - m);
  ctx.restore();

  // Outline (1px, centred on the edge like the SVG stroke)
  ctx.beginPath();
  ctx.roundRect(m, m, ww, wh, r);
  ctx.strokeStyle = c.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Divider under the title bar
  ctx.beginPath();
  ctx.moveTo(m, iy - 0.5);
  ctx.lineTo(m + ww, iy - 0.5);
  ctx.strokeStyle = c.divider;
  ctx.stroke();

  // Traffic lights
  TRAFFIC_LIGHTS.forEach((fill, i) => {
    ctx.beginPath();
    ctx.arc(m + g.dotStart + i * g.dotSpacing, m + g.titleBar / 2, g.dotRadius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  });

  ctx.drawImage(img, g.imageX, iy, imgW, imgH);
}

const RASTER_MIME = { png: 'image/png', webp: 'image/webp' } as const;
const WEBP_QUALITY = 0.92;

export async function canvasToBlob(canvas: HTMLCanvasElement, format: 'png' | 'webp'): Promise<Blob> {
  const mime = RASTER_MIME[format];
  const blob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, mime, format === 'webp' ? WEBP_QUALITY : undefined),
  );
  if (!blob) {
    throw new Error(`${format.toUpperCase()} export failed — the image may be too large for this browser. Try a smaller width or the SVG download.`);
  }
  // Browsers without a WebP encoder (older Safari) silently fall back to PNG
  if (blob.type !== mime) throw new Error("This browser can't create WebP files. Download the PNG instead.");
  return blob;
}

// ── Files ────────────────────────────────────────────────────────────

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Choose a PNG, JPEG, WebP, AVIF, or GIF image.';
  if (file.size > MAX_BYTES) return 'That image is larger than 30 MB. Try a smaller file.';
  return null;
}

export function exportFilename(sourceName: string, theme: FrameTheme, format: ExportFormat, output: OutputSize): string {
  const base = sourceName
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'screenshot';
  const size = output.scale === 1 ? '' : `-${output.width}w`;
  return `${base}-mac-window-${theme === 'dark' ? 'black' : 'white'}${size}.${format}`;
}
