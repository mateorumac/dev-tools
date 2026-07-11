import type { BannerLayout, BannerPosition, CcSettings, Density, SecondaryStyle, SectionId, ShadowLevel } from './logic';
import { POSITION_LABELS, VALID_POSITIONS } from './logic';
import { FormSection, SegmentedControl, SliderField, ToggleRow } from './controls';

interface LayoutSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  onLayout: (layout: BannerLayout) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

const LAYOUT_OPTIONS: { value: BannerLayout; label: string }[] = [
  { value: 'bar', label: 'Bar' },
  { value: 'card', label: 'Floating card' },
  { value: 'modal', label: 'Centered modal' },
];

const SHADOW_OPTIONS: { value: ShadowLevel; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'soft', label: 'Soft' },
  { value: 'medium', label: 'Medium' },
  { value: 'heavy', label: 'Heavy' },
];

const DENSITY_OPTIONS: { value: Density; label: string }[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'spacious', label: 'Spacious' },
];

const SECONDARY_OPTIONS: { value: SecondaryStyle; label: string }[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
];

export function LayoutSection({ settings, onField, onLayout, open, onToggle }: LayoutSectionProps) {
  const positions = VALID_POSITIONS[settings.layout];

  return (
    <FormSection
      id="layout"
      title="Layout & buttons"
      subtitle="Banner type, position, shape, button behavior"
      open={open}
      onToggle={onToggle}
    >
      <SegmentedControl
        name="ccb-layout"
        label="Banner type"
        options={LAYOUT_OPTIONS}
        value={settings.layout}
        onChange={onLayout}
      />
      {positions.length > 1 && (
        <SegmentedControl<BannerPosition>
          name="ccb-position"
          label="Position"
          options={positions.map(p => ({ value: p, label: POSITION_LABELS[p] }))}
          value={settings.position}
          onChange={v => onField('position', v)}
        />
      )}

      <SliderField
        id="ccb-radius"
        label="Border radius"
        min={0} max={24} value={settings.radius} unit="px"
        onChange={v => onField('radius', v)}
      />
      <SegmentedControl<ShadowLevel>
        name="ccb-shadow"
        label="Shadow"
        options={SHADOW_OPTIONS}
        value={settings.shadow}
        onChange={v => onField('shadow', v)}
      />
      <SegmentedControl<Density>
        name="ccb-density"
        label="Density"
        options={DENSITY_OPTIONS}
        value={settings.density}
        onChange={v => onField('density', v)}
        hint="Scales all padding and gaps inside the widget."
      />
      <SegmentedControl<SecondaryStyle>
        name="ccb-secondary-style"
        label="Secondary button style"
        options={SECONDARY_OPTIONS}
        value={settings.secondaryStyle}
        onChange={v => onField('secondaryStyle', v)}
      />

      <ToggleRow
        id="ccb-accept-first"
        label="Accept button first"
        hint="Order of the Accept/Reject pair."
        checked={settings.acceptFirst}
        onChange={v => onField('acceptFirst', v)}
      />
      <ToggleRow
        id="ccb-equal-buttons"
        label="Equal button prominence"
        hint="Styles Reject like Accept — regulators expect equal weight."
        checked={settings.equalButtons}
        onChange={v => onField('equalButtons', v)}
      />
      <ToggleRow
        id="ccb-show-reject"
        label="Show reject button"
        hint="Hiding it fails GDPR-style compliance."
        checked={settings.showReject}
        onChange={v => onField('showReject', v)}
      />
      <ToggleRow
        id="ccb-show-preferences"
        label="Show preferences button"
        hint="Lets visitors choose per category."
        checked={settings.showPreferences}
        onChange={v => onField('showPreferences', v)}
      />
    </FormSection>
  );
}
