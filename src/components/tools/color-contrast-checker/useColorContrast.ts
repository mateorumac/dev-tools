import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { DEFAULT_FIELDS, DEFAULT_FIELDS_DARK, evaluate, buildSummary, type ContrastFields } from './logic';
import { trackEvent } from '@/lib/analytics';
import { useHydrationSafeState } from '@/lib/useHydrationSafeState';

function encodeState(fields: ContrastFields): string {
  try { return btoa(encodeURIComponent(JSON.stringify(fields))); } catch { return ''; }
}

function decodeState(hash: string): ContrastFields | null {
  try {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const parsed: unknown = JSON.parse(decodeURIComponent(atob(raw)));
    if (typeof parsed === 'object' && parsed !== null && 'foreground' in parsed) {
      return { ...DEFAULT_FIELDS, ...(parsed as Partial<ContrastFields>) };
    }
    return null;
  } catch { return null; }
}

// The server has no way to know the visitor's URL hash or theme at render time,
// so it always pre-renders DEFAULT_FIELDS. Reading either here in a lazy useState
// initializer would make the client's first render disagree with the
// server-rendered HTML — React's hydration then keeps the (wrong) server-rendered
// style on plain DOM nodes like the preview stage, even though controlled
// `<input>` values get force-synced and look correct. useHydrationSafeState
// defers this to a post-mount effect, same as the dark-theme swap below, so
// hydration always matches and nothing gets stuck.
function loadHashState(): ContrastFields | null {
  if (typeof window === 'undefined' || !window.location.hash) return null;
  return decodeState(window.location.hash);
}

export function useColorContrast() {
  const [fields, setFields] = useHydrationSafeState<ContrastFields>(DEFAULT_FIELDS, loadHashState);

  const hasAppliedThemeDefault = useRef(false);
  useEffect(() => {
    if (hasAppliedThemeDefault.current) return;
    hasAppliedThemeDefault.current = true;
    const hadSavedState = typeof window !== 'undefined' && !!window.location.hash;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (!hadSavedState && isDark) {
      setFields(DEFAULT_FIELDS_DARK);
    }
  }, []);

  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const syncHash = (next: ContrastFields) => {
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${encodeState(next)}`);
    }
  };

  const setField = useCallback(<K extends keyof ContrastFields>(key: K, value: ContrastFields[K]) => {
    setFields(prev => { const next = { ...prev, [key]: value }; syncHash(next); return next; });
  }, []);

  const swap = useCallback(() => {
    setFields(prev => {
      const next = { ...prev, foreground: prev.background, background: prev.foreground };
      syncHash(next);
      return next;
    });
  }, []);

  const result = useMemo(() => evaluate(fields), [fields]);

  const copy = useCallback(async (section: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1800);
    } catch {
      // clipboard denied — silently ignore
    }
  }, []);

  const copyResult = useCallback(() => {
    copy('result', buildSummary(fields, result));
    trackEvent('tool_action', { tool: 'color-contrast-checker', action: 'copy_result' });
  }, [copy, fields, result]);

  return { fields, setField, swap, copiedSection, result, copy, copyResult };
}
