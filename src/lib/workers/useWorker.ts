import { useEffect, useRef, useCallback } from 'react';

// Generic lifecycle hook for a typed Web Worker.
// Creates the worker on mount and terminates it on unmount.
// Message handling is left to the caller via workerRef, allowing each
// consumer to implement its own typed promise-per-task protocol.
//
// Reusable by Asset Optimizer, Favicon Generator, and any future tool
// that follows the WorkerRequest / WorkerResponse pattern.
export function useWorker<TReq = unknown>(
  factory: () => Worker,
  enabled = true,
): {
  isActive: boolean;
  post: (msg: TReq, transfer?: Transferable[]) => boolean;
  workerRef: React.RefObject<Worker | null>;
} {
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    if (!enabled) return;
    try {
      workerRef.current = factory();
    } catch (err) {
      console.warn('[useWorker] Failed to initialize worker:', err);
    }
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
    // factory must be stable (module-level fn or useCallback) — intentionally not listed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  const post = useCallback(
    (msg: TReq, transfer: Transferable[] = []): boolean => {
      if (!workerRef.current) return false;
      workerRef.current.postMessage(msg, transfer);
      return true;
    },
    [],
  );

  return { isActive: enabled && workerRef.current !== null, post, workerRef };
}
