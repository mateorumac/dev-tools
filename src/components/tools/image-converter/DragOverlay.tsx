interface Props {
  visible: boolean;
}

// Full-viewport drag overlay that appears when the user drags files over the page.
// Styled with the tool's teal accent to signal where to drop.
export function DragOverlay({ visible }: Props) {
  if (!visible) return null;

  return (
    <div
      className="ic-drag-overlay"
      aria-hidden="true"
      role="presentation"
    >
      <div className="ic-drag-overlay__inner">
        <div className="ic-drag-overlay__icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <p className="ic-drag-overlay__title">Drop your images to start converting</p>
        <p className="ic-drag-overlay__hint">PNG, JPEG, WebP, AVIF, GIF, BMP supported</p>
      </div>
    </div>
  );
}
