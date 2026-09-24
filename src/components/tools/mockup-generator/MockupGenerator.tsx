import { useCallback, useRef } from 'react';
import { tools } from '@/data/tools';
import { useMockupGenerator, type ExportKind } from './useMockupGenerator';
import { PreviewPanel } from './PreviewPanel';
import { SettingsPanel } from './SettingsPanel';
import { ExportPanel } from './ExportPanel';
import { ACCEPT_ATTR } from './logic';
import { toolHref } from '@/lib/url';

const RELATED_SLUGS = ['image-converter', 'og-image-generator', 'favicon-generator'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'image-converter': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.75"/>
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
      <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  'og-image-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.75"/>
      <circle cx="8" cy="11" r="1.5" fill="currentColor" stroke="none"/>
      <path d="m2 16 5-4 4 3 3-2 6 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  'favicon-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  ),
};

export function MockupGenerator() {
  const mk = useMockupGenerator();
  const inputRef = useRef<HTMLInputElement>(null);
  const openPicker = useCallback(() => inputRef.current?.click(), []);
  const download = useCallback((kind: ExportKind) => void mk.download(kind), [mk.download]);

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  return (
    <div className="mk-root">

      {/* ── Tool Hero ──────────────────────────────────────────────── */}
      <div className="tool-hero">
        <div className="tool-hero__inner">
          <div className="tool-hero__icon-wrap" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <rect x="2.5" y="4" width="19" height="16" rx="2" stroke="currentColor" strokeWidth="1.75"/>
              <path d="M2.5 8.5h19" stroke="currentColor" strokeWidth="1.75"/>
              <circle cx="5.5" cy="6.25" r="0.9" fill="currentColor"/>
              <circle cx="8" cy="6.25" r="0.9" fill="currentColor"/>
              <circle cx="10.5" cy="6.25" r="0.9" fill="currentColor"/>
            </svg>
          </div>
          <div className="tool-hero__content">
            <div className="tool-hero__top-row">
              <span className="tool-hero__category">Images</span>
            </div>
            <h1 className="tool-hero__title">Mockup Generator</h1>
            <p className="tool-hero__desc">
              Free screenshot mockup generator. Put any screenshot in a macOS-style window frame, in white
              or black, and download it as a PNG, WebP, or editable SVG.
            </p>
            <p className="tool-hero__privacy">
              <span className="tool-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Everything happens in your browser. Nothing gets uploaded.
            </p>
          </div>
        </div>
      </div>

      {/* Single shared picker for the dropzone and the panel button */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="visually-hidden"
        tabIndex={-1}
        aria-label="Choose screenshot file"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) void mk.selectFile(file);
          e.target.value = '';
        }}
      />

      {/* ── Main two-column layout ────────────────────────────────── */}
      <div className="mk-layout">
        <div className="mk-left">
          <SettingsPanel
            image={mk.image}
            loadError={mk.loadError}
            outputSize={mk.outputSize}
            fullWidth={mk.fullWidth}
            frame={mk.settings.frame}
            onFrameChange={f => mk.setSetting('frame', f)}
            width={mk.settings.width}
            onWidthChange={w => mk.setSetting('width', w)}
            onBrowse={openPicker}
            onClear={mk.clearImage}
          />
          <ExportPanel
            hasImage={mk.image !== null}
            exporting={mk.exporting}
            exportError={mk.exportError}
            onDownload={download}
          />
        </div>
        <div className="mk-right">
          <PreviewPanel
            svg={mk.previewSvg}
            outputSize={mk.outputSize}
            stage={mk.settings.stage}
            onStageChange={s => mk.setSetting('stage', s)}
            onBrowse={openPicker}
            onDropFile={file => void mk.selectFile(file)}
          />
        </div>
      </div>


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
            desc: 'All rendering happens in your browser. Nothing leaves your device.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75"/>
                <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>
              </svg>
            ),
            title: 'White or Black',
            desc: 'Switch between light and dark macOS frames with one click.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                <path d="M3 9h18M9 21V9" stroke="currentColor" strokeWidth="1.75"/>
              </svg>
            ),
            title: 'Full Resolution',
            desc: 'PNG export keeps your screenshot at its original pixel size.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="m8 8-5 4 5 4M16 8l5 4-5 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Editable SVG',
            desc: 'Editable vector frame with your original image embedded.',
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
            Mockup Generator puts your screenshot in a clean macOS-style window
            with a title bar, traffic-light buttons, rounded corners, and a soft drop shadow.
            The frame scales with your image. Export a transparent PNG or WebP at full
            resolution or a smaller preset width, or an SVG that keeps the frame as editable
            vectors with your original image embedded unchanged.
          </p>
          <div className="tool-about__perfect-for">
            <p className="tool-about__perfect-label">Perfect for</p>
            <div className="tool-about__tags">
              {['Portfolios', 'Landing pages', 'Case studies', 'Social posts'].map(tag => (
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
