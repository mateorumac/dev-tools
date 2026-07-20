import { useEffect, useRef, useState } from 'react';
import { estimateOutputSize, type ImageFile, type ConversionSettings } from './logic';

const DEBOUNCE_MS = 300;

// Debounced wrapper around the async, thumbnail-encode-based size estimate —
// avoids re-encoding on every keystroke/slider tick and ignores stale results
// if settings change again before an in-flight estimate resolves.
export function useEstimatedSize(
  file: ImageFile | null,
  settings: ConversionSettings,
): number | null {
  const [estimate, setEstimate] = useState<number | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (!file) {
      setEstimate(null);
      return;
    }

    const id = ++requestId.current;
    const timer = setTimeout(() => {
      void estimateOutputSize(file, settings).then(result => {
        if (requestId.current === id) setEstimate(result);
      });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [
    file,
    settings.format,
    settings.quality,
    settings.resize,
    settings.resizePreset,
    settings.width,
    settings.height,
    settings.allowUpscale,
  ]);

  return estimate;
}
