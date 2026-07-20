import { useState, useCallback, useMemo } from 'react';
import {
  DEFAULT_FIELDS,
  generatePrompt,
  computeQuality,
  hasContent as hasContentFn,
  type PromptFields,
} from './logic';
import { showBookmarkPrompt } from '@/lib/bookmarkPrompt';
import { trackEvent } from '@/lib/analytics';
import { useHydrationSafeState } from '@/lib/useHydrationSafeState';

function encodeState(fields: PromptFields): string {
  try {
    return btoa(encodeURIComponent(JSON.stringify(fields)));
  } catch {
    return '';
  }
}

function decodeState(hash: string): PromptFields | null {
  try {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const parsed: unknown = JSON.parse(decodeURIComponent(atob(raw)));
    if (typeof parsed === 'object' && parsed !== null && 'componentName' in parsed) {
      return { ...DEFAULT_FIELDS, ...(parsed as Partial<PromptFields>) };
    }
    return null;
  } catch {
    return null;
  }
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

function loadHashState(): PromptFields | null {
  if (typeof window === 'undefined' || !window.location.hash) return null;
  return decodeState(window.location.hash);
}

export function useComponentPrompt() {
  const [fields, setFields] = useHydrationSafeState<PromptFields>(DEFAULT_FIELDS, loadHashState);

  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({
    1: true, 2: true, 3: false, 4: false,
  });

  const syncHash = (next: PromptFields) => {
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${encodeState(next)}`);
    }
  };

  const setField = useCallback(<K extends keyof PromptFields>(key: K, value: PromptFields[K]) => {
    setFields(prev => {
      const next = { ...prev, [key]: value };
      syncHash(next);
      return next;
    });
  }, []);

  const toggleState = useCallback((state: string) => {
    setFields(prev => {
      const states = prev.states.includes(state)
        ? prev.states.filter(s => s !== state)
        : [...prev.states, state];
      const next = { ...prev, states };
      syncHash(next);
      return next;
    });
  }, []);

  const toggleA11y = useCallback((item: string) => {
    setFields(prev => {
      const a11y = prev.a11y.includes(item)
        ? prev.a11y.filter(a => a !== item)
        : [...prev.a11y, item];
      const next = { ...prev, a11y };
      syncHash(next);
      return next;
    });
  }, []);

  const resetFields = useCallback(() => {
    setFields(DEFAULT_FIELDS);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const toggleSection = useCallback((num: number) => {
    setOpenSections(prev => ({ ...prev, [num]: !prev[num] }));
  }, []);

  const openSection = useCallback((num: number) => {
    setOpenSections(prev => (prev[num] ? prev : { ...prev, [num]: true }));
  }, []);

  const output = useMemo(() => generatePrompt(fields), [fields]);
  const quality = useMemo(() => computeQuality(fields), [fields]);
  const hasContent = hasContentFn(fields);

  const copy = useCallback(async (section: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1800);
      trackEvent('tool_action', { tool: 'component-prompt-generator', action: 'copy', section });
    } catch {
      // clipboard denied — silently ignore
    }
  }, []);

  const download = useCallback(() => {
    triggerDownload(new Blob([output], { type: 'text/markdown' }), 'component-prompt.md');
    trackEvent('tool_action', { tool: 'component-prompt-generator', action: 'download' });
  }, [output]);

  return {
    fields,
    setField,
    resetFields,
    toggleState,
    toggleA11y,
    openSections,
    toggleSection,
    openSection,
    copiedSection,
    output,
    quality,
    hasContent,
    copy,
    download,
  };
}
