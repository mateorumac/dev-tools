interface SnippetCardProps {
  snippet: string;
  hasSource: boolean;
  copied: boolean;
  onCopy: () => void;
}

export function SnippetCard({ snippet, hasSource, copied, onCopy }: SnippetCardProps) {
  const displayText = hasSource ? snippet : '<!-- Upload an image, or pick letters/emoji, to generate this code -->';

  return (
    <section className="fg-panel fg-snippet-panel" aria-labelledby="fg-snippet-title">
      <div className="fg-panel__header">
        <h2 className="fg-panel__title" id="fg-snippet-title">Add to your &lt;head&gt;</h2>
        <button
          type="button"
          className="fg-btn fg-btn--ghost"
          onClick={onCopy}
          disabled={!hasSource}
        >
          {copied ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.75"/>
              <path d="M5 15V5a2 2 0 0 1 2-2h10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          )}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <span className="visually-hidden" aria-live="polite">{copied ? 'Snippet copied to clipboard' : ''}</span>
      <pre className={`fg-snippet${hasSource ? '' : ' fg-snippet--empty'}`}><code>{displayText}</code></pre>
      <p className="fg-field__hint">
        Place all files in your site root. Adjust the paths if you serve them from a subfolder.
      </p>
    </section>
  );
}
