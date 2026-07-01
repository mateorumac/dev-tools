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
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      Download .{ext}
    </button>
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

      {/* ── Toolbar: view toggle + quick-copy ────────────────────────── */}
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

        <div className="lp-doc-quick-copy" aria-label="Quick copy">
          <QuickCopyBtn section="qcopy-md"   label="Copy MD"   text={markdown}    copiedSection={copiedSection} onCopy={onCopy} />
          <QuickCopyBtn section="qcopy-html" label="Copy HTML" text={htmlContent}  copiedSection={copiedSection} onCopy={onCopy} />
          <QuickCopyBtn section="qcopy-text" label="Copy Text" text={plainText}    copiedSection={copiedSection} onCopy={onCopy} />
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
            viewMode === 'preview' ? (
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
            )
          )}
        </div>
      ))}

      {/* ── Stats footer ──────────────────────────────────────────────── */}
      <div className="lp-stats-footer" aria-label="Document stats">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
        {stats.sectionCount} sections
        <span className="lp-stat-sep" aria-hidden="true">·</span>
        {stats.wordCount.toLocaleString()} words
        <span className="lp-stat-sep" aria-hidden="true">·</span>
        ~{stats.readingTimeMinutes} min read
      </div>

      {/* ── Download section ──────────────────────────────────────────── */}
      <div className="lp-download-section" aria-label="Export and download">
        <span className="lp-download-label">Export</span>
        <div className="lp-download-btns">
          <DownloadBtn label="Download Markdown" ext="md"   onClick={onDownloadMd}   />
          <DownloadBtn label="Download HTML"     ext="html" onClick={onDownloadHtml} />
        </div>
      </div>

    </div>
  );
}
