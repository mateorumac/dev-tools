import type { CcSettings, FontChoice, SectionId, ThemePreset } from './logic';
import { THEME_PRESETS } from './logic';
import { ColorField, FormSection, SelectField, SliderField } from './controls';

interface ThemeSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  onPreset: (preset: ThemePreset) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

const FONT_OPTIONS: { value: FontChoice; label: string }[] = [
  { value: 'inherit', label: 'Inherit page font (recommended)' },
  { value: 'system', label: 'System sans-serif' },
  { value: 'serif', label: 'Serif' },
  { value: 'mono', label: 'Monospace' },
];

export function ThemeSection({ settings, onField, onPreset, open, onToggle }: ThemeSectionProps) {
  return (
    <FormSection
      id="theme"
      title="Theme & colors"
      subtitle="Presets, brand colors, typography"
      open={open}
      onToggle={onToggle}
    >
      <div className="ccb-field">
        <span className="ccb-field__label">Quick presets</span>
        <div className="ccb-presets">
          {THEME_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              className="ccb-preset"
              onClick={() => onPreset(preset)}
            >
              <span className="ccb-preset__swatches" aria-hidden="true">
                <span className="ccb-preset__swatch" style={{ backgroundColor: preset.colors.colorBg }} />
                <span className="ccb-preset__swatch" style={{ backgroundColor: preset.colors.colorText }} />
                <span className="ccb-preset__swatch" style={{ backgroundColor: preset.colors.colorAccent }} />
              </span>
              {preset.label}
            </button>
          ))}
        </div>
        <p className="ccb-field__hint">Presets set the six colors below — everything stays editable.</p>
      </div>

      <div className="ccb-grid-2">
        <ColorField
          id="ccb-color-bg" label="Background" fallback="#ffffff"
          value={settings.colorBg} onChange={v => onField('colorBg', v)}
        />
        <ColorField
          id="ccb-color-text" label="Text" fallback="#1f2937"
          value={settings.colorText} onChange={v => onField('colorText', v)}
        />
      </div>
      <div className="ccb-grid-2">
        <ColorField
          id="ccb-color-accent" label="Accent (primary button)" fallback="#c2410c"
          value={settings.colorAccent} onChange={v => onField('colorAccent', v)}
        />
        <ColorField
          id="ccb-color-accent-text" label="Text on accent" fallback="#ffffff"
          value={settings.colorAccentText} onChange={v => onField('colorAccentText', v)}
          hint="Check it against the accent with the Color Contrast Checker."
        />
      </div>

      <SelectField
        id="ccb-font"
        label="Font family"
        value={settings.font}
        options={FONT_OPTIONS}
        onChange={v => onField('font', v as FontChoice)}
        hint="Inherit blends the widget into the host site's typography."
      />
      <SliderField
        id="ccb-font-size"
        label="Base font size"
        min={13} max={18} value={settings.fontSize} unit="px"
        onChange={v => onField('fontSize', v)}
      />
    </FormSection>
  );
}
