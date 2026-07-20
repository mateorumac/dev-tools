interface Props {
  hasFiles: boolean;
  hasConversions: boolean;
  isConverting: boolean;
  progress: { done: number; total: number } | null;
  onConvert: () => void;
  onDownload: () => Promise<void>;
  onClear: () => void;
}

// Sticky action bar that floats at the bottom of the viewport on mobile.
// On desktop the settings panel is already sticky, so this bar is hidden via CSS.
export function StickyBar({
  hasFiles,
  hasConversions,
  isConverting,
  progress,
  onConvert,
  onDownload,
  onClear,
}: Props) {
  if (!hasFiles) return null;

  const progressLabel = progress
    ? `Exporting ${progress.done} of ${progress.total}…`
    : null;

  return (
    <div className="ic-sticky-bar" role="toolbar" aria-label="Quick actions">
      {/* Clear */}
      <button
        type="button"
        className="ic-sticky-bar__clear"
        onClick={onClear}
        disabled={isConverting}
        aria-label="Clear all files"
      >
        Clear
      </button>

      {/* Progress label (during conversion) or spacer */}
      {progressLabel && (
        <span className="ic-sticky-bar__progress" aria-live="polite" aria-atomic="true">
          {progressLabel}
        </span>
      )}

      {/* Primary action */}
      {hasConversions && !isConverting ? (
        <button
          type="button"
          className="ic-sticky-bar__primary ic-sticky-bar__primary--done"
          onClick={onDownload}
        >
          <span>Download again</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      ) : (
        <button
          type="button"
          className="ic-sticky-bar__primary"
          onClick={onConvert}
          disabled={isConverting}
          aria-label={isConverting ? progressLabel ?? 'Exporting…' : 'Export images (Ctrl+Enter)'}
        >
          {isConverting ? (
            <>
              <svg className="ic-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              {progressLabel ?? 'Exporting…'}
            </>
          ) : (
            'Export'
          )}
        </button>
      )}
    </div>
  );
}
