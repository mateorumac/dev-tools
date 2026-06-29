/// <reference lib="webworker" />
// image.worker.ts — OffscreenCanvas-based image conversion worker.
// Handles decode → draw → encode for all supported output formats.
// Reusable by Asset Optimizer and Favicon Generator via the same worker entry point.

import type { WorkerRequest, WorkerResponse } from './types';
import { extractJpegExif, injectJpegExif, encodeAsIco } from '../image-codec';

// Signal readiness to the main thread
self.postMessage({ type: 'READY' } satisfies WorkerResponse);

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  const req = e.data;
  if (req.type !== 'CONVERT') return;

  const { taskId, buffer, settings } = req;

  try {
    const isIco = settings.outputMime === 'image/x-icon';
    // ICO wraps a PNG internally; encode as PNG first then wrap
    const encodeMime = isIco ? 'image/png' : settings.outputMime;

    const sourceBlob = new Blob([buffer], { type: settings.sourceMime });
    const bitmap = await createImageBitmap(sourceBlob);

    const { targetWidth, targetHeight } = settings;
    const canvas = new OffscreenCanvas(targetWidth, targetHeight);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('OffscreenCanvas 2D context unavailable');

    // JPEG has no alpha channel — composite over white to avoid black transparency
    if (encodeMime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close();

    // quality applies only to lossy formats
    const isLossy =
      encodeMime === 'image/jpeg' ||
      encodeMime === 'image/webp' ||
      encodeMime === 'image/avif';
    const qualityOpt = isLossy ? Math.max(0.01, Math.min(1, settings.quality)) : undefined;

    const outputBlob = await canvas.convertToBlob({ type: encodeMime, quality: qualityOpt });
    let outputBuffer = await outputBlob.arrayBuffer();

    if (isIco) {
      outputBuffer = encodeAsIco(outputBuffer, targetWidth, targetHeight);
    }

    // Preserve JPEG EXIF only when both source and target are JPEG
    if (
      settings.preserveExif &&
      encodeMime === 'image/jpeg' &&
      settings.sourceMime === 'image/jpeg'
    ) {
      const exif = extractJpegExif(buffer);
      if (exif) outputBuffer = injectJpegExif(outputBuffer, exif);
    }

    const finalMime = isIco ? 'image/x-icon' : encodeMime;

    (self as DedicatedWorkerGlobalScope).postMessage(
      {
        type: 'RESULT',
        taskId,
        buffer: outputBuffer,
        width: targetWidth,
        height: targetHeight,
        mimeType: finalMime,
      } satisfies WorkerResponse,
      [outputBuffer],
    );
  } catch (err) {
    (self as DedicatedWorkerGlobalScope).postMessage({
      type: 'ERROR',
      taskId,
      message: err instanceof Error ? err.message : String(err),
    } satisfies WorkerResponse);
  }
};
