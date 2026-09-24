import { tools } from '@/data/tools';
import { useFaviconGenerator } from './useFaviconGenerator';
import { UploadPanel } from './UploadPanel';
import { PreviewGrid } from './PreviewGrid';
import { SettingsPanel } from './SettingsPanel';
import { SourceModeTabs } from './SourceModeTabs';
import { LettersPanel } from './LettersPanel';
import { EmojiPanel } from './EmojiPanel';
import { OutputPanel } from './OutputPanel';
import { SnippetCard } from './SnippetCard';
import { StickyBar } from './StickyBar';
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ['image-converter', 'og-image-generator', 'seo-package-generator'];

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
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
};

export function FaviconGenerator() {
  const gen = useFaviconGenerator();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  return (
    <div className="fg-root">

      {/* ── Tool Hero ──────────────────────────────────────────────── */}
      <div className="tool-hero">
        <div className="tool-hero__inner">
          <div className="tool-hero__icon-wrap" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="tool-hero__content">
            <div className="tool-hero__top-row">
              <span className="tool-hero__category">Icons</span>
            </div>
            <h1 className="tool-hero__title">Favicon &amp; App Icon Generator</h1>
            <p className="tool-hero__desc">
              Free favicon generator. Upload one image and get every favicon size, a favicon.ico, a web
              manifest, and ready-to-paste HTML, all in one ZIP.
            </p>
            <p className="tool-hero__privacy">
              <span className="tool-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Your image never leaves this tab. Everything stays on your device.
            </p>
          </div>
        </div>
      </div>

      {/* ── Main two-column layout — panels land in Tasks 5–8 ──────── */}
      <div className="fg-layout">
        <div className="fg-left">
          <SourceModeTabs mode={gen.settings.sourceMode} onChange={m => gen.setSetting('sourceMode', m)} />

          {gen.settings.sourceMode === 'upload' && (
            <UploadPanel
              source={gen.source}
              error={gen.error}
              warning={gen.warning}
              onSelect={file => void gen.setSource(file)}
              onClear={gen.clearSource}
            />
          )}
          {gen.settings.sourceMode === 'letters' && (
            <LettersPanel settings={gen.settings} onChange={gen.setSetting} />
          )}
          {gen.settings.sourceMode === 'emoji' && (
            <EmojiPanel settings={gen.settings} onChange={gen.setSetting} />
          )}

          <SettingsPanel settings={gen.settings} mode={gen.settings.sourceMode} onChange={gen.setSetting} />
        </div>
        <div className="fg-right">
          <PreviewGrid assets={gen.assets} generationState={gen.generationState} hasSource={gen.hasSource} mode={gen.settings.sourceMode} />
        </div>
      </div>

      <div className="fg-output-row">
        <OutputPanel
          assets={gen.assets}
          generationState={gen.generationState}
          onDownload={gen.downloadAsset}
          onDownloadZip={() => void gen.downloadZip()}
        />
        <SnippetCard
          snippet={gen.snippet}
          hasSource={gen.hasSource}
          copied={gen.copied}
          onCopy={() => void gen.copySnippet()}
        />
      </div>

      <StickyBar
        visible={gen.hasSource}
        generationState={gen.generationState}
        onDownloadZip={() => void gen.downloadZip()}
        onClear={gen.clearSource}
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
            desc: 'Icons are rendered locally in your browser.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75"/>
                <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75"/>
                <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75"/>
                <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75"/>
              </svg>
            ),
            title: 'Every Size',
            desc: 'Six PNG sizes plus a multi-size favicon.ico.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
                <path d="M19 8v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Web Manifest',
            desc: 'site.webmanifest generated with your app details.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="m8 8-5 4 5 4M16 8l5 4-5 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Copy-Ready HTML',
            desc: 'Paste the link tags straight into your head.',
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
            Favicon &amp; App Icon Generator renders every standard icon size from a single
            image, letters, or emoji using the Canvas API, entirely in your browser. It packs
            16, 32, and 48 px renders into a real multi-size favicon.ico and writes a
            site.webmanifest with your app name and colors.
          </p>
          <div className="tool-about__perfect-for">
            <p className="tool-about__perfect-label">Perfect for</p>
            <div className="tool-about__tags">
              {['Website launches', 'Web apps', 'PWAs', 'Browser extensions'].map(tag => (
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
