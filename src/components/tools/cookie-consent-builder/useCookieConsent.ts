// useCookieConsent.ts — React state & wiring for the Cookie Consent Builder island.
import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  DEFAULT_SETTINGS,
  coercePosition,
  computeCompliance,
  type BannerLayout,
  type CategoryConfig,
  type CcSettings,
  type ComplianceReport,
  type OptionalCategoryId,
  type SectionId,
  type ThemePreset,
} from './logic';
import { buildOutput, buildPreviewSrcdoc, type CcOutput, type PreviewState } from './templates';
import { storageGet, storageSet, storageRemove } from '@/lib/storage';
import { useHydrationSafeState } from '@/lib/useHydrationSafeState';
import { copyText } from '@/lib/clipboard';
import { downloadBlob } from '@/lib/download';
import { showBookmarkPrompt } from '@/lib/bookmarkPrompt';
import { trackEvent } from '@/lib/analytics';

export type PreviewViewport = 'desktop' | 'mobile';
export type CodeTab = 'setup' | 'js' | 'css' | 'react';

const SETTINGS_KEY = 'ccb-settings';

function loadSettings(): CcSettings {
  const saved = storageGet<Partial<CcSettings>>(SETTINGS_KEY);
  if (!saved) return DEFAULT_SETTINGS;
  // Deep-merge categories so newly added defaults survive old saved payloads.
  const categories = { ...DEFAULT_SETTINGS.categories };
  if (saved.categories) {
    for (const id of Object.keys(categories) as OptionalCategoryId[]) {
      categories[id] = { ...categories[id], ...(saved.categories[id] ?? {}) };
    }
  }
  return { ...DEFAULT_SETTINGS, ...saved, categories };
}

export interface UseCookieConsentReturn {
  settings: CcSettings;
  output: CcOutput;
  compliance: ComplianceReport;
  previewSrcdoc: string;
  previewState: PreviewState;
  viewport: PreviewViewport;
  previewKey: number;
  codeTab: CodeTab;
  copiedSection: string | null;
  openSections: SectionId[];
  setField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  setCategory: (id: OptionalCategoryId, patch: Partial<CategoryConfig>) => void;
  setLayout: (layout: BannerLayout) => void;
  applyPreset: (preset: ThemePreset) => void;
  resetAll: () => void;
  setPreviewState: (state: PreviewState) => void;
  setViewport: (viewport: PreviewViewport) => void;
  restartPreview: () => void;
  setCodeTab: (tab: CodeTab) => void;
  toggleSection: (id: SectionId) => void;
  openSection: (id: SectionId) => void;
  copy: (section: string, text: string) => Promise<void>;
  downloadZip: () => Promise<void>;
}

export function useCookieConsent(): UseCookieConsentReturn {
  const [settings, setSettings] = useHydrationSafeState<CcSettings>(DEFAULT_SETTINGS, loadSettings);
  const [debouncedSettings, setDebouncedSettings] = useState<CcSettings>(settings);
  const [previewState, setPreviewState] = useState<PreviewState>('banner');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [previewKey, setPreviewKey] = useState(0);
  const [codeTab, setCodeTab] = useState<CodeTab>('setup');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<SectionId[]>(['content']);

  // Persist builder settings (debounced, same pattern as favicon-generator)
  useEffect(() => {
    const timer = setTimeout(() => storageSet(SETTINGS_KEY, settings), 400);
    return () => clearTimeout(timer);
  }, [settings]);

  // Debounce the preview document so typing doesn't thrash the iframe
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSettings(settings), 250);
    return () => clearTimeout(timer);
  }, [settings]);

  // The preview iframe is a separate HTML document (see templates/index.ts)
  // that doesn't inherit the parent page's CSS, so its own "Your website"
  // mockup needs the site's current theme passed in explicitly.
  //
  // Starts `false` unconditionally (not read from document.documentElement)
  // because the server always pre-renders as light — it has no way to know
  // the visitor's theme at render time. Reading the real value in the
  // useState initializer would make the client's first render disagree
  // with the server-rendered HTML; React's hydration then leaves the
  // (wrong) server-rendered iframe srcdoc in place, only correcting once
  // some other state change forces a re-render — which is exactly the
  // "shows light until I toggle the theme twice" bug this avoids.
  // The effect below corrects it once, right after mount, and also
  // listens for the navbar toggle's `themechange` event so the mockup
  // re-colors live if the user flips the toggle while this tool is open.
  const [siteIsDark, setSiteIsDark] = useState(false);

  useEffect(() => {
    setSiteIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
    const handleThemeChange = (e: Event) => {
      const theme = (e as CustomEvent<{ theme: string }>).detail?.theme;
      setSiteIsDark(theme === 'dark');
    };
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  const output = useMemo(() => buildOutput(settings), [settings]);
  const compliance = useMemo(() => computeCompliance(settings), [settings]);
  const previewSrcdoc = useMemo(
    () => buildPreviewSrcdoc(buildOutput(debouncedSettings).js, previewState, siteIsDark),
    [debouncedSettings, previewState, siteIsDark],
  );

  const setField = useCallback(<K extends keyof CcSettings>(key: K, value: CcSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const setCategory = useCallback((id: OptionalCategoryId, patch: Partial<CategoryConfig>) => {
    setSettings(prev => ({
      ...prev,
      categories: { ...prev.categories, [id]: { ...prev.categories[id], ...patch } },
    }));
  }, []);

  const setLayout = useCallback((layout: BannerLayout) => {
    setSettings(prev => ({ ...prev, layout, position: coercePosition(layout, prev.position) }));
  }, []);

  const applyPreset = useCallback((preset: ThemePreset) => {
    setSettings(prev => ({ ...prev, ...preset.colors }));
  }, []);

  const resetAll = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    storageRemove(SETTINGS_KEY);
    setPreviewKey(k => k + 1);
  }, []);

  const restartPreview = useCallback(() => {
    setPreviewKey(k => k + 1);
  }, []);

  const toggleSection = useCallback((id: SectionId) => {
    setOpenSections(prev => (prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]));
  }, []);

  const openSection = useCallback((id: SectionId) => {
    setOpenSections(prev => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const copy = useCallback(async (section: string, text: string) => {
    const success = await copyText(text);
    if (success) {
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1600);
      trackEvent('tool_action', { tool: 'cookie-consent-builder', action: 'copy', section });
    }
  }, []);

  const downloadZip = useCallback(async () => {
    const { createZip } = await import('@/lib/zip');
    const blob = await createZip([
      { name: 'cookie-consent.js', data: output.js },
      { name: 'cookie-consent.css', data: output.css },
      { name: 'README.md', data: output.readme },
      { name: 'example.html', data: output.exampleHtml },
    ]);
    downloadBlob(blob, 'cookie-consent.zip');
    trackEvent('tool_action', { tool: 'cookie-consent-builder', action: 'download_zip' });
    showBookmarkPrompt();
  }, [output]);

  return {
    settings, output, compliance, previewSrcdoc, previewState, viewport, previewKey,
    codeTab, copiedSection, openSections,
    setField, setCategory, setLayout, applyPreset, resetAll,
    setPreviewState, setViewport, restartPreview, setCodeTab,
    toggleSection, openSection, copy, downloadZip,
  };
}
