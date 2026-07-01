import type { CodeTab } from './useSeoPackage';

interface Output {
  all: string;
  meta: string;
  og: string;
  twitter: string;
  jsonld: string;
}

interface Props {
  output: Output;
  activeTab: CodeTab;
  copiedSection: string | null;
  onTab: (tab: CodeTab) => void;
  onCopy: (section: string, text: string) => void;
  onDownload: () => void;
  /** Shortens the code preview so it doesn't outgrow the left form when
   *  Advanced is expanded and a taller Social/Twitter preview is shown above. */
  compact?: boolean;
}

const TABS: { id: CodeTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'meta', label: 'Meta' },
  { id: 'og', label: 'Open Graph' },
  { id: 'twitter', label: 'Twitter / X' },
  { id: 'jsonld', label: 'JSON-LD' },
];

function CopyButton({ section, text, copiedSection, onCopy }: {
  section: string;
  text: string;
  copiedSection: string | null;
  onCopy: (section: string, text: string) => void;
}) {
  const copied = copiedSection === section;
  return (
    <button
      type="button"
      className={`sp-copy-btn${copied ? ' sp-copy-btn--copied' : ''}`}
      onClick={() => onCopy(section, text)}
      aria-label={copied ? 'Copied!' : 'Copy to clipboard'}
    >
      {copied ? (
        <>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Copied
        </>
      ) : (
        <>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.75"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.75"/>
          </svg>
          Copy
        </>
      )}
    </button>
  );
}

function CodeBlock({ code, section, copiedSection, onCopy, onDownload }: {
  code: string;
  section: string;
  copiedSection: string | null;
  onCopy: (section: string, text: string) => void;
  onDownload: () => void;
}) {
  const isEmpty = !code.trim();
  return (
    <div className="sp-code-block">
      <div className="sp-code-block__toolbar">
        <CopyButton section={section} text={code} copiedSection={copiedSection} onCopy={onCopy} />
        <button
          type="button"
          className="sp-download-btn"
          onClick={onDownload}
          aria-label="Download as .html file"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
          </svg>
          .html
        </button>
      </div>
      <pre className="sp-code-pre" aria-label={`${section} code output`}>
        <code>{isEmpty ? '<!-- Fill in the form to generate tags -->' : code}</code>
      </pre>
    </div>
  );
}

export function CodeCard({ output, activeTab, copiedSection, onTab, onCopy, onDownload, compact }: Props) {
  return (
    <div className={`sp-card sp-code-card${compact ? ' sp-code-card--compact' : ''}`}>
      {/* Header */}
      <div className="sp-card__head">
        <div className="sp-tabs sp-tabs--sm" role="tablist" aria-label="Code output tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`sp-code-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`sp-code-panel-${tab.id}`}
              className={`sp-tab sp-tab--sm${activeTab === tab.id ? ' sp-tab--active' : ''}`}
              onClick={() => onTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab panels — only one visible at a time via hidden attribute */}
      {TABS.map(tab => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`sp-code-panel-${tab.id}`}
          aria-labelledby={`sp-code-tab-${tab.id}`}
          hidden={activeTab !== tab.id}
          className="sp-code-panel"
        >
          <CodeBlock
            code={output[tab.id]}
            section={tab.id}
            copiedSection={copiedSection}
            onCopy={onCopy}
            onDownload={onDownload}
          />
        </div>
      ))}
    </div>
  );
}
