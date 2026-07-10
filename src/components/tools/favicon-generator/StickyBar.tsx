import type { GenerationState } from './useFaviconGenerator';

interface StickyBarProps {
  visible: boolean;
  generationState: GenerationState;
  onDownloadZip: () => void;
  onClear: () => void;
}

export function StickyBar({ visible, generationState, onDownloadZip, onClear }: StickyBarProps) {
  if (!visible) return null;

  return (
    <div className="fg-sticky-bar">
      <button type="button" className="fg-btn fg-btn--ghost" onClick={onClear}>
        Clear
      </button>
      <button
        type="button"
        className="fg-btn fg-btn--primary fg-sticky-bar__main"
        onClick={onDownloadZip}
        disabled={generationState !== 'done'}
      >
        {generationState === 'generating' ? 'Generating…' : 'Download ZIP'}
      </button>
    </div>
  );
}
