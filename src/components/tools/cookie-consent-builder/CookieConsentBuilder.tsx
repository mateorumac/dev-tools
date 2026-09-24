import { tools } from '@/data/tools';
import { useCookieConsent } from './useCookieConsent';
import { PreviewPanel } from './PreviewPanel';
import { ContentSection } from './ContentSection';
import { CategoriesSection } from './CategoriesSection';
import { ThemeSection } from './ThemeSection';
import { LayoutSection } from './LayoutSection';
import { FabSection } from './FabSection';
import { BehaviorSection } from './BehaviorSection';
import { ComplianceCard } from './ComplianceCard';
import { StickyBar } from './StickyBar';
import { CodeCard } from './CodeCard';
import type { SectionId } from './logic';
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ['legal-pages-generator', 'seo-package-generator', 'website-launch-checklist'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'legal-pages-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
      <path d="M14 2v6h6M9 13h6M9 17h6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
  'website-launch-checklist': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 4.5H7a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="9" y="3" width="6" height="3" rx="1" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m9 13.5 2 2 4-4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};

export function CookieConsentBuilder() {
  const cc = useCookieConsent();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  const focusCheck = (sectionId: SectionId | undefined, fieldId: string | undefined) => {
    if (sectionId) cc.openSection(sectionId);
    if (!fieldId) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(fieldId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="ccb-root">

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="tool-hero">
        <div className="tool-hero__inner">
          <div className="tool-hero__icon-wrap">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M21.5 12.5a9.5 9.5 0 1 1-10-9.95 3.5 3.5 0 0 0 4 3.95 3.5 3.5 0 0 0 3.5 3.5c.9 0 1.75-.34 2.4-.9.07.46.1.93.1 1.4Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
              <circle cx="9" cy="9" r="1" fill="currentColor"/>
              <circle cx="8" cy="14.5" r="1" fill="currentColor"/>
              <circle cx="13" cy="13" r="1" fill="currentColor"/>
              <circle cx="14.5" cy="17" r="1" fill="currentColor"/>
            </svg>
          </div>
          <div className="tool-hero__content">
            <div className="tool-hero__top-row">
              <span className="tool-hero__category">Legal</span>
            </div>
            <h1 className="tool-hero__title">Cookie Consent Builder</h1>
            <p className="tool-hero__desc">
              Free GDPR cookie consent banner generator. Customize a cookie banner, preferences modal,
              and floating button, then export a ready-to-ship consent script.
            </p>
            <p className="tool-hero__privacy">
              <span className="tool-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Everything is generated in your browser. Nothing leaves your device.
            </p>
          </div>
        </div>
      </div>

      {/* ── Two-column workspace ─────────────────────────────────────── */}
      <div className="ccb-layout">
        <div className="ccb-left">
          <div className="ccb-form-head">
            <button type="button" className="ccb-reset-btn" onClick={cc.resetAll}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 2.64-6.36M3 3v6h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Reset to defaults
            </button>
          </div>

          <ContentSection
            settings={cc.settings}
            onField={cc.setField}
            open={cc.openSections.includes('content')}
            onToggle={cc.toggleSection}
          />
          <CategoriesSection
            settings={cc.settings}
            onField={cc.setField}
            onCategory={cc.setCategory}
            open={cc.openSections.includes('categories')}
            onToggle={cc.toggleSection}
          />
          <ThemeSection
            settings={cc.settings}
            onField={cc.setField}
            onPreset={cc.applyPreset}
            open={cc.openSections.includes('theme')}
            onToggle={cc.toggleSection}
          />
          <LayoutSection
            settings={cc.settings}
            onField={cc.setField}
            onLayout={cc.setLayout}
            open={cc.openSections.includes('layout')}
            onToggle={cc.toggleSection}
          />
          <FabSection
            settings={cc.settings}
            onField={cc.setField}
            open={cc.openSections.includes('fab')}
            onToggle={cc.toggleSection}
          />
          <BehaviorSection
            settings={cc.settings}
            onField={cc.setField}
            open={cc.openSections.includes('behavior')}
            onToggle={cc.toggleSection}
          />
        </div>

        <div className="ccb-right">
          {/* flex: 1 — its bottom edge is the sticky stack's containing block,
              so release happens right at the code card's top, not its bottom. */}
          <div className="ccb-sticky-region">
            <div className="ccb-sticky-stack">
              <ComplianceCard report={cc.compliance} onFocusCheck={focusCheck} />
              <PreviewPanel
                srcdoc={cc.previewSrcdoc}
                state={cc.previewState}
                viewport={cc.viewport}
                fabEnabled={cc.settings.fabEnabled}
                previewKey={cc.previewKey}
                onState={cc.setPreviewState}
                onViewport={cc.setViewport}
                onRestart={cc.restartPreview}
              />
            </div>
          </div>
          <CodeCard
            output={cc.output}
            activeTab={cc.codeTab}
            copiedSection={cc.copiedSection}
            onTab={cc.setCodeTab}
            onCopy={cc.copy}
            onDownloadZip={cc.downloadZip}
          />
        </div>
      </div>

      {/* ── Feature cards ────────────────────────────────────────────── */}
      <div className="tool-features" aria-label="Tool features">
        {[
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Complete consent layer',
            desc: 'Storage, expiry, script blocking, and a JS API, not just markup.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'True WYSIWYG preview',
            desc: 'The preview runs the exact file you download, not a mockup.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75"/>
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Compliance checks',
            desc: 'Seven GDPR-style checks flag problems and jump you to the fix.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21.5 12.5a9.5 9.5 0 1 1-10-9.95 3.5 3.5 0 0 0 4 3.95 3.5 3.5 0 0 0 3.5 3.5c.9 0 1.75-.34 2.4-.9.07.46.1.93.1 1.4Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
                <circle cx="9" cy="9" r="1" fill="currentColor"/>
                <circle cx="13" cy="13" r="1" fill="currentColor"/>
              </svg>
            ),
            title: '100% private',
            desc: 'Generated entirely in your browser. Nothing leaves this tab.',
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

      {/* ── About + Related ──────────────────────────────────────────── */}
      <div className="tool-extras">
        <div className="tool-about">
          <h2 className="tool-section-title">About this tool</h2>
          <p className="tool-about__body">
            Cookie Consent Builder packages a banner, preferences modal, and floating
            settings button into one dependency-free script. Storage is versioned and
            expiring, blocked scripts stay blocked until opt-in, and Google Consent
            Mode v2 fires automatically. This is guidance, not legal advice, so
            review your own setup.
          </p>
          <div className="tool-about__perfect-for">
            <p className="tool-about__perfect-label">Perfect for</p>
            <div className="tool-about__tags">
              {['Landing pages', 'SaaS products', 'Blogs', 'E-commerce', 'Client sites'].map(tag => (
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

      <StickyBar
        report={cc.compliance}
        copiedSection={cc.copiedSection}
        js={cc.output.js}
        onCopy={cc.copy}
      />
    </div>
  );
}
