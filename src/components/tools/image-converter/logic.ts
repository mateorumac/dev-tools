// logic.ts — pure, framework-agnostic transforms for Image Converter
// Input: File objects + ConversionSettings. Output: ImageFile / ConvertedImage records.

import {
  getMimeType,
  mimeToLabel,
  resolveTargetDimensions,
  encodeAsIco,
  type ResizeOptions,
} from '@/lib/image-codec';
import type { WorkerSettings } from '@/lib/workers/types';

// ── Types ─────────────────────────────────────────────────────────────

// Output formats supported by the browser's Canvas / OffscreenCanvas API.
// GIF is accepted as INPUT (first frame decoded by createImageBitmap) but cannot be encoded.
export type OutputFormat = 'original' | 'jpeg' | 'png' | 'webp' | 'avif' | 'ico';

export type ResizePreset = 25 | 50 | 75 | 100;

export interface ConversionSettings {
  format: OutputFormat;
  quality: number;            // 1–100; only applied for JPEG / WebP / AVIF
  resize: boolean;
  resizePreset: ResizePreset | 'custom';
  width: string;              // pixel value as string (editable input)
  height: string;
  lockAspectRatio: boolean;
  allowUpscale: boolean;
  stripMetadata: boolean;
  optimizeForWeb: boolean;
}

export interface ImageFile {
  id: string;
  file: File;
  name: string;
  size: number;
  width: number;
  height: number;
  format: string;      // uppercase display label: 'JPEG', 'PNG', …
  previewUrl: string;
}

export type FileStatusState = 'idle' | 'converting' | 'done' | 'error';

export interface FileState {
  status: FileStatusState;
  error?: string;
}

export interface ConvertedImage {
  id: string;
  blob: Blob;
  url: string;
  size: number;
  width: number;
  height: number;
  format: string;   // uppercase display label
}

// ── Defaults ──────────────────────────────────────────────────────────

export const DEFAULT_SETTINGS: ConversionSettings = {
  format: 'jpeg',
  quality: 80,
  resize: false,
  resizePreset: 'custom',
  width: '',
  height: '',
  lockAspectRatio: true,
  allowUpscale: false,
  stripMetadata: true,
  optimizeForWeb: true,
};

// ── Helpers ───────────────────────────────────────────────────────────

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getOutputFilename(name: string, format: OutputFormat): string {
  const base = name.replace(/\.[^.]+$/, '');
  if (format === 'original') return name;
  const ext = format === 'jpeg' ? 'jpg' : format;
  return `${base}.${ext}`;
}

export function getOutputFormat(settings: ConversionSettings, originalFormat: string): string {
  if (settings.format === 'original') return originalFormat;
  return mimeToLabel(getMimeType(settings.format));
}

// Detect display format from a File object
export function getFileFormat(file: File): string {
  const ext = file.name.split('.').pop()?.toUpperCase() ?? '';
  if (ext === 'JPG') return 'JPEG';
  if (ext) return ext;
  return mimeToLabel(file.type);
}

// Whether the selected output format supports the quality slider
export function formatSupportsQuality(format: OutputFormat): boolean {
  return format === 'jpeg' || format === 'webp' || format === 'avif';
}

// Whether the output format is always lossless (quality control has no effect)
export function formatIsLossless(format: OutputFormat): boolean {
  return format === 'png' || format === 'ico';
}

// Build the WorkerSettings object the worker expects from user-facing ConversionSettings
export function buildWorkerSettings(
  settings: ConversionSettings,
  imageFile: ImageFile,
): WorkerSettings {
  const outputMime = getMimeType(settings.format, imageFile.file.type);
  const resizeOpts: ResizeOptions = {
    resize: settings.resize,
    resizePreset: settings.resizePreset,
    width: settings.width,
    height: settings.height,
    allowUpscale: settings.allowUpscale,
  };
  let { width: targetWidth, height: targetHeight } = resolveTargetDimensions(
    imageFile.width,
    imageFile.height,
    resizeOpts,
  );

  // ICO caps at 256×256 regardless of the resize toggle — otherwise the encoded
  // ICO header (which always clamps to 256) would mismatch the embedded image data.
  if (settings.format === 'ico') {
    targetWidth = Math.min(256, targetWidth);
    targetHeight = Math.min(256, targetHeight);
  }

  return {
    outputMime,
    sourceMime: imageFile.file.type,
    quality: Math.max(0.01, Math.min(1, settings.quality / 100)),
    targetWidth,
    targetHeight,
    preserveExif: !settings.stripMetadata,
  };
}

// ── Output size estimation ────────────────────────────────────────────

// Downsampling before measuring compression doesn't work: how well an image
// compresses depends on its detail *at the resolution it's encoded at*, and that
// ratio isn't scale-invariant — shrinking first systematically over- or
// under-states it depending on content. So this does a real encode at the actual
// target dimensions and quality (same pipeline as the real conversion, minus EXIF/ICO
// packaging, which barely move the needle on size) and reports the real byte count.
// Always shown with a "~" prefix in the UI as a reminder that resize math / format
// quirks can still shift the final number slightly. Returns null when no estimate
// is meaningful (e.g. 'original' format, or the canvas can't encode).
export async function estimateOutputSize(
  imageFile: ImageFile,
  settings: ConversionSettings,
): Promise<number | null> {
  if (settings.format === 'original') return imageFile.size;

  const resizeOpts: ResizeOptions = {
    resize: settings.resize,
    resizePreset: settings.resizePreset,
    width: settings.width,
    height: settings.height,
    allowUpscale: settings.allowUpscale,
  };
  let { width: targetWidth, height: targetHeight } = resolveTargetDimensions(
    imageFile.width,
    imageFile.height,
    resizeOpts,
  );

  const isIco = settings.format === 'ico';
  if (isIco) {
    targetWidth = Math.min(256, targetWidth);
    targetHeight = Math.min(256, targetHeight);
  }

  const outputMime = getMimeType(settings.format, imageFile.file.type);
  const encodeMime = isIco ? 'image/png' : outputMime;
  const isLossy =
    encodeMime === 'image/jpeg' || encodeMime === 'image/webp' || encodeMime === 'image/avif';
  const quality = isLossy ? Math.max(0.01, Math.min(1, settings.quality / 100)) : undefined;

  const img = new Image();
  img.src = imageFile.previewUrl;
  await img.decode().catch(() => {});

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  if (encodeMime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const blob: Blob | null = await new Promise(resolve => canvas.toBlob(resolve, encodeMime, quality));
  if (!blob) return null;

  return isIco ? blob.size + 22 : blob.size; // +22 for the ICO container header
}

// ── File loading ──────────────────────────────────────────────────────

async function loadDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Failed to load image dimensions'));
    img.src = url;
  });
}

// Load a File into an ImageFile record (preview URL + dimensions)
export async function loadImageFile(file: File): Promise<ImageFile> {
  const previewUrl = URL.createObjectURL(file);
  const dims = await loadDimensions(previewUrl);
  return {
    id: crypto.randomUUID(),
    file,
    name: file.name,
    size: file.size,
    width: dims.width,
    height: dims.height,
    format: getFileFormat(file),
    previewUrl,
  };
}

// ── Main-thread conversion (fallback when OffscreenCanvas is unavailable) ──

// Kept for browsers that don't support OffscreenCanvas (Safari < 16.4).
// Mirrors the worker logic as closely as possible.
export async function convertImageFallback(
  imageFile: ImageFile,
  settings: ConversionSettings,
): Promise<ConvertedImage> {
  const img = new Image();
  img.src = imageFile.previewUrl;
  await img.decode();

  const resizeOpts: ResizeOptions = {
    resize: settings.resize,
    resizePreset: settings.resizePreset,
    width: settings.width,
    height: settings.height,
    allowUpscale: settings.allowUpscale,
  };
  let { width: targetW, height: targetH } = resolveTargetDimensions(
    imageFile.width,
    imageFile.height,
    resizeOpts,
  );

  const outputMime = getMimeType(settings.format, imageFile.file.type);
  const isIco = outputMime === 'image/x-icon';

  // ICO caps at 256×256 regardless of the resize toggle — otherwise the encoded
  // ICO header (which always clamps to 256) would mismatch the embedded image data.
  if (isIco) {
    targetW = Math.min(256, targetW);
    targetH = Math.min(256, targetH);
  }
  const encodeMime = isIco ? 'image/png' : outputMime;

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  if (encodeMime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const isLossy =
    encodeMime === 'image/jpeg' ||
    encodeMime === 'image/webp' ||
    encodeMime === 'image/avif';
  const quality = isLossy ? Math.max(0.01, Math.min(1, settings.quality / 100)) : undefined;

  let blob: Blob | null = await new Promise(resolve => canvas.toBlob(resolve, encodeMime, quality));

  // Fallback: canvas may not support the requested format in older browsers
  if (!blob) blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Conversion failed — canvas produced no output');

  if (isIco) {
    const pngBuffer = await blob.arrayBuffer();
    const icoBuffer = encodeAsIco(pngBuffer, targetW, targetH);
    blob = new Blob([icoBuffer], { type: 'image/x-icon' });
  }

  const outputLabel = mimeToLabel(isIco ? 'image/x-icon' : encodeMime);

  return {
    id: imageFile.id,
    blob,
    url: URL.createObjectURL(blob),
    size: blob.size,
    width: targetW,
    height: targetH,
    format: outputLabel,
  };
}
