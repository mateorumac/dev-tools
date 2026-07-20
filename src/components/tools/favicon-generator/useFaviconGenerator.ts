import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  DEFAULT_SETTINGS,
  validateFile,
  loadSourceImage,
  sourceSizeWarning,
  generateAssets,
  buildHtmlSnippet,
  hasUsableSource,
  type FaviconSettings,
  type SourceImage,
  type GeneratedAsset,
} from './logic';
import { createZip } from '@/lib/zip';
import { storageGet, storageSet } from '@/lib/storage';
import { useHydrationSafeState } from '@/lib/useHydrationSafeState';
import { copyText } from '@/lib/clipboard';
import { showBookmarkPrompt } from '@/lib/bookmarkPrompt';
import { trackEvent } from '@/lib/analytics';

export type GenerationState = 'idle' | 'generating' | 'done' | 'error';

const SETTINGS_KEY = 'fg-settings';

function loadSettings(): FaviconSettings {
  const saved = storageGet<Partial<FaviconSettings>>(SETTINGS_KEY);
  if (!saved) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...saved };
}

export interface UseFaviconGeneratorReturn {
  source: SourceImage | null;
  settings: FaviconSettings;
  assets: GeneratedAsset[];
  generationState: GenerationState;
  error: string | null;
  warning: string | null;
  snippet: string;
  copied: boolean;
  hasSource: boolean;
  setSource: (file: File) => Promise<void>;
  clearSource: () => void;
  setSetting: <K extends keyof FaviconSettings>(key: K, value: FaviconSettings[K]) => void;
  downloadAsset: (asset: GeneratedAsset) => void;
  downloadZip: () => Promise<void>;
  copySnippet: () => Promise<void>;
}

export function useFaviconGenerator(): UseFaviconGeneratorReturn {
  const [source, setSourceState] = useState<SourceImage | null>(null);
  const [settings, setSettings] = useHydrationSafeState<FaviconSettings>(DEFAULT_SETTINGS, loadSettings);
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);
  const [generationState, setGenerationState] = useState<GenerationState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Monotonic counter so a stale (slow) generation can't clobber a newer one
  const generationRef = useRef(0);

  const warning = useMemo(
    () => (settings.sourceMode === 'upload' && source ? sourceSizeWarning(source) : null),
    [source, settings.sourceMode],
  );
  const snippet = useMemo(() => buildHtmlSnippet(settings), [settings]);
  const hasSource = useMemo(() => hasUsableSource(settings, source), [settings, source]);

  // ── Settings persistence (debounced like image-converter) ─────────
  useEffect(() => {
    const timer = setTimeout(() => storageSet(SETTINGS_KEY, settings), 400);
    return () => clearTimeout(timer);
  }, [settings]);

  const revokeAssets = (list: GeneratedAsset[]) => {
    list.forEach(a => URL.revokeObjectURL(a.url));
  };

  // ── Source management ─────────────────────────────────────────────

  const setSource = useCallback(async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError.message);
      return;
    }
    setError(null);
    try {
      const loaded = await loadSourceImage(file);
      setSourceState(prev => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return loaded;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load the image.');
    }
  }, []);

  // Resets whichever source the current mode is using — the uploaded image,
  // the typed letters, or the picked emoji.
  const clearSource = useCallback(() => {
    generationRef.current += 1; // cancel any in-flight generation
    setSettings(prev => {
      if (prev.sourceMode === 'letters') return { ...prev, letterText: '' };
      if (prev.sourceMode === 'emoji') return { ...prev, emoji: '' };
      return prev;
    });
    setSourceState(prev => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setAssets(prev => { revokeAssets(prev); return []; });
    setGenerationState('idle');
    setError(null);
  }, []);

  const setSetting = useCallback(
    <K extends keyof FaviconSettings>(key: K, value: FaviconSettings[K]) => {
      setSettings(prev => ({ ...prev, [key]: value }));
    },
    [],
  );

  // ── Debounced auto-generation on source/settings change ───────────

  useEffect(() => {
    if (!hasUsableSource(settings, source)) {
      generationRef.current += 1; // cancel any in-flight generation
      setAssets(prev => { revokeAssets(prev); return []; });
      setGenerationState('idle');
      return;
    }
    const timer = setTimeout(async () => {
      const generation = ++generationRef.current;
      setGenerationState('generating');
      try {
        const next = await generateAssets(settings, source);
        if (generation !== generationRef.current) {
          revokeAssets(next); // superseded — discard
          return;
        }
        setAssets(prev => { revokeAssets(prev); return next; });
        setGenerationState('done');
        setError(null);
      } catch (err) {
        if (generation !== generationRef.current) return;
        setGenerationState('error');
        setError(err instanceof Error ? err.message : 'Icon generation failed.');
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [source, settings]);

  // ── Downloads ─────────────────────────────────────────────────────

  const downloadAsset = useCallback((asset: GeneratedAsset) => {
    const a = document.createElement('a');
    a.href = asset.url;
    a.download = asset.filename;
    a.click();
    trackEvent('tool_action', { tool: 'favicon-generator', action: 'download_asset', asset: asset.filename });
  }, []);

  const downloadZip = useCallback(async () => {
    if (assets.length === 0) return;
    const zipBlob = await createZip(assets.map(a => ({ name: a.filename, data: a.blob })));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(zipBlob);
    a.download = 'favicon-package.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    trackEvent('tool_action', { tool: 'favicon-generator', action: 'download_zip', count: assets.length });
    showBookmarkPrompt();
  }, [assets]);

  // ── Copy snippet ──────────────────────────────────────────────────

  const copySnippet = useCallback(async () => {
    const success = await copyText(snippet);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      trackEvent('tool_action', { tool: 'favicon-generator', action: 'copy_snippet' });
    }
  }, [snippet]);

  return {
    source, settings, assets, generationState, error, warning, snippet, copied, hasSource,
    setSource, clearSource, setSetting, downloadAsset, downloadZip, copySnippet,
  };
}
