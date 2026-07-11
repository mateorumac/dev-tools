import type { CcOutput } from './templates';
import type { CodeTab } from './useCookieConsent';

interface CodeCardProps {
  output: CcOutput;
  activeTab: CodeTab;
  copiedSection: string | null;
  onTab: (tab: CodeTab) => void;
  onCopy: (section: string, text: string) => void;
  onDownloadZip: () => Promise<void>;
}

const TABS: { id: CodeTab; label: string }[] = [
  { id: 'setup', label: 'Setup' },
  { id: 'js', label: 'cookie-consent.js' },
  { id: 'css', label: 'CSS' },
  { id: 'react', label: 'React / Next' },
];

const TAB_CONTENT: Record<CodeTab, keyof CcOutput> = {
  setup: 'setup',
  js: 'js',
  css: 'css',
  react: 'react',
};

export function CodeCard({ output, activeTab, copiedSection, onTab, onCopy, onDownloadZip }: CodeCardProps) {
  return (
    <div className="ccb-card ccb-code-card">
      <div className="ccb-card__head">
        <div className="ccb-tabs" role="tablist" aria-label="Generated code">
          {TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`ccb-code-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`ccb-code-panel-${tab.id}`}
              className={`ccb-tab${activeTab === tab.id ? ' ccb-tab--active' : ''}`}
              onClick={() => onTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {TABS.map(tab => {
        const text = output[TAB_CONTENT[tab.id]];
        const copied = copiedSection === `code-${tab.id}`;
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={`ccb-code-panel-${tab.id}`}
            aria-labelledby={`ccb-code-tab-${tab.id}`}
            hidden={activeTab !== tab.id}
          >
            <div className="ccb-code-toolbar">
              <button
                type="button"
                className={`ccb-copy-btn${copied ? ' ccb-copy-btn--copied' : ''}`}
                onClick={() => void onCopy(`code-${tab.id}`, text)}
                aria-label={copied ? 'Copied!' : `Copy ${tab.label}`}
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
              <button
                type="button"
                className="ccb-zip-btn"
                onClick={() => void onDownloadZip()}
                aria-label="Download the complete package as a ZIP (js, css, README, example page)"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                  <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                </svg>
                Download ZIP
              </button>
            </div>
            <pre className="ccb-code-pre" aria-label={`${tab.label} output`}>
              <code>{text}</code>
            </pre>
          </div>
        );
      })}
    </div>
  );
}
