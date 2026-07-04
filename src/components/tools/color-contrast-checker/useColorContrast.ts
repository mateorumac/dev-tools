import { useState, useCallback, useMemo } from 'react';
import { DEFAULT_FIELDS, evaluate, buildSummary, type ContrastFields } from './logic';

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

export function useColorContrast() {
  const [fields, setFields] = useState<ContrastFields>(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const decoded = decodeState(window.location.hash);
      if (decoded) return decoded;
    }
    return DEFAULT_FIELDS;
  });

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

  const resetFields = useCallback(() => {
    setFields(DEFAULT_FIELDS);
    if (typeof window !== 'undefined') window.history.replaceState(null, '', window.location.pathname);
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
  }, [copy, fields, result]);

  return { fields, setField, swap, resetFields, copiedSection, result, copy, copyResult };
}
