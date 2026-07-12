import { tools } from '@/data/tools';
import { useColorContrast } from './useColorContrast';
import { InputForm } from './InputForm';
import { ResultCard } from './ResultCard';
import { WcagReferenceCard } from './WcagReferenceCard';
import { PreviewCard } from './PreviewCard';
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ['component-prompt-generator', 'legal-pages-generator', 'seo-package-generator'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'component-prompt-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  ),
  'legal-pages-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 2h9l5 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
      <path d="M15 2v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  ),
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
};

export function ColorContrastChecker() {
  const { fields, setField, swap, copiedSection, result, copy, copyResult } = useColorContrast();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  return (
    <div className="ccc-root">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <div className="ccc-hero">
        <span className="ccc-hero__live" aria-label="Status: Live">Live</span>
        <div className="ccc-hero__inner">
          <div className="ccc-hero__icon-wrap">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75"/>
              <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>
            </svg>
          </div>
          <div className="ccc-hero__content">
            <div className="ccc-hero__top-row">
              <span className="ccc-hero__category">Audit</span>
            </div>
            <h1 className="ccc-hero__title">Color Contrast Checker</h1>
            <p className="ccc-hero__desc">
              Enter a foreground and background color to see the WCAG contrast ratio,
              with pass/fail for normal text, large text, and UI components.
            </p>
            <p className="ccc-hero__privacy">
              <span className="ccc-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Everything runs in your browser. Nothing is uploaded.
            </p>
          </div>
        </div>
      </div>

      {/* ── Two-column workspace ───────────────────────────────────────── */}
      <div className="ccc-layout">
        <div className="ccc-left">
          <InputForm
            fields={fields}
            copiedSection={copiedSection}
            onField={setField}
            onSwap={swap}
            onCopy={copy}
          />
          <WcagReferenceCard />
        </div>
        <div className="ccc-right">
          <ResultCard result={result} copiedSection={copiedSection} onCopy={copyResult} />
          <PreviewCard fields={fields} />
        </div>
      </div>

      {/* ── Feature cards ─────────────────────────────────────────────── */}
      <div className="ccc-features" aria-label="Tool features">
        {[
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: '100% private',
            desc: 'All calculation happens in your browser. Nothing leaves your device.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75"/>
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'WCAG 2 checks',
            desc: 'AA and AAA for normal text, large text, and UI components.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Live preview',
            desc: 'See your colors on sample text and a UI element as you type.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              </svg>
            ),
            title: 'Shareable link',
            desc: 'Your colors are saved in the URL so you can bookmark or share them.',
          },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="ccc-feature">
            <div className="ccc-feature__icon" aria-hidden="true">{icon}</div>
            <div className="ccc-feature__body">
              <p className="ccc-feature__title">{title}</p>
              <p className="ccc-feature__desc">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── About + Related ───────────────────────────────────────────── */}
      <div className="ccc-about-related">
        <div className="ccc-about">
          <h2 className="ccc-section-title">About this tool</h2>
          <p className="ccc-about__body">
            Pick two colors and check them against the WCAG 2 contrast ratio thresholds:
            4.5:1 for normal text, 3:1 for large text and UI components, and the stricter
            AAA levels. Everything is computed locally in your browser.
          </p>
          <div className="ccc-about__perfect-for">
            <p className="ccc-about__perfect-label">Perfect for</p>
            <div className="ccc-about__tags">
              {['Design systems', 'Landing pages', 'Dashboards', 'Accessibility audits'].map(tag => (
                <span key={tag} className="ccc-about__tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="ccc-related">
          <h2 className="ccc-section-title">Related tools</h2>
          <div className="ccc-related-list">
            {relatedTools.map(tool => (
              <a key={tool.slug} href={toolHref(tool.slug)} className="ccc-related-item">
                <span
                  className="ccc-related-icon related-icon"
                  style={{
                    "--tool-color-lt": tool.accent.color,
                    "--tool-color-subtle-lt": tool.accent.subtle,
                    "--tool-color-dt": tool.accent.darkTheme.color,
                  } as React.CSSProperties}
                  aria-hidden="true"
                >
                  {RELATED_ICONS[tool.slug] ?? null}
                </span>
                <div className="ccc-related-content">
                  <span className="ccc-related-name">{tool.title}</span>
                  <span className="ccc-related-desc">{tool.shortDescription}</span>
                </div>
                <svg className="ccc-related-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
