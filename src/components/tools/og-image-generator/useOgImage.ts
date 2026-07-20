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
  normalizeDecorations,
  type OgSettings,
  type LoadedImage,
} from './logic';
import { downloadBlob } from '@/lib/download';
import { showBookmarkPrompt } from '@/lib/bookmarkPrompt';
import { copyText } from '@/lib/clipboard';
import { createZip } from '@/lib/zip';
import { storageGet, storageSet } from '@/lib/storage';
import { trackEvent } from '@/lib/analytics';
import { useHydrationSafeState } from '@/lib/useHydrationSafeState';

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
  return { ...DEFAULT_SETTINGS, ...saved, decorations: normalizeDecorations(saved.decorations) };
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
  const [settings, setSettings] = useHydrationSafeState<OgSettings>(DEFAULT_SETTINGS, loadSettings);
  const [logo, setLogoState] = useState<LoadedImage | null>(null);
  const [background, setBackgroundState] = useState<LoadedImage | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  const [renderState, setRenderState] = useState<RenderState>('idle');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [urls, setUrls] = useHydrationSafeState<MetaUrls>({ pageUrl: '', imageUrl: '' }, loadUrls);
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
      trackEvent('tool_action', { tool: 'og-image-generator', action: 'download', format: settings.format });
      showBookmarkPrompt();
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
      trackEvent('tool_action', { tool: 'og-image-generator', action: 'download_all_sizes', count: SIZES.length });
      showBookmarkPrompt();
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
      trackEvent('tool_action', { tool: 'og-image-generator', action: 'copy_snippet' });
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
