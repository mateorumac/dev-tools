import type { SourceMode } from './logic';

interface SourceModeTabsProps {
  mode: SourceMode;
  onChange: (mode: SourceMode) => void;
}

const MODES: { value: SourceMode; label: string }[] = [
  { value: 'upload', label: 'Upload image' },
  { value: 'letters', label: 'Letters' },
  { value: 'emoji', label: 'Emoji' },
];

export function SourceModeTabs({ mode, onChange }: SourceModeTabsProps) {
  return (
    <div className="fg-mode-tabs" role="tablist" aria-label="Favicon source">
      {MODES.map(m => (
        <button
          key={m.value}
          type="button"
          role="tab"
          aria-selected={mode === m.value}
          className={`fg-mode-tab${mode === m.value ? ' fg-mode-tab--active' : ''}`}
          onClick={() => onChange(m.value)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
