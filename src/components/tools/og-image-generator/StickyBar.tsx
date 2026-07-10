interface StickyBarProps {
  label: string;
  exporting: boolean;
  onDownload: () => void;
}

export function StickyBar({ label, exporting, onDownload }: StickyBarProps) {
  return (
    <div className="og-sticky-bar">
      <button
        type="button"
        className="og-btn og-btn--primary og-sticky-bar__main"
        onClick={onDownload}
        disabled={exporting}
      >
        {exporting ? 'Exporting…' : label}
      </button>
    </div>
  );
}
