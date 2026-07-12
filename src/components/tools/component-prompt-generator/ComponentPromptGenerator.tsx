import { tools } from '@/data/tools';
import { useComponentPrompt } from './useComponentPrompt';
import { InputForm } from './InputForm';
import { QualityCard } from './QualityCard';
import { OutputCard } from './OutputCard';
import { StickyBar } from './StickyBar';
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ['seo-package-generator', 'legal-pages-generator', 'color-contrast-checker'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
  'legal-pages-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 2h9l5 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
      <path d="M15 2v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  ),
  'color-contrast-checker': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75"/>
      <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>
    </svg>
  ),
};

export function ComponentPromptGenerator() {
  const {
    fields,
    setField,
    resetFields,
    toggleState,
    toggleA11y,
    openSections,
    toggleSection,
    openSection,
    copiedSection,
    output,
    quality,
    hasContent,
    copy,
    download,
  } = useComponentPrompt();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  const focusField = (fieldId: string, sectionNum?: number) => {
    if (sectionNum) openSection(sectionNum);
    requestAnimationFrame(() => {
      const el = document.getElementById(fieldId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (el as HTMLElement | null)?.focus({ preventScroll: true });
    });
  };

  const formExpanded = Boolean(openSections[3] || openSections[4]);

  return (
    <div className="cpg-root">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <div className="cpg-hero">
        <span className="cpg-hero__live" aria-label="Status: Live">Live</span>
        <div className="cpg-hero__inner">
          <div className="cpg-hero__icon-wrap">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="cpg-hero__content">
            <div className="cpg-hero__top-row">
              <span className="cpg-hero__category">AI</span>
            </div>
            <h1 className="cpg-hero__title">AI Component Prompt Generator</h1>
            <p className="cpg-hero__desc">
              Fill in the framework, styling, and accessibility needs, then get
              a prompt ready to paste into your AI coding tool.
            </p>
            <p className="cpg-hero__privacy">
              <span className="cpg-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Nothing here calls an AI model. It all happens in your browser, and nothing you type ever leaves it.
            </p>
          </div>
        </div>
      </div>

      {/* ── Two-column workspace ───────────────────────────────────────── */}
      <div className="cpg-layout">

        <div className="cpg-left">
          <InputForm
            fields={fields}
            openSections={openSections}
            onToggleSection={toggleSection}
            onField={setField}
            onToggleState={toggleState}
            onToggleA11y={toggleA11y}
            onReset={resetFields}
          />
        </div>

        <div className="cpg-right">
          {!formExpanded && <QualityCard score={quality} onCheckClick={focusField} />}

          <div className="cpg-output-stack">
            {formExpanded && <QualityCard score={quality} onCheckClick={focusField} />}

            <OutputCard
              output={output}
              copiedSection={copiedSection}
              hasContent={hasContent}
              onCopy={copy}
              onDownload={download}
            />
          </div>
        </div>
      </div>

      {/* ── Mobile sticky bar ─────────────────────────────────────────── */}
      <StickyBar
        percentage={quality.percentage}
        copiedSection={copiedSection}
        output={output}
        hasContent={hasContent}
        onCopy={copy}
      />

      {/* ── Feature cards ─────────────────────────────────────────────── */}
      <div className="cpg-features" aria-label="Tool features">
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
            desc: 'Your prompt updates as you fill in each section.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75"/>
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Prompt quality',
            desc: 'Flags missing details as you fill in the form.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              </svg>
            ),
            title: 'Shareable link',
            desc: 'Your answers live in the URL, so you can bookmark or share your setup.',
          },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="cpg-feature">
            <div className="cpg-feature__icon" aria-hidden="true">{icon}</div>
            <div className="cpg-feature__body">
              <p className="cpg-feature__title">{title}</p>
              <p className="cpg-feature__desc">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── About + Related ───────────────────────────────────────────── */}
      <div className="cpg-about-related">
        <div className="cpg-about">
          <h2 className="cpg-section-title">About this tool</h2>
          <p className="cpg-about__body">
            Fill in what you know about the component you want built: its type,
            framework, styling approach, states, and accessibility needs. You'll
            get one clear prompt to paste into your AI coding assistant. The tool
            never calls an AI model itself. It only turns your answers into
            organized instructions.
          </p>
          <div className="cpg-about__perfect-for">
            <p className="cpg-about__perfect-label">Perfect for</p>
            <div className="cpg-about__tags">
              {['Claude', 'ChatGPT', 'Cursor', 'Windsurf', 'GitHub Copilot'].map(tag => (
                <span key={tag} className="cpg-about__tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="cpg-related">
          <h2 className="cpg-section-title">Related tools</h2>
          <div className="cpg-related-list">
            {relatedTools.map(tool => (
              <a key={tool.slug} href={toolHref(tool.slug)} className="cpg-related-item">
                <span
                  className="cpg-related-icon related-icon"
                  style={{
                    "--tool-color-lt": tool.accent.color,
                    "--tool-color-subtle-lt": tool.accent.subtle,
                    "--tool-color-dt": tool.accent.darkTheme.color,
                  } as React.CSSProperties}
                  aria-hidden="true"
                >
                  {RELATED_ICONS[tool.slug] ?? null}
                </span>
                <div className="cpg-related-content">
                  <span className="cpg-related-name">{tool.title}</span>
                  <span className="cpg-related-desc">{tool.shortDescription}</span>
                </div>
                <svg className="cpg-related-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
