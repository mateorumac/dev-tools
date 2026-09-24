import { useRef, useEffect, useCallback } from 'react';
import { tools } from '@/data/tools';
import { useImageConverter } from './useImageConverter';
import { useDragOverlay } from './useDragOverlay';
import { UploadPanel } from './UploadPanel';
import { SettingsPanel } from './SettingsPanel';
import { PreviewPanel } from './PreviewPanel';
import { DragOverlay } from './DragOverlay';
import { StickyBar } from './StickyBar';
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ['og-image-generator', 'favicon-generator', 'color-contrast-checker'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'og-image-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.75"/>
      <circle cx="8" cy="11" r="1.5" fill="currentColor" stroke="none"/>
      <path d="m2 16 5-4 4 3 3-2 6 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  'favicon-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  'color-contrast-checker': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75"/>
      <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>
    </svg>
  ),
};

export function ImageConverter() {
  const {
    files,
    settings,
    conversions,
    fileStatuses,
    conversionState,
    overallProgress,
    activePreviewIndex,
    isPasting,
    addFiles,
    removeFile,
    clearFiles,
    setFormat,
    setQuality,
    setResize,
    setResizePreset,
    setWidth,
    setHeight,
    setLockAspectRatio,
    setSetting,
    convert,
    downloadAll,
    setActivePreviewIndex,
  } = useImageConverter();

  const isDragging = useDragOverlay(addFiles);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  const hasFiles = files.length > 0;
  const hasConversions = conversions.size > 0;
  const isConverting = conversionState === 'converting';

  // ── Keyboard shortcuts ────────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      // Don't intercept inside text inputs
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if (mod && (e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
        fileInputRef.current?.click();
      }

      if (mod && e.key === 'Enter') {
        e.preventDefault();
        if (hasFiles && !isConverting) void convert();
      }

      if (e.key === 'Delete' && hasFiles && !isConverting) {
        // Remove the currently previewed file
        const file = files[activePreviewIndex];
        if (file) removeFile(file.id);
      }
    },
    [hasFiles, isConverting, files, activePreviewIndex, convert, removeFile],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="ic-root">

      {/* ── Full-page drag overlay ─────────────────────────────────── */}
      <DragOverlay visible={isDragging} />

      {/* ── Tool Hero ──────────────────────────────────────────────── */}
      <div className="tool-hero">
        <div className="tool-hero__inner">
          <div className="tool-hero__icon-wrap" style={{ color: 'var(--teal-700)' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.75"/>
              <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
              <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="tool-hero__content">
            <div className="tool-hero__top-row">
              <span className="tool-hero__category">Images</span>
            </div>
            <h1 className="tool-hero__title">Image Converter &amp; Optimizer</h1>
            <p className="tool-hero__desc">
              Free image converter and compressor. Convert PNG, JPEG, WebP, AVIF, and ICO, resize, and reduce file size — all in your browser.
            </p>
            <p className="tool-hero__privacy">
              <span className="tool-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Your files never leave this tab. Everything stays on your device.
            </p>
          </div>
        </div>
      </div>

      {/* ── Main two-column layout ─────────────────────────────────── */}
      <div className="ic-layout">
        <div className="ic-left">
          <UploadPanel
            files={files}
            conversions={conversions}
            fileStatuses={fileStatuses}
            isPasting={isPasting}
            isConverting={isConverting}
            activeIndex={activePreviewIndex}
            onAdd={addFiles}
            onRemove={removeFile}
            onClear={clearFiles}
            onSelect={setActivePreviewIndex}
            fileInputRef={fileInputRef}
          />
        </div>

        <div className="ic-right">
          <SettingsPanel
            settings={settings}
            files={files}
            conversionState={conversionState}
            overallProgress={overallProgress}
            hasFiles={hasFiles}
            hasConversions={hasConversions}
            setFormat={setFormat}
            setQuality={setQuality}
            setResize={setResize}
            setResizePreset={setResizePreset}
            setWidth={setWidth}
            setHeight={setHeight}
            setLockAspectRatio={setLockAspectRatio}
            setSetting={setSetting}
            onConvert={convert}
            onDownload={downloadAll}
          />
        </div>
      </div>

      {/* ── Preview ───────────────────────────────────────────────── */}
      <PreviewPanel
        files={files}
        conversions={conversions}
        fileStatuses={fileStatuses}
        settings={settings}
        conversionState={conversionState}
        activeIndex={activePreviewIndex}
        onNavigate={setActivePreviewIndex}
      />

      {/* ── Sticky action bar (mobile) ─────────────────────────────── */}
      <StickyBar
        hasFiles={hasFiles}
        hasConversions={hasConversions}
        isConverting={isConverting}
        progress={overallProgress}
        onConvert={convert}
        onDownload={downloadAll}
        onClear={clearFiles}
      />

      {/* ── Feature cards ─────────────────────────────────────────── */}
      <div className="tool-features" aria-label="Tool features">
        {[
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: '100% Private',
            desc: 'All processing happens locally in your browser.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Fast & Efficient',
            desc: 'Optimized for speed with modern browser APIs.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75"/>
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Quality First',
            desc: 'Best balance of size and visual quality.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="12" y1="12" x2="12" y2="16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <line x1="10" y1="14" x2="14" y2="14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              </svg>
            ),
            title: 'Batch Processing',
            desc: 'Convert multiple images at once with ease.',
          },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="tool-feature">
            <div className="tool-feature__icon" aria-hidden="true">{icon}</div>
            <div className="tool-feature__body">
              <p className="tool-feature__title">{title}</p>
              <p className="tool-feature__desc">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── About + Related ───────────────────────────────────────── */}
      <div className="tool-extras">
        <div className="tool-about">
          <h2 className="tool-section-title">About this tool</h2>
          <p className="tool-about__body">
            Image Converter &amp; Optimizer is a fast, private, and free tool that runs entirely
            in your browser using Web Workers and the Canvas API. It supports all modern image
            formats and gives you full control over quality, size, and optimization.
          </p>
          <div className="tool-about__perfect-for">
            <p className="tool-about__perfect-label">Perfect for</p>
            <div className="tool-about__tags">
              {['Web images', 'Product photos', 'Blog posts', 'App icons', 'Social media'].map(tag => (
                <span key={tag} className="tool-about__tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="tool-related">
          <h2 className="tool-section-title">Related tools</h2>
          <div className="tool-related__list">
            {relatedTools.map(tool => (
              <a key={tool.slug} href={toolHref(tool.slug)} className="tool-related__item">
                <span
                  className="tool-related__icon related-icon"
                  style={{
                    "--tool-color-lt": tool.accent.color,
                    "--tool-color-subtle-lt": tool.accent.subtle,
                    "--tool-color-dt": tool.accent.darkTheme.color,
                    "--tool-color-subtle-dt": tool.accent.darkTheme.subtle,
                  } as React.CSSProperties}
                  aria-hidden="true"
                >
                  {RELATED_ICONS[tool.slug] ?? null}
                </span>
                <div className="tool-related__content">
                  <span className="tool-related__name">{tool.title}</span>
                  <span className="tool-related__desc">{tool.shortDescription}</span>
                </div>
                <svg className="tool-related__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
