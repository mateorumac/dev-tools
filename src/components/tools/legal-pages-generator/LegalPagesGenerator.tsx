import { tools } from '@/data/tools';
import { useLegalPages } from './useLegalPages';
import { InputForm } from './InputForm';
import { CompletenessCard } from './CompletenessCard';
import { DocumentCard } from './DocumentCard';
import { StickyBar } from './StickyBar';
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ['cookie-consent-builder', 'seo-package-generator', 'color-contrast-checker'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'cookie-consent-builder': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.75" />
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  'color-contrast-checker': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none" />
    </svg>
  ),
};

export function LegalPagesGenerator() {
  const {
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
    completeness,
    activeDocData,
    copy,
    downloadMd,
    downloadHtml,
    mdToHtml,
    mdToPlainText,
    DOCUMENT_GENERATORS,
  } = useLegalPages();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  // Clicking a failing/warning completeness check opens the InputForm
  // section that owns the field (if collapsed) and scrolls/focuses it.
  const focusField = (fieldId: string, sectionNum?: number) => {
    if (sectionNum !== undefined) openSection(sectionNum);
    requestAnimationFrame(() => {
      const el = document.getElementById(fieldId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="lp-root">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <div className="tool-hero">
        <div className="tool-hero__inner">
          <div className="tool-hero__icon-wrap" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              <polyline points="10 9 9 9 8 9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </div>
          <div className="tool-hero__content">
            <div className="tool-hero__top-row">
              <span className="tool-hero__category">Legal</span>
            </div>
            <h1 className="tool-hero__title">Legal Pages Generator</h1>
            <p className="tool-hero__desc">
              Free privacy policy generator, terms &amp; conditions generator, cookie policy and disclaimer generator for your website or app. Customize, preview and export instantly.
            </p>
            <p className="tool-hero__privacy">
              <span className="tool-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              Starter templates, not legal advice. Review with a qualified attorney.
            </p>
          </div>
        </div>
      </div>

      {/* ── Two-column workspace ───────────────────────────────────────── */}
      <div className="lp-layout">

        {/* Left: form */}
        <div className="lp-left">
          <InputForm
            fields={fields}
            openSections={openSections}
            onToggleSection={toggleSection}
            onField={setField}
            onPreset={applyPreset}
            onReset={resetFields}
          />
        </div>

        {/* Right: output column */}
        <div className="lp-right">
          <CompletenessCard score={completeness} onCheckClick={focusField} />
          <div className="lp-output-stack">
            <DocumentCard
              generators={DOCUMENT_GENERATORS}
              activeDoc={activeDoc}
              activeDocData={activeDocData}
              viewMode={viewMode}
              copiedSection={copiedSection}
              onDocTab={setActiveDoc}
              onViewMode={setViewMode}
              onCopy={copy}
              onDownloadMd={downloadMd}
              onDownloadHtml={downloadHtml}
              mdToHtml={mdToHtml}
              mdToPlainText={mdToPlainText}
            />
          </div>
        </div>
      </div>

      {/* ── Mobile sticky bar ─────────────────────────────────────────── */}
      <StickyBar
        score={completeness}
        activeDocData={activeDocData}
        copiedSection={copiedSection}
        onCopy={copy}
        onDownloadMd={downloadMd}
      />

      {/* ── Feature cards ─────────────────────────────────────────────── */}
      <div className="tool-features" aria-label="Tool features">
        {[
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            title: 'Professional Templates',
            desc: 'Industry-standard structure and language.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            title: 'Live Preview',
            desc: 'Instant updates as you change inputs.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75" />
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            title: 'Share & Reuse',
            desc: 'Save your config in the URL and share it.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            ),
            title: 'Export Anywhere',
            desc: 'Download as .md or .html and use anywhere.',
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

      {/* ── About + Related ───────────────────────────────────────────── */}
      <div className="tool-extras">
        <div className="tool-about">
          <h2 className="tool-section-title">About this tool</h2>
          <p className="tool-about__body">
            Legal Pages Generator helps you create essential legal documents for your website or app in minutes. Choose your options, review the live preview, and export clean, ready-to-use Markdown or HTML files.
          </p>
          <div className="tool-about__perfect-for">
            <p className="tool-about__perfect-label">Perfect for</p>
            <div className="tool-about__tags">
              {['SaaS products', 'Blogs', 'Agencies', 'Ecommerce', 'Developer tools', 'Portfolios'].map(tag => (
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
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
