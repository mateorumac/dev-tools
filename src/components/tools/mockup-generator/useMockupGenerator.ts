import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  DEFAULT_SETTINGS,
  ACCEPTED_TYPES,
  buildMockupSvg,
  getGeometry,
  getOutputSize,
  normalizeSettings,
  renderMockupToCanvas,
  canvasToBlob,
  validateImageFile,
  exportFilename,
  type ExportFormat,
  type LoadedImage,
  type MockupSettings,
  type OutputSize,
} from './logic';
import { downloadBlob } from '@/lib/download';
import { readAsDataURL } from '@/lib/files';
import { errorMessage } from '@/lib/errors';
import { showBookmarkPrompt } from '@/lib/bookmarkPrompt';
import { storageGet, storageSet } from '@/lib/storage';
import { trackEvent } from '@/lib/analytics';
import { useHydrationSafeState } from '@/lib/useHydrationSafeState';

const SETTINGS_KEY = 'mockup-settings';

export type ExportKind = ExportFormat;

function loadSettings(): MockupSettings {
  return normalizeSettings(storageGet<Partial<MockupSettings>>(SETTINGS_KEY));
}

async function loadImage(file: File): Promise<LoadedImage> {
  const url = URL.createObjectURL(file);
  const element = new Image();
  element.src = url;
  try {
    await element.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('This image could not be opened. Try a different file.');
  }
  return { file, url, name: file.name, width: element.naturalWidth, height: element.naturalHeight, element };
}

export interface UseMockupGeneratorReturn {
  settings: MockupSettings;
  setSetting: <K extends keyof MockupSettings>(key: K, value: MockupSettings[K]) => void;
  image: LoadedImage | null;
  loadError: string | null;
  selectFile: (file: File) => Promise<void>;
  clearImage: () => void;
  previewSvg: string | null;
  /** Full-size mockup width — which presets are narrower (i.e. available) depends on it */
  fullWidth: number | null;
  outputSize: OutputSize | null;
  exporting: ExportKind | null;
  exportError: string | null;
  download: (kind: ExportKind) => Promise<void>;
}

export function useMockupGenerator(): UseMockupGeneratorReturn {
  const [settings, setSettings] = useHydrationSafeState<MockupSettings>(DEFAULT_SETTINGS, loadSettings);
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<ExportKind | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  // Monotonic ticket so a slow decode can't overwrite a newer selection
  const loadRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => storageSet(SETTINGS_KEY, settings), 400);
    return () => clearTimeout(timer);
  }, [settings]);

  const setSetting = useCallback(
    <K extends keyof MockupSettings>(key: K, value: MockupSettings[K]) => {
      setSettings(prev => ({ ...prev, [key]: value }));
    },
    [],
  );

  const replaceImage = useCallback((next: LoadedImage | null) => {
    setImage(prev => {
      if (prev) URL.revokeObjectURL(prev.url);
      return next;
    });
  }, []);

  const selectFile = useCallback(async (file: File) => {
    const ticket = ++loadRef.current;
    const err = validateImageFile(file);
    if (err) { setLoadError(err); return; }
    setLoadError(null);
    setExportError(null);
    try {
      const loaded = await loadImage(file);
      if (ticket !== loadRef.current) { URL.revokeObjectURL(loaded.url); return; }
      replaceImage(loaded);
      trackEvent('tool_action', { tool: 'mockup-generator', action: 'load_image' });
    } catch (e) {
      if (ticket === loadRef.current) setLoadError(errorMessage(e));
    }
  }, [replaceImage]);

  const clearImage = useCallback(() => {
    loadRef.current++;
    setLoadError(null);
    setExportError(null);
    replaceImage(null);
  }, [replaceImage]);

  // Revoke the last object URL on unmount
  const imageRef = useRef(image);
  imageRef.current = image;
  useEffect(() => () => {
    if (imageRef.current) URL.revokeObjectURL(imageRef.current.url);
  }, []);

  // Paste a screenshot straight from the clipboard (Ctrl/Cmd+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      const file = Array.from(e.clipboardData?.files ?? []).find(f => ACCEPTED_TYPES.includes(f.type));
      if (!file) return;
      e.preventDefault();
      void selectFile(file);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [selectFile]);

  const previewSvg = useMemo(
    () => (image ? buildMockupSvg(image.url, image.width, image.height, settings.frame) : null),
    [image, settings.frame],
  );

  const fullWidth = useMemo(
    () => (image ? getGeometry(image.width, image.height).width : null),
    [image],
  );

  const outputSize = useMemo(
    () => (image ? getOutputSize(image.width, image.height, settings.width) : null),
    [image, settings.width],
  );

  const download = useCallback(async (kind: ExportKind) => {
    if (!image || !outputSize) return;
    setExporting(kind);
    setExportError(null);
    try {
      let blob: Blob;
      if (kind === 'svg') {
        // Embed the original file bytes so the SVG is self-contained
        const dataUrl = await readAsDataURL(image.file);
        const svg = buildMockupSvg(dataUrl, image.width, image.height, settings.frame, outputSize);
        blob = new Blob([svg], { type: 'image/svg+xml' });
      } else {
        const canvas = document.createElement('canvas');
        renderMockupToCanvas(canvas, image.element, settings.frame, outputSize);
        blob = await canvasToBlob(canvas, kind);
      }
      downloadBlob(blob, exportFilename(image.name, settings.frame, kind, outputSize));
      trackEvent('tool_action', {
        tool: 'mockup-generator', action: 'download', format: kind, frame: settings.frame, width: outputSize.width,
      });
      showBookmarkPrompt();
    } catch (e) {
      setExportError(errorMessage(e));
    } finally {
      setExporting(null);
    }
  }, [image, outputSize, settings.frame]);

  return {
    settings, setSetting,
    image, loadError, selectFile, clearImage,
    previewSvg, fullWidth, outputSize,
    exporting, exportError, download,
  };
}
