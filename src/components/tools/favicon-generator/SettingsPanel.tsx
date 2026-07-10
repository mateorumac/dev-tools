import type { FaviconSettings, SourceMode } from './logic';
import { ColorControl } from './ColorControl';

interface SettingsPanelProps {
  settings: FaviconSettings;
  mode: SourceMode;
  onChange: <K extends keyof FaviconSettings>(key: K, value: FaviconSettings[K]) => void;
}

export function SettingsPanel({ settings, mode, onChange }: SettingsPanelProps) {
  return (
    <section className="fg-panel" aria-labelledby="fg-settings-title">
      <h2 className="fg-panel__title" id="fg-settings-title">Options</h2>

      <div className="fg-settings">
        <div className="fg-field">
          <label className="fg-field__label" htmlFor="fg-app-name">App name</label>
          <input
            type="text" id="fg-app-name" className="fg-input"
            value={settings.appName}
            onChange={e => onChange('appName', e.target.value)}
            placeholder="My App"
          />
          <p className="fg-field__hint">Used in site.webmanifest.</p>
        </div>

        <div className="fg-field">
          <label className="fg-field__label" htmlFor="fg-short-name">Short name</label>
          <input
            type="text" id="fg-short-name" className="fg-input"
            value={settings.shortName}
            onChange={e => onChange('shortName', e.target.value)}
            placeholder="App"
          />
          <p className="fg-field__hint">Shown under the icon on home screens.</p>
        </div>

        <ColorControl
          id="fg-theme-color" label="Theme color" fallback="#ffffff"
          value={settings.themeColor}
          onChange={v => onChange('themeColor', v)}
        />

        <ColorControl
          id="fg-bg-color" label="Background color" fallback="#ffffff"
          value={settings.backgroundColor}
          hint={mode === 'upload'
            ? 'Always used for the Apple touch icon (iOS shows transparency as black) and in the manifest.'
            : 'Used behind your letters/emoji and in the manifest.'}
          onChange={v => onChange('backgroundColor', v)}
        />

        {mode === 'upload' && (
          <>
            <div className="fg-field fg-field--row">
              <input
                type="checkbox" id="fg-fill-bg"
                checked={settings.fillBackground}
                onChange={e => onChange('fillBackground', e.target.checked)}
              />
              <label className="fg-field__label" htmlFor="fg-fill-bg">
                Fill background on all sizes
              </label>
            </div>

            <div className="fg-field">
              <label className="fg-field__label" htmlFor="fg-padding">
                Padding <span className="fg-field__value">{settings.padding}%</span>
              </label>
              <input
                type="range" id="fg-padding" className="fg-range"
                min={0} max={25} step={1}
                value={settings.padding}
                onChange={e => onChange('padding', Number(e.target.value))}
              />
              <p className="fg-field__hint">Breathing room around the icon on each side.</p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
