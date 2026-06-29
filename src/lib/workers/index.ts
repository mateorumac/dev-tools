// Central export for the shared worker infrastructure.
// Import types, the factory, and the hook from here to keep future tools' code clean.

export type { WorkerRequest, WorkerResponse, WorkerSettings } from './types';
export { useWorker } from './useWorker';

// True when the browser can run OffscreenCanvas inside a Worker.
// Checked on the main thread; correlates with worker-side availability.
export const isWorkerSupported =
  typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined';

// Create a new image-processing Worker instance.
// The URL import is resolved by Vite at build time into a separate chunk.
export function createImageWorker(): Worker {
  return new Worker(new URL('./image.worker.ts', import.meta.url), { type: 'module' });
}
