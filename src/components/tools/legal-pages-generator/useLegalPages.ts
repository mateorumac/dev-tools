import { useState, useCallback, useMemo } from 'react';
import type { LegalFields } from './logic';
import {
  DEFAULT_FIELDS,
  PRESETS,
  computeCompleteness,
  downloadFilename,
} from './logic';
import { generateAll, DOCUMENT_GENERATORS } from './templates/index';
import { mdToHtml, mdToPlainText, htmlDocShell } from './templates/shared';
import { showBookmarkPrompt } from '@/lib/bookmarkPrompt';
import { trackEvent } from '@/lib/analytics';
import { useHydrationSafeState } from '@/lib/useHydrationSafeState';

export type ViewMode = 'preview' | 'markdown';

function encodeState(fields: LegalFields): string {
  try {
    return btoa(encodeURIComponent(JSON.stringify(fields)));
  } catch {
    return '';
  }
}

function decodeState(hash: string): LegalFields | null {
  try {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const parsed: unknown = JSON.parse(decodeURIComponent(atob(raw)));
    if (typeof parsed === 'object' && parsed !== null && 'businessName' in parsed) {
      return { ...DEFAULT_FIELDS, ...(parsed as Partial<LegalFields>) };
    }
    return null;
  } catch {
    return null;
  }
}

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showBookmarkPrompt();
}

// Resolves the hash-shared state (if any) or today's date for effectiveDate.
// Deferred to a post-mount effect (via useHydrationSafeState) rather than read
// during the initial render: `window.location.hash` isn't visible to SSR at all,
// and even `todayIso()` alone would mismatch on this statically-generated site,
// since the server-rendered HTML reflects the *build* date, not the visitor's
// actual local date.
function loadFields(): LegalFields | null {
  if (typeof window !== 'undefined' && window.location.hash) {
    const decoded = decodeState(window.location.hash);
    if (decoded) return decoded;
  }
  return { ...DEFAULT_FIELDS, effectiveDate: todayIso() };
}

export function useLegalPages() {
  const [fields, setFields] = useHydrationSafeState<LegalFields>(DEFAULT_FIELDS, loadFields);

  const [activeDoc, setActiveDoc] = useState<string>(DOCUMENT_GENERATORS[0].key);
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // Which InputForm CollapsibleSections are open, keyed by section number.
  // Sections 1–2 start open to match the form's original defaultOpen values.
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({
    1: true, 2: true, 3: false, 4: false, 5: false,
  });

  const toggleSection = useCallback((num: number) => {
    setOpenSections(prev => ({ ...prev, [num]: !prev[num] }));
  }, []);

  const openSection = useCallback((num: number) => {
    setOpenSections(prev => (prev[num] ? prev : { ...prev, [num]: true }));
  }, []);

  const setField = useCallback(<K extends keyof LegalFields>(key: K, value: LegalFields[K]) => {
    setFields(prev => {
      const next = { ...prev, [key]: value };
      if (typeof window !== 'undefined') {
        const encoded = encodeState(next);
        window.history.replaceState(null, '', `#${encoded}`);
      }
      return next;
    });
  }, []);

  const applyPreset = useCallback((preset: string) => {
    const presetFields = PRESETS[preset];
    if (!presetFields) return;
    setFields(prev => {
      const next: LegalFields = {
        ...prev,
        projectType: preset as LegalFields['projectType'],
        ...presetFields,
      };
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#${encodeState(next)}`);
      }
      return next;
    });
  }, []);

  const resetFields = useCallback(() => {
    const next = { ...DEFAULT_FIELDS, effectiveDate: todayIso() };
    setFields(next);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  // Generate all documents — memoised on fields
  const docs = useMemo(() => generateAll(fields), [fields]);
  const completeness = useMemo(() => computeCompleteness(fields), [fields]);

  const activeGenerator = DOCUMENT_GENERATORS.find(g => g.key === activeDoc) ?? DOCUMENT_GENERATORS[0];
  const activeDocData = docs[activeDoc];

  const copy = useCallback(async (section: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1800);
      trackEvent('tool_action', { tool: 'legal-pages-generator', action: 'copy', section });
    } catch {
      // clipboard denied — silently ignore
    }
  }, []);

  const downloadMd = useCallback(() => {
    if (!activeDocData) return;
    const fname = downloadFilename(fields.businessName, activeGenerator.downloadSlug, 'md');
    triggerDownload(new Blob([activeDocData.markdown], { type: 'text/markdown' }), fname);
    trackEvent('tool_action', { tool: 'legal-pages-generator', action: 'download', doc: activeGenerator.key, format: 'md' });
  }, [activeDocData, fields.businessName, activeGenerator]);

  const downloadHtml = useCallback(() => {
    if (!activeDocData) return;
    const fname = downloadFilename(fields.businessName, activeGenerator.downloadSlug, 'html');
    const bodyHtml = mdToHtml(activeDocData.markdown);
    const full = htmlDocShell(activeDocData.title, bodyHtml, fields.businessName);
    triggerDownload(new Blob([full], { type: 'text/html' }), fname);
    trackEvent('tool_action', { tool: 'legal-pages-generator', action: 'download', doc: activeGenerator.key, format: 'html' });
  }, [activeDocData, fields.businessName, activeGenerator]);

  const hasContent = Boolean(fields.businessName || fields.websiteUrl || fields.contactEmail);

  return {
    fields,
    setField,
    applyPreset,
    resetFields,
    activeDoc,
    setActiveDoc,
    viewMode,
    setViewMode,
    copiedSection,
    openSections,
    toggleSection,
    openSection,
    docs,
    completeness,
    activeDocData,
    activeGenerator,
    hasContent,
    copy,
    downloadMd,
    downloadHtml,
    mdToHtml,
    mdToPlainText,
    DOCUMENT_GENERATORS,
  };
}
