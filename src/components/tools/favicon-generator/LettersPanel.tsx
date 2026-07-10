import { MAX_LETTERS, clampLetterText, type FaviconSettings } from './logic';
import { ShapePicker } from './ShapePicker';
import { ColorControl } from './ColorControl';

interface LettersPanelProps {
  settings: FaviconSettings;
  onChange: <K extends keyof FaviconSettings>(key: K, value: FaviconSettings[K]) => void;
}

export function LettersPanel({ settings, onChange }: LettersPanelProps) {
  return (
    <section className="fg-panel" aria-labelledby="fg-letters-title">
      <h2 className="fg-panel__title" id="fg-letters-title">Letters</h2>

      <div className="fg-settings">
        <div className="fg-field">
          <label className="fg-field__label" htmlFor="fg-letter-text">Letters (max {MAX_LETTERS})</label>
          <input
            type="text" id="fg-letter-text" className="fg-input fg-input--letters"
            value={settings.letterText}
            maxLength={MAX_LETTERS}
            onChange={e => onChange('letterText', clampLetterText(e.target.value))}
            placeholder="AB"
          />
        </div>

        <ColorControl
          id="fg-letter-color" label="Letter color" fallback="#ffffff"
          value={settings.letterTextColor}
          onChange={v => onChange('letterTextColor', v)}
        />

        <ShapePicker value={settings.shape} onChange={shape => onChange('shape', shape)} />
      </div>
    </section>
  );
}
