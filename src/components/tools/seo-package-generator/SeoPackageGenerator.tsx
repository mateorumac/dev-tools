import { tools } from '@/data/tools';
import { useSeoPackage } from './useSeoPackage';
import { seoHealthLabel } from './logic';
import { InputForm } from './InputForm';
import { PreviewCard } from './PreviewCard';
import { CodeCard } from './CodeCard';
import { StickyBar } from './StickyBar';
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ['image-converter', 'favicon-generator', 'cookie-consent-builder'];

// Fields that live inside the collapsible "Advanced" section
const ADVANCED_FIELD_IDS = new Set([
  'sp-locale', 'sp-favicon-url', 'sp-apple-touch-icon', 'sp-web-manifest', 'sp-theme-color',
]);

// Fields that live inside the collapsible "Structured data" section
function isSchemaFieldId(id: string): boolean {
  return (
    id.startsWith('sp-article') ||
    id.startsWith('sp-product') ||
    id.startsWith('sp-org') ||
    id.startsWith('sp-app') ||
    id === 'sp-faq-items' ||
    id === 'sp-breadcrumb-items' ||
    id === 'sp-schema-type'
  );
}

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'image-converter': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.75"/>
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
      <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  'favicon-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  'cookie-consent-builder': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};

export function SeoPackageGenerator() {
  const {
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
  } = useSeoPackage();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  // Clicking a failing/warning SEO Health check opens the section that
  // owns the field (if collapsed) and scrolls/focuses it once rendered.
  const focusField = (fieldId: string) => {
    if (ADVANCED_FIELD_IDS.has(fieldId)) setAdvancedOpen(true);
    if (isSchemaFieldId(fieldId)) setSchemaOpen(true);
    requestAnimationFrame(() => {
      const el = document.getElementById(fieldId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
    });
  };

  const formExpanded = advancedOpen || schemaOpen;

  const pct = Math.round((score.score / score.total) * 100);
  const scoreClass = pct === 100 ? 'good' : pct >= 50 ? 'warn' : 'low';
  const hasSeoIssues = score.checks.some(check => check.status !== 'pass');

  // SVG circular progress
  const ringRadius = 53;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - pct / 100);
  const ringTrackColor = '#E5E7EB';
  const ringFillColor = scoreClass === 'good' ? '#10B981' : scoreClass === 'warn' ? '#F59E0B' : '#EF4444';

  const seoHealthCard = (
    <div className="sp-card sp-health">
      <div className="sp-card__head">
        <div className="sp-health__title">
          <span>SEO Health</span>
        </div>
      </div>

      <div className="sp-health__body">
        <div
          className="sp-health__ring"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${pct}% healthy — ${seoHealthLabel(pct)}`}
        >
          <svg viewBox="0 0 132 132" fill="none">
            <circle cx="66" cy="66" r={ringRadius} stroke={ringTrackColor} strokeWidth="10" />
            <circle
              cx="66"
              cy="66"
              r={ringRadius}
              stroke={ringFillColor}
              strokeWidth="10"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              transform="rotate(-90 66 66)"
              style={{ transition: 'stroke-dashoffset 0.4s ease' }}
            />
          </svg>
          <div className="sp-health__ring-label" aria-hidden="true">
            <span className="sp-health__pct">{pct}%</span>
            <span className={`sp-health__status sp-health__status--${scoreClass}`}>
              {seoHealthLabel(pct)}
            </span>
          </div>
        </div>

        <ul className="sp-checklist" aria-label="SEO health checks">
          {score.checks.map(check => {
            const icon = (
              <span className="sp-checklist__icon" aria-hidden="true">
                <svg width="8" height="8" viewBox="0 0 15 15" fill="none">
                  <path d="M2.5 7.5l3.5 3.5 6.5-6.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            );
            const actionableFieldId = check.status !== 'pass' ? check.fieldId : undefined;
            return (
              <li key={check.id} className={`sp-checklist__item sp-checklist__item--${check.status}`}>
                {actionableFieldId ? (
                  <button
                    type="button"
                    className="sp-checklist__btn"
                    onClick={() => focusField(actionableFieldId)}
                    title={check.hint || `Fix: ${check.label}`}
                  >
                    {icon}
                    <span className="sp-checklist__label">{check.label}</span>
                  </button>
                ) : (
                  <>
                    {icon}
                    <span className="sp-checklist__label">{check.label}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {hasSeoIssues && (
        <p className="sp-health__footer">Review the missing items to improve your SEO tags.</p>
      )}
    </div>
  );

  return (
    <div className="sp-root">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <div className="tool-hero">
        <div className="tool-hero__inner">
          <div className="tool-hero__icon-wrap" style={{ color: 'var(--green-700)' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.75"/>
              <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              <path d="M11 8v6M8 11h6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="tool-hero__content">
            <div className="tool-hero__top-row">
              <span className="tool-hero__category">SEO</span>
            </div>
            <h1 className="tool-hero__title">SEO Package Generator</h1>
            <p className="tool-hero__desc">
              Free meta tag generator. Fill in your page details and get all your <code>&lt;head&gt;</code> tags at once: meta, Open Graph, Twitter Cards and JSON-LD. Copy, paste, done.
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

      {/* ── Two-column workspace ───────────────────────────────────────── */}
      <div className="sp-layout">

        {/* Left: form */}
        <div className="sp-left">
          <InputForm
            fields={fields}
            advancedOpen={advancedOpen}
            schemaOpen={schemaOpen}
            onField={setField}
            onAdvancedToggle={() => setAdvancedOpen(o => !o)}
            onSchemaToggle={() => setSchemaOpen(o => !o)}
            onReset={resetFields}
            onAddFaqItem={addFaqItem}
            onUpdateFaqItem={updateFaqItem}
            onRemoveFaqItem={removeFaqItem}
            onAddBreadcrumbItem={addBreadcrumbItem}
            onUpdateBreadcrumbItem={updateBreadcrumbItem}
            onRemoveBreadcrumbItem={removeBreadcrumbItem}
          />
        </div>

        {/* Right: sticky output column */}
        <div className="sp-right">
          {/* SEO Health card — joins the sticky stack while Advanced or
              Structured data is expanded (the left form is taller then, so
              there's more scroll room to make it worth keeping in view too). */}
          {!formExpanded && seoHealthCard}

          <div className="sp-output-stack">
            {formExpanded && seoHealthCard}

            <PreviewCard
              fields={fields}
              activeTab={previewTab}
              onTab={setPreviewTab}
              hasContent={hasContent}
            />

            <CodeCard
              output={output}
              activeTab={codeTab}
              copiedSection={copiedSection}
              onTab={setCodeTab}
              onCopy={copy}
              onDownload={downloadHtml}
              compact={formExpanded && previewTab !== 'google' && codeTab === 'all'}
            />
          </div>
        </div>
      </div>

      {/* ── Mobile sticky bar ─────────────────────────────────────────── */}
      <StickyBar
        score={score}
        copiedSection={copiedSection}
        allOutput={output.all}
        onCopy={copy}
      />

      {/* ── Feature cards ─────────────────────────────────────────────── */}
      <div className="tool-features" aria-label="Tool features">
        {[
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: '100% private',
            desc: 'All generation happens in your browser. Nothing leaves your device.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Live preview',
            desc: 'Google SERP, social card and Twitter preview update as you type.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75"/>
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'SEO score',
            desc: 'Checks title length, social image, and Twitter handle, live.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              </svg>
            ),
            title: 'Shareable link',
            desc: 'Your settings are saved in the URL so you can bookmark or share them.',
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
            Fill in your page details and get all the <code>&lt;head&gt;</code>{' '}
            tags back: meta title and description, canonical URL, Open Graph for
            social sharing, Twitter Cards and a JSON-LD WebPage schema. Everything
            runs in the browser. Your settings are saved in the URL, so you can
            bookmark the page and come back to the same config later.
          </p>
          <div className="tool-about__perfect-for">
            <p className="tool-about__perfect-label">Perfect for</p>
            <div className="tool-about__tags">
              {['Landing pages', 'SaaS products', 'Blogs', 'E-commerce', 'Portfolios'].map(tag => (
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
