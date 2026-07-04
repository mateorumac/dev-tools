interface Props {
  percentage: number;
  copiedSection: string | null;
  output: string;
  hasContent: boolean;
  onCopy: (section: string, text: string) => void;
}

export function StickyBar({ percentage, copiedSection, output, hasContent, onCopy }: Props) {
  const copied = copiedSection === 'prompt';
  return (
    <div className="cpg-sticky-bar" role="region" aria-label="Prompt actions">
      <span className="cpg-sticky-bar__score">{percentage}% ready</span>
      <button
        type="button"
        className={`cpg-sticky-bar__copy${copied ? ' cpg-sticky-bar__copy--copied' : ''}`}
        disabled={!hasContent}
        onClick={() => onCopy('prompt', output)}
      >
        {copied ? 'Copied!' : 'Copy prompt'}
      </button>
    </div>
  );
}
