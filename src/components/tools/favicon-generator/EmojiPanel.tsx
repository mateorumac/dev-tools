import { EMOJI_CATEGORIES, type FaviconSettings } from './logic';
import { ShapePicker } from './ShapePicker';

interface EmojiPanelProps {
  settings: FaviconSettings;
  onChange: <K extends keyof FaviconSettings>(key: K, value: FaviconSettings[K]) => void;
}

export function EmojiPanel({ settings, onChange }: EmojiPanelProps) {
  return (
    <section className="fg-panel" aria-labelledby="fg-emoji-title">
      <h2 className="fg-panel__title" id="fg-emoji-title">Emoji</h2>

      <div className="fg-settings">
        <div className="fg-field">
          <span className="fg-field__label">Pick an emoji</span>
          <div className="fg-emoji-scroll">
            {EMOJI_CATEGORIES.map(cat => (
              <div key={cat.label} className="fg-emoji-category">
                <p className="fg-emoji-category__label">{cat.label}</p>
                <div className="fg-emoji-grid" role="radiogroup" aria-label={`${cat.label} emojis`}>
                  {cat.emojis.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      role="radio"
                      aria-checked={settings.emoji === emoji}
                      aria-label={`Use ${emoji} as favicon`}
                      className={`fg-emoji-btn${settings.emoji === emoji ? ' fg-emoji-btn--active' : ''}`}
                      onClick={() => onChange('emoji', emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="fg-field">
          <label className="fg-field__label" htmlFor="fg-emoji-custom">Or paste any emoji</label>
          <input
            type="text" id="fg-emoji-custom" className="fg-input"
            value={settings.emoji}
            onChange={e => onChange('emoji', Array.from(e.target.value.trim()).slice(0, 4).join(''))}
            placeholder="🐙"
          />
          <p className="fg-field__hint">
            Use your OS emoji picker (Win + . or Ctrl + Cmd + Space) to paste any emoji.
          </p>
        </div>

        <ShapePicker value={settings.shape} onChange={shape => onChange('shape', shape)} />
      </div>
    </section>
  );
}
