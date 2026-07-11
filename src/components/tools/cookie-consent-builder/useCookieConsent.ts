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
import { copyText } from '@/lib/clipboard';
import { downloadBlob } from '@/lib/download';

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
  const [settings, setSettings] = useState<CcSettings>(loadSettings);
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

  const output = useMemo(() => buildOutput(settings), [settings]);
  const compliance = useMemo(() => computeCompliance(settings), [settings]);
  const previewSrcdoc = useMemo(
    () => buildPreviewSrcdoc(buildOutput(debouncedSettings).js, previewState),
    [debouncedSettings, previewState],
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
  }, [output]);

  return {
    settings, output, compliance, previewSrcdoc, previewState, viewport, previewKey,
    codeTab, copiedSection, openSections,
    setField, setCategory, setLayout, applyPreset, resetAll,
    setPreviewState, setViewport, restartPreview, setCodeTab,
    toggleSection, openSection, copy, downloadZip,
  };
}
