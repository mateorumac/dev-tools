interface Props {
  output: string;
  copiedSection: string | null;
  hasContent: boolean;
  onCopy: (section: string, text: string) => void;
  onDownload: () => void;
}

export function OutputCard({ output, copiedSection, hasContent, onCopy, onDownload }: Props) {
  const copied = copiedSection === 'prompt';
  const words = hasContent ? output.trim().split(/\s+/).length : 0;

  return (
    <div className="cpg-card cpg-output">
      <div className="cpg-card__head">
        <div className="cpg-output__head-title">Generated prompt</div>
      </div>

      {hasContent ? (
        <>
          <pre className="cpg-output__pre" tabIndex={0}>{output}</pre>
          <div className="cpg-output__foot">
            <span className="cpg-output__count">{output.length} chars · {words} words</span>
            <div className="cpg-output__actions">
              <button type="button" className="cpg-download-btn" onClick={onDownload}>
                Download .md
              </button>
              <button
                type="button"
                className={`cpg-copy-btn${copied ? ' cpg-copy-btn--copied' : ''}`}
                onClick={() => onCopy('prompt', output)}
              >
                {copied ? 'Copied!' : 'Copy prompt'}
              </button>
            </div>
          </div>
          <span className="visually-hidden" aria-live="polite">
            {copied ? 'Prompt copied to clipboard' : ''}
          </span>
        </>
      ) : (
        <div className="cpg-output__empty">
          <p>Fill in the form to generate your AI prompt. It updates live as you type.</p>
        </div>
      )}
    </div>
  );
}
