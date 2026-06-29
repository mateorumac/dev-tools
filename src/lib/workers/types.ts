// Worker message types shared between the main thread and image.worker.ts.
// Keep this file dependency-free so it loads in both contexts.

export interface WorkerSettings {
  outputMime: string;    // target MIME type, e.g. 'image/webp'
  sourceMime: string;    // source MIME type — used for EXIF extraction
  quality: number;       // 0–1; ignored for lossless formats (PNG, ICO)
  targetWidth: number;
  targetHeight: number;
  preserveExif: boolean; // attempt JPEG EXIF round-trip (JPEG→JPEG only)
}

export type WorkerRequest =
  | {
      type: 'CONVERT';
      taskId: string;
      buffer: ArrayBuffer; // transferable — neutered on the sender after postMessage
      settings: WorkerSettings;
    }
  | { type: 'CANCEL_ALL' };

export type WorkerResponse =
  | {
      type: 'RESULT';
      taskId: string;
      buffer: ArrayBuffer; // transferable — neutered on the worker after postMessage
      width: number;
      height: number;
      mimeType: string;
    }
  | { type: 'ERROR'; taskId: string; message: string }
  | { type: 'READY' };
