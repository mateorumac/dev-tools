interface MetaSnippetCardProps {
  snippet: string;
  copied: boolean;
  pageUrl: string;
  imageUrl: string;
  onPageUrl: (v: string) => void;
  onImageUrl: (v: string) => void;
  onCopy: () => void;
}

export function MetaSnippetCard({
  snippet, copied, pageUrl, imageUrl, onPageUrl, onImageUrl, onCopy,
}: MetaSnippetCardProps) {
  return (
    <section className="og-panel" aria-labelledby="og-snippet-title">
      <div className="og-panel__header">
        <h2 className="og-panel__title" id="og-snippet-title">Meta tags for your &lt;head&gt;</h2>
        <button type="button" className="og-btn og-btn--ghost" onClick={onCopy}>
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
      <span className="visually-hidden" aria-live="polite">
        {copied ? 'Meta tags copied to clipboard' : ''}
      </span>

      <div className="og-url-grid">
        <div className="og-field">
          <label className="og-field__label" htmlFor="og-page-url">Page URL</label>
          <input
            type="url" id="og-page-url" className="og-input"
            value={pageUrl}
            onChange={e => onPageUrl(e.target.value)}
            placeholder="https://example.com/page"
            spellCheck={false}
          />
        </div>
        <div className="og-field">
          <label className="og-field__label" htmlFor="og-image-url">Image URL</label>
          <input
            type="url" id="og-image-url" className="og-input"
            value={imageUrl}
            onChange={e => onImageUrl(e.target.value)}
            placeholder="https://example.com/og-image.png"
            spellCheck={false}
          />
        </div>
      </div>

      <pre className="og-snippet"><code>{snippet}</code></pre>
      <p className="og-field__hint">
        Upload the downloaded image to your site, then set the Image URL to its public address.
      </p>
    </section>
  );
}
