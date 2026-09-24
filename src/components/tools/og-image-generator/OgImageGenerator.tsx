import { tools } from '@/data/tools';
import { useOgImage } from './useOgImage';
import { PreviewPanel } from './PreviewPanel';
import { TemplatePicker } from './TemplatePicker';
import { TextPanel } from './TextPanel';
import { BackgroundPanel } from './BackgroundPanel';
import { ExportPanel } from './ExportPanel';
import { MetaSnippetCard } from './MetaSnippetCard';
import { StickyBar } from './StickyBar';
import { getSize, FORMAT_EXT } from './logic';
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ['seo-package-generator', 'favicon-generator', 'image-converter'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
  'favicon-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  ),
  'image-converter': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.75"/>
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
      <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};

export function OgImageGenerator() {
  const og = useOgImage();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  return (
    <div className="og-root">

      {/* ── Tool Hero ──────────────────────────────────────────────── */}
      <div className="tool-hero">
        <div className="tool-hero__inner">
          <div className="tool-hero__icon-wrap" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.75"/>
              <circle cx="8" cy="11" r="1.5" fill="currentColor" stroke="none"/>
              <path d="m2 16 5-4 4 3 3-2 6 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="tool-hero__content">
            <div className="tool-hero__top-row">
              <span className="tool-hero__category">SEO</span>
            </div>
            <h1 className="tool-hero__title">Open Graph Image Generator</h1>
            <p className="tool-hero__desc">
              Free Open Graph and Twitter card image generator. Build a social share image from your title, brand, and logo, then
              download it and copy the meta tags.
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

      {/* ── Main two-column layout — panels land in Tasks 4–7 ──────── */}
      <div className="og-layout">
        <div className="og-left">
          <TemplatePicker value={og.settings.template} onChange={id => og.setSetting('template', id)} />
          <BackgroundPanel
            settings={og.settings}
            onChange={og.setSetting}
            background={og.background}
            backgroundError={og.backgroundError}
            onSelectBackground={file => void og.setBackground(file)}
            onClearBackground={og.clearBackground}
            logo={og.logo}
            logoError={og.logoError}
            onSelectLogo={file => void og.setLogo(file)}
            onClearLogo={og.clearLogo}
          />
          <TextPanel settings={og.settings} warning={og.warning} onChange={og.setSetting} />
        </div>
        <div className="og-right">
          {/* flex:1 — its bottom edge is the sticky stack's containing block,
              so release happens right at the meta card's top, not its bottom. */}
          <div className="og-sticky-region">
            <div className="og-sticky-stack">
              <PreviewPanel
                canvasRef={og.canvasRef}
                sizeId={og.settings.sizeId}
                renderState={og.renderState}
                onSizeChange={id => og.setSetting('sizeId', id)}
              />
              <ExportPanel
                settings={og.settings}
                exporting={og.exporting}
                exportError={og.exportError}
                onFormatChange={f => og.setSetting('format', f)}
                onDownload={() => void og.download()}
                onDownloadAll={() => void og.downloadAllSizes()}
              />
            </div>
          </div>
          <MetaSnippetCard
            snippet={og.snippet}
            copied={og.copied}
            pageUrl={og.pageUrl}
            imageUrl={og.imageUrl}
            onPageUrl={og.setPageUrl}
            onImageUrl={og.setImageUrl}
            onCopy={() => void og.copySnippet()}
          />
        </div>
      </div>

      <StickyBar
        label={`Download ${getSize(og.settings.sizeId).label} .${FORMAT_EXT[og.settings.format]}`}
        exporting={og.exporting}
        onDownload={() => void og.download()}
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
            desc: 'Rendered locally with the Canvas API.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                <path d="M3 10h18" stroke="currentColor" strokeWidth="1.75"/>
              </svg>
            ),
            title: '10 Templates',
            desc: 'Classic, centered, split, card, overlay, and more.',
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
            desc: '1200×630 plus Twitter and square formats.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="m8 8-5 4 5 4M16 8l5 4-5 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Copy-Ready Tags',
            desc: 'OG and Twitter meta tags built for you.',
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
            Open Graph Image Generator builds your share image from a title, subtitle,
            brand name, and logo, rendered with the Canvas API entirely in your browser.
            Text wraps and scales to fit automatically, so the layout holds up across
            every size. Export PNG, JPEG, or WebP, grab all four sizes at once as a ZIP,
            and copy the matching meta tags straight into your page head.
          </p>
          <div className="tool-about__perfect-for">
            <p className="tool-about__perfect-label">Perfect for</p>
            <div className="tool-about__tags">
              {['Blog posts', 'Landing pages', 'Product launches', 'Social sharing'].map(tag => (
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
