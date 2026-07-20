import { useState, useCallback, useEffect, useMemo } from 'react';
import type { FaqItem, BreadcrumbItem, SeoFields } from './logic';
import {
  generateMeta,
  generateOpenGraph,
  generateTwitter,
  generateJsonLd,
  generateAll,
  computeScore,
} from './logic';
import { showBookmarkPrompt } from '@/lib/bookmarkPrompt';
import { trackEvent } from '@/lib/analytics';
import { useHydrationSafeState } from '@/lib/useHydrationSafeState';

export type PreviewTab = 'google' | 'social' | 'twitter';
export type CodeTab = 'all' | 'meta' | 'og' | 'twitter' | 'jsonld';

const DEFAULT_FIELDS: SeoFields = {
  title: '',
  description: '',
  url: '',
  siteName: '',
  ogImage: '',
  ogImageAlt: '',
  ogImageWidth: '',
  ogImageHeight: '',
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterHandle: '',
  noindex: false,
  nofollow: false,
  locale: '',
  faviconUrl: '',
  appleTouchIcon: '',
  webManifest: '',
  themeColor: '',
  colorScheme: '',
  schemaType: 'WebPage',
  articleAuthor: '',
  articlePublishedTime: '',
  articleModifiedTime: '',
  articleSection: '',
  productPrice: '',
  productCurrency: '',
  productAvailability: '',
  productBrand: '',
  orgLogo: '',
  orgPhone: '',
  orgStreetAddress: '',
  orgAddressLocality: '',
  orgAddressRegion: '',
  orgPostalCode: '',
  orgAddressCountry: '',
  appCategory: '',
  appOperatingSystem: '',
  faqItems: [],
  breadcrumbItems: [],
};

function encodeState(fields: SeoFields): string {
  try {
    return btoa(JSON.stringify(fields));
  } catch {
    return '';
  }
}

function decodeState(hash: string): SeoFields | null {
  try {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const parsed: unknown = JSON.parse(atob(raw));
    if (typeof parsed === 'object' && parsed !== null && 'title' in parsed) {
      return { ...DEFAULT_FIELDS, ...(parsed as Partial<SeoFields>) };
    }
    return null;
  } catch {
    return null;
  }
}

function loadHashState(): SeoFields | null {
  if (typeof window === 'undefined' || !window.location.hash) return null;
  return decodeState(window.location.hash);
}

export function useSeoPackage() {
  const [fields, setFields] = useHydrationSafeState<SeoFields>(DEFAULT_FIELDS, loadHashState);

  const [previewTab, setPreviewTab] = useState<PreviewTab>('google');
  const [codeTab, setCodeTab] = useState<CodeTab>('all');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [schemaOpen, setSchemaOpen] = useState(false);

  // Sync form state into URL hash so links are shareable
  useEffect(() => {
    const encoded = encodeState(fields);
    window.history.replaceState(null, '', `#${encoded}`);
  }, [fields]);

  const setField = useCallback(<K extends keyof SeoFields>(key: K, value: SeoFields[K]) => {
    setFields(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetFields = useCallback(() => {
    setFields(DEFAULT_FIELDS);
    window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const addFaqItem = useCallback(() => {
    setFields(prev => ({ ...prev, faqItems: [...prev.faqItems, { q: '', a: '' }] }));
  }, []);

  const updateFaqItem = useCallback((index: number, item: FaqItem) => {
    setFields(prev => ({ ...prev, faqItems: prev.faqItems.map((it, i) => (i === index ? item : it)) }));
  }, []);

  const removeFaqItem = useCallback((index: number) => {
    setFields(prev => ({ ...prev, faqItems: prev.faqItems.filter((_, i) => i !== index) }));
  }, []);

  const addBreadcrumbItem = useCallback(() => {
    setFields(prev => ({ ...prev, breadcrumbItems: [...prev.breadcrumbItems, { name: '', url: '' }] }));
  }, []);

  const updateBreadcrumbItem = useCallback((index: number, item: BreadcrumbItem) => {
    setFields(prev => ({ ...prev, breadcrumbItems: prev.breadcrumbItems.map((it, i) => (i === index ? item : it)) }));
  }, []);

  const removeBreadcrumbItem = useCallback((index: number) => {
    setFields(prev => ({ ...prev, breadcrumbItems: prev.breadcrumbItems.filter((_, i) => i !== index) }));
  }, []);

  const output = useMemo(() => ({
    meta: generateMeta(fields),
    og: generateOpenGraph(fields),
    twitter: generateTwitter(fields),
    jsonld: generateJsonLd(fields),
    all: generateAll(fields),
  }), [fields]);

  const score = useMemo(() => computeScore(fields), [fields]);

  const hasContent = Boolean(fields.title || fields.description || fields.url);

  const copy = useCallback(async (section: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1500);
      trackEvent('tool_action', { tool: 'seo-package-generator', action: 'copy', section });
    } catch {
      // clipboard access denied — silently ignore
    }
  }, []);

  const downloadHtml = useCallback(() => {
    const blob = new Blob([output.all], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'seo-tags.html';
    a.click();
    URL.revokeObjectURL(url);
    trackEvent('tool_action', { tool: 'seo-package-generator', action: 'download' });
    showBookmarkPrompt();
  }, [output.all]);

  return {
    fields,
    setField,
    resetFields,
    previewTab,
    setPreviewTab,
    codeTab,
    setCodeTab,
    copiedSection,
    advancedOpen,
    setAdvancedOpen,
    schemaOpen,
    setSchemaOpen,
    addFaqItem,
    updateFaqItem,
    removeFaqItem,
    addBreadcrumbItem,
    updateBreadcrumbItem,
    removeBreadcrumbItem,
    output,
    score,
    hasContent,
    copy,
    downloadHtml,
  };
}
