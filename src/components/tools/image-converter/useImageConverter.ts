import { useState, useCallback, useEffect, useRef } from 'react';
import {
  loadImageFile,
  convertImageFallback,
  buildWorkerSettings,
  DEFAULT_SETTINGS,
  getOutputFilename,
  type ImageFile,
  type ConversionSettings,
  type ConvertedImage,
  type OutputFormat,
  type ResizePreset,
  type FileState,
} from './logic';
import { useWorker } from '@/lib/workers';
import { isWorkerSupported, createImageWorker } from '@/lib/workers';
import type { WorkerRequest, WorkerResponse } from '@/lib/workers/types';
import { createZip } from '@/lib/zip';
import { mimeToLabel } from '@/lib/image-codec';
import { storageGet, storageSet } from '@/lib/storage';
import { showBookmarkPrompt } from '@/lib/bookmarkPrompt';
import { showToast } from '@/lib/toast';
import { trackEvent } from '@/lib/analytics';

export type ConversionState = 'idle' | 'converting' | 'done' | 'error';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB
const SETTINGS_KEY = 'ic-settings';

// Load persisted settings, merging with defaults to handle new keys added in future versions
function loadSettings(): ConversionSettings {
  const saved = storageGet<Partial<ConversionSettings>>(SETTINGS_KEY);
  if (!saved) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...saved };
}

export interface OverallProgress {
  done: number;
  total: number;
}

export interface UseImageConverterReturn {
  files: ImageFile[];
  settings: ConversionSettings;
  conversions: Map<string, ConvertedImage>;
  fileStatuses: Map<string, FileState>;
  conversionState: ConversionState;
  overallProgress: OverallProgress | null;
  activePreviewIndex: number;
  isPasting: boolean;
  addFiles: (incoming: FileList | File[]) => Promise<void>;
  removeFile: (id: string) => void;
  clearFiles: () => void;
  reorderFiles: (fromIndex: number, toIndex: number) => void;
  setFormat: (f: OutputFormat) => void;
  setQuality: (q: number) => void;
  setResize: (on: boolean) => void;
  setResizePreset: (preset: ResizePreset | 'custom') => void;
  setWidth: (w: string) => void;
  setHeight: (h: string) => void;
  setLockAspectRatio: (lock: boolean) => void;
  setSetting: <K extends keyof ConversionSettings>(key: K, value: ConversionSettings[K]) => void;
  convert: () => Promise<void>;
  downloadAll: () => Promise<void>;
  setActivePreviewIndex: (i: number) => void;
}

export function useImageConverter(): UseImageConverterReturn {
  const [files, setFiles] = useState<ImageFile[]>([]);
  // Start from DEFAULT_SETTINGS (matching the server-rendered markup exactly) and
  // apply anything persisted in localStorage only after mount. Reading localStorage
  // in the initializer would make the first client render diverge from the SSR
  // output whenever a returning visitor has non-default settings saved, causing a
  // React hydration mismatch — which silently leaves some elements (e.g. format
  // buttons) with the wrong event handlers attached until a full reload.
  const [settings, setSettings] = useState<ConversionSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);
  const [conversions, setConversions] = useState<Map<string, ConvertedImage>>(new Map());
  const [fileStatuses, setFileStatuses] = useState<Map<string, FileState>>(new Map());
  const [conversionState, setConversionState] = useState<ConversionState>('idle');
  const [overallProgress, setOverallProgress] = useState<OverallProgress | null>(null);
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);
  const [isPasting, setIsPasting] = useState(false);

  // Stable refs for closures
  const filesRef = useRef<ImageFile[]>(files);
  filesRef.current = files;

  // Worker setup — falls back to main-thread canvas when OffscreenCanvas is unavailable
  const { workerRef } = useWorker<WorkerRequest>(createImageWorker, isWorkerSupported);

  // ── Settings persistence ──────────────────────────────────────────
  // Debounced so the quality slider doesn't write on every pixel of movement
  useEffect(() => {
    const timer = setTimeout(() => storageSet(SETTINGS_KEY, settings), 400);
    return () => clearTimeout(timer);
  }, [settings]);

  // ── File management ───────────────────────────────────────────────

  const addFiles = useCallback(async (incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const valid = arr.filter(f => f.type.startsWith('image/') && f.size <= MAX_FILE_SIZE);
    if (valid.length === 0) return;

    const loaded = await Promise.all(valid.map(loadImageFile));
    setFiles(prev => {
      const existing = new Set(prev.map(f => f.name + f.size));
      return [...prev, ...loaded.filter(f => !existing.has(f.name + f.size))];
    });
    setConversions(new Map());
    setFileStatuses(new Map());
    setConversionState('idle');
    setOverallProgress(null);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => {
      const removed = prev.find(f => f.id === id);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter(f => f.id !== id);
    });
    setConversions(prev => {
      const next = new Map(prev);
      const conv = next.get(id);
      if (conv) URL.revokeObjectURL(conv.url);
      next.delete(id);
      return next;
    });
    setFileStatuses(prev => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
    setActivePreviewIndex(i => Math.max(0, i - 1));
  }, []);

  const clearFiles = useCallback(() => {
    setFiles(prev => { prev.forEach(f => URL.revokeObjectURL(f.previewUrl)); return []; });
    setConversions(prev => { prev.forEach(c => URL.revokeObjectURL(c.url)); return new Map(); });
    setFileStatuses(new Map());
    setConversionState('idle');
    setOverallProgress(null);
    setActivePreviewIndex(0);
  }, []);

  // Reorder files — used by future drag-and-drop queue reordering
  const reorderFiles = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  // ── Settings ──────────────────────────────────────────────────────

  const setFormat = useCallback((f: OutputFormat) => {
    setSettings(prev => ({ ...prev, format: f }));
    setConversions(new Map());
    setFileStatuses(new Map());
    setConversionState('idle');
    setOverallProgress(null);
  }, []);

  const setQuality = useCallback((q: number) => {
    setSettings(prev => ({ ...prev, quality: Math.min(100, Math.max(1, Math.round(q))) }));
  }, []);

  const setResize = useCallback((on: boolean) => {
    setSettings(prev => ({ ...prev, resize: on }));
  }, []);

  const setResizePreset = useCallback((preset: ResizePreset | 'custom') => {
    setSettings(prev => {
      if (preset === 'custom') return { ...prev, resizePreset: 'custom' };
      const ref = filesRef.current[0];
      if (!ref) return { ...prev, resizePreset: preset };
      const pct = preset / 100;
      return {
        ...prev,
        resizePreset: preset,
        width: String(Math.round(ref.width * pct)),
        height: String(Math.round(ref.height * pct)),
      };
    });
  }, []);

  const setWidth = useCallback((w: string) => {
    setSettings(prev => {
      if (!prev.lockAspectRatio || filesRef.current.length === 0) {
        return { ...prev, width: w, resizePreset: 'custom' };
      }
      const ref = filesRef.current[0];
      const num = parseFloat(w);
      const h = !isNaN(num) && num > 0 ? String(Math.round(num * (ref.height / ref.width))) : '';
      return { ...prev, width: w, height: h, resizePreset: 'custom' };
    });
  }, []);

  const setHeight = useCallback((h: string) => {
    setSettings(prev => {
      if (!prev.lockAspectRatio || filesRef.current.length === 0) {
        return { ...prev, height: h, resizePreset: 'custom' };
      }
      const ref = filesRef.current[0];
      const num = parseFloat(h);
      const w = !isNaN(num) && num > 0 ? String(Math.round(num * (ref.width / ref.height))) : '';
      return { ...prev, height: h, width: w, resizePreset: 'custom' };
    });
  }, []);

  const setLockAspectRatio = useCallback((lock: boolean) => {
    setSettings(prev => ({ ...prev, lockAspectRatio: lock }));
  }, []);

  const setSetting = useCallback(
    <K extends keyof ConversionSettings>(key: K, value: ConversionSettings[K]) => {
      setSettings(prev => ({ ...prev, [key]: value }));
    },
    [],
  );

  // ── Clipboard paste ───────────────────────────────────────────────

  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      // Don't intercept paste inside text inputs
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      const items = Array.from(e.clipboardData?.items ?? []);
      const imageFiles = items
        .filter(item => item.type.startsWith('image/'))
        .map(item => item.getAsFile())
        .filter((f): f is File => f !== null);
      if (imageFiles.length === 0) return;

      setIsPasting(true);
      await addFiles(imageFiles);
      setTimeout(() => setIsPasting(false), 2000);
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [addFiles]);

  // ── Conversion ────────────────────────────────────────────────────

  const convertFile = useCallback(
    (imageFile: ImageFile, currentSettings: ConversionSettings): Promise<ConvertedImage> => {
      const worker = workerRef.current;
      const workerSettings = buildWorkerSettings(currentSettings, imageFile);

      if (worker) {
        return new Promise((resolve, reject) => {
          const handleMessage = (e: MessageEvent<WorkerResponse>) => {
            const msg = e.data;
            if (msg.type !== 'RESULT' && msg.type !== 'ERROR') return;
            if (msg.taskId !== imageFile.id) return;

            worker.removeEventListener('message', handleMessage);

            if (msg.type === 'RESULT') {
              const blob = new Blob([msg.buffer], { type: msg.mimeType });
              resolve({
                id: imageFile.id,
                blob,
                url: URL.createObjectURL(blob),
                size: blob.size,
                width: msg.width,
                height: msg.height,
                format: mimeToLabel(msg.mimeType),
              });
            } else {
              reject(new Error(msg.message));
            }
          };

          worker.addEventListener('message', handleMessage);

          imageFile.file.arrayBuffer().then(buffer => {
            worker.postMessage(
              { type: 'CONVERT', taskId: imageFile.id, buffer, settings: workerSettings } satisfies WorkerRequest,
              [buffer],
            );
          }).catch(reject);
        });
      }

      return convertImageFallback(imageFile, currentSettings);
    },
    [workerRef],
  );

  // ── Download ──────────────────────────────────────────────────────

  // Shared by the automatic post-export download and the manual re-download button.
  const downloadConverted = useCallback(async (
    targetFiles: ImageFile[],
    convertedMap: Map<string, ConvertedImage>,
    format: OutputFormat,
  ) => {
    const converted = targetFiles
      .map(f => ({ file: f, conv: convertedMap.get(f.id) }))
      .filter((pair): pair is { file: ImageFile; conv: ConvertedImage } => pair.conv !== undefined);

    if (converted.length === 0) return;

    if (converted.length === 1) {
      const { file, conv } = converted[0];
      const a = document.createElement('a');
      a.href = conv.url;
      a.download = getOutputFilename(file.name, format);
      a.click();
      trackEvent('tool_action', { tool: 'image-converter', action: 'download', format, count: 1 });
      showBookmarkPrompt();
      return;
    }

    try {
      const entries = converted.map(({ file, conv }) => ({
        name: getOutputFilename(file.name, format),
        data: conv.blob,
      }));
      const zipBlob = await createZip(entries);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(zipBlob);
      a.download = 'converted-images.zip';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      trackEvent('tool_action', { tool: 'image-converter', action: 'download', format, count: converted.length });
      showBookmarkPrompt();
    } catch (err) {
      console.error('ZIP creation failed:', err);
    }
  }, []);

  const downloadAll = useCallback(
    () => downloadConverted(files, conversions, settings.format),
    [files, conversions, settings.format, downloadConverted],
  );

  // ── Export (convert + auto-download) ────────────────────────────────

  const convert = useCallback(async () => {
    if (files.length === 0 || conversionState === 'converting') return;

    setConversionState('converting');
    setConversions(new Map());
    setOverallProgress({ done: 0, total: files.length });

    const initialStatuses = new Map<string, FileState>();
    files.forEach(f => initialStatuses.set(f.id, { status: 'idle' }));
    setFileStatuses(initialStatuses);

    const accumulated = new Map<string, ConvertedImage>();
    let done = 0;
    let hasError = false;

    for (const file of files) {
      setFileStatuses(prev => new Map(prev).set(file.id, { status: 'converting' }));

      try {
        const result = await convertFile(file, settings);
        accumulated.set(file.id, result);
        done += 1;
        setConversions(new Map(accumulated));
        setFileStatuses(prev => new Map(prev).set(file.id, { status: 'done' }));
        setOverallProgress({ done, total: files.length });
      } catch (err) {
        hasError = true;
        done += 1;
        const message = err instanceof Error ? err.message : 'Conversion failed';
        setFileStatuses(prev => new Map(prev).set(file.id, { status: 'error', error: message }));
        setOverallProgress({ done, total: files.length });
      }
    }

    const finalState = hasError && accumulated.size === 0 ? 'error' : 'done';
    setConversionState(finalState);
    setOverallProgress(null);
    if (finalState === 'done') {
      trackEvent('tool_action', { tool: 'image-converter', action: 'convert', format: settings.format, count: accumulated.size });
      showToast(
        accumulated.size === 1
          ? 'Image exported successfully!'
          : `${accumulated.size} images exported!`,
        { variant: 'success' },
      );
      await downloadConverted(files, accumulated, settings.format);
    }
  }, [files, settings, conversionState, convertFile, downloadConverted]);

  return {
    files,
    settings,
    conversions,
    fileStatuses,
    conversionState,
    overallProgress,
    activePreviewIndex,
    isPasting,
    addFiles,
    removeFile,
    clearFiles,
    reorderFiles,
    setFormat,
    setQuality,
    setResize,
    setResizePreset,
    setWidth,
    setHeight,
    setLockAspectRatio,
    setSetting,
    convert,
    downloadAll,
    setActivePreviewIndex,
  };
}
