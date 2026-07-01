import type { GeneratedDoc, DocumentGenerator } from './templates/index';
import type { ViewMode } from './useLegalPages';

interface Props {
  generators: DocumentGenerator[];
  activeDoc: string;
  activeDocData: GeneratedDoc;
  viewMode: ViewMode;
  copiedSection: string | null;
  onDocTab: (key: string) => void;
  onViewMode: (mode: ViewMode) => void;
  onCopy: (section: string, text: string) => void;
  onDownloadMd: () => void;
  onDownloadHtml: () => void;
  mdToHtml: (md: string) => string;
  mdToPlainText: (md: string) => string;
}

function QuickCopyBtn({
  section,
  label,
  text,
  copiedSection,
  onCopy,
}: {
  section: string;
  label: string;
  text: string;
  copiedSection: string | null;
  onCopy: (section: string, text: string) => void;
}) {
  const copied = copiedSection === section;
  return (
    <button
      type="button"
      className={`lp-qcopy-btn${copied ? ' lp-qcopy-btn--copied' : ''}`}
      onClick={() => onCopy(section, text)}
      aria-label={copied ? 'Copied!' : label}
    >
      {copied ? (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      )}
      {label}
    </button>
  );
}

function DownloadBtn({ label, ext, onClick }: { label: string; ext: string; onClick: () => void }) {
  return (
    <button type="button" className="lp-dl-btn" onClick={onClick} aria-label={label}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      Download .{ext}
    </button>
  );
}

function SectionsIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function WordsIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="8" y1="13" x2="16" y2="13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="8" y1="17" x2="13" y2="17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <polyline points="12 7 12 12 16 14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DocumentCard({
  generators,
  activeDoc,
  activeDocData,
  viewMode,
  copiedSection,
  onDocTab,
  onViewMode,
  onCopy,
  onDownloadMd,
  onDownloadHtml,
  mdToHtml,
  mdToPlainText,
}: Props) {
  const { markdown, stats, title } = activeDocData;
  const htmlContent = mdToHtml(markdown);
  const plainText = mdToPlainText(markdown);

  return (
    <>
      <div className="lp-card lp-doc-card">

        {/* ── Underline tab bar ─────────────────────────────────────────── */}
        <div className="lp-doc-tabs" role="tablist" aria-label="Document type">
          {generators.map(gen => (
            <button
              key={gen.key}
              type="button"
              role="tab"
              id={`lp-doc-tab-${gen.key}`}
              aria-selected={activeDoc === gen.key}
              aria-controls={`lp-doc-panel-${gen.key}`}
              className={`lp-doc-tab${activeDoc === gen.key ? ' lp-doc-tab--active' : ''}`}
              onClick={() => onDocTab(gen.key)}
            >
              {gen.label}
            </button>
          ))}
        </div>

        {/* ── View toggle ──────────────────────────────────────────────── */}
        <div className="lp-doc-toolbar">
          <div className="lp-view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`lp-view-btn${viewMode === 'preview' ? ' lp-view-btn--active' : ''}`}
              onClick={() => onViewMode('preview')}
              aria-pressed={viewMode === 'preview'}
            >
              Preview
            </button>
            <button
              type="button"
              className={`lp-view-btn${viewMode === 'markdown' ? ' lp-view-btn--active' : ''}`}
              onClick={() => onViewMode('markdown')}
              aria-pressed={viewMode === 'markdown'}
            >
              Markdown
            </button>
          </div>
        </div>

        {/* ── Content panels ────────────────────────────────────────────── */}
        {generators.map(gen => (
          <div
            key={gen.key}
            role="tabpanel"
            id={`lp-doc-panel-${gen.key}`}
            aria-labelledby={`lp-doc-tab-${gen.key}`}
            hidden={activeDoc !== gen.key}
          >
            {activeDoc === gen.key && (
              <div className="lp-doc-scroll">
                <div className="lp-doc-quick-copy" aria-label="Quick copy">
                  <QuickCopyBtn section="qcopy-md"   label="Copy MD"   text={markdown}    copiedSection={copiedSection} onCopy={onCopy} />
                  <QuickCopyBtn section="qcopy-html" label="Copy HTML" text={htmlContent}  copiedSection={copiedSection} onCopy={onCopy} />
                  <QuickCopyBtn section="qcopy-text" label="Copy Text" text={plainText}    copiedSection={copiedSection} onCopy={onCopy} />
                </div>
                {viewMode === 'preview' ? (
                  <div
                    className="lp-doc-preview"
                    // Safe: HTML generated from our own mdToHtml() over controlled template output with user values escaped
                    // eslint-disable-next-line react/no-danger
                    dangerouslySetInnerHTML={{ __html: htmlContent }}
                    aria-label={`${title} preview`}
                  />
                ) : (
                  <pre className="lp-code-pre" aria-label={`${title} Markdown source`}>
                    <code>{markdown}</code>
                  </pre>
                )}
              </div>
            )}
          </div>
        ))}

        {/* ── Stats footer ──────────────────────────────────────────────── */}
        <div className="lp-stats-footer" aria-label="Document stats">
          <div className="lp-stat">
            <span className="lp-stat__icon" aria-hidden="true"><SectionsIcon /></span>
            <span className="lp-stat__body">
              <span className="lp-stat__label">Sections</span>
              <span className="lp-stat__value">{stats.sectionCount}</span>
            </span>
          </div>
          <div className="lp-stat">
            <span className="lp-stat__icon" aria-hidden="true"><WordsIcon /></span>
            <span className="lp-stat__body">
              <span className="lp-stat__label">Words</span>
              <span className="lp-stat__value">{stats.wordCount.toLocaleString()}</span>
            </span>
          </div>
          <div className="lp-stat">
            <span className="lp-stat__icon" aria-hidden="true"><ClockIcon /></span>
            <span className="lp-stat__body">
              <span className="lp-stat__label">Read time</span>
              <span className="lp-stat__value">~{stats.readingTimeMinutes} min</span>
            </span>
          </div>
        </div>

      </div>

      {/* ── Export & Download card ──────────────────────────────────────── */}
      <div className="lp-card lp-download-section" aria-label="Export and download">
        <span className="lp-download-label">Export &amp; Download</span>
        <div className="lp-download-btns">
          <DownloadBtn label="Download Markdown" ext="md"   onClick={onDownloadMd}   />
          <DownloadBtn label="Download HTML"     ext="html" onClick={onDownloadHtml} />
        </div>
        <div className="lp-export-copy-btns" aria-label="Copy document">
          <QuickCopyBtn section="export-copy-md"   label="Copy Markdown" text={markdown}    copiedSection={copiedSection} onCopy={onCopy} />
          <QuickCopyBtn section="export-copy-html" label="Copy HTML"     text={htmlContent} copiedSection={copiedSection} onCopy={onCopy} />
          <QuickCopyBtn section="export-copy-text" label="Copy Text"     text={plainText}   copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </div>
    </>
  );
}
