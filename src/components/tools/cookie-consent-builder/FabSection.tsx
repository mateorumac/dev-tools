import type { CcSettings, FabPosition, FabShape, FabSize, SectionId } from './logic';
import { ColorField, FormSection, SegmentedControl, TextField, ToggleRow } from './controls';

interface FabSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

const FAB_POSITION_OPTIONS: { value: FabPosition; label: string }[] = [
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'top-left', label: 'Top left' },
  { value: 'top-right', label: 'Top right' },
];

const FAB_SIZE_OPTIONS: { value: FabSize; label: string }[] = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
];

const FAB_SHAPE_OPTIONS: { value: FabShape; label: string }[] = [
  { value: 'circle', label: 'Circle' },
  { value: 'rounded', label: 'Rounded' },
];

export function FabSection({ settings, onField, open, onToggle }: FabSectionProps) {
  return (
    <FormSection
      id="fab"
      title="Floating cookie button"
      subtitle="Reopens preferences after consent"
      open={open}
      onToggle={onToggle}
    >
      <ToggleRow
        id="ccb-fab-enabled"
        label="Show floating button"
        hint="Appears whenever the banner is closed, so consent can always be changed."
        checked={settings.fabEnabled}
        onChange={v => onField('fabEnabled', v)}
      />

      {settings.fabEnabled && (
        <>
          <SegmentedControl<FabPosition>
            name="ccb-fab-position"
            label="Position"
            options={FAB_POSITION_OPTIONS}
            value={settings.fabPosition}
            onChange={v => onField('fabPosition', v)}
          />
          <div className="ccb-grid-2">
            <SegmentedControl<FabSize>
              name="ccb-fab-size"
              label="Size"
              options={FAB_SIZE_OPTIONS}
              value={settings.fabSize}
              onChange={v => onField('fabSize', v)}
            />
            <SegmentedControl<FabShape>
              name="ccb-fab-shape"
              label="Shape"
              options={FAB_SHAPE_OPTIONS}
              value={settings.fabShape}
              onChange={v => onField('fabShape', v)}
            />
          </div>
          <div className="ccb-grid-2">
            <ColorField
              id="ccb-fab-bg" label="Button color" fallback="#c2410c"
              value={settings.fabBg} onChange={v => onField('fabBg', v)}
            />
            <ColorField
              id="ccb-fab-icon" label="Icon color" fallback="#ffffff"
              value={settings.fabIcon} onChange={v => onField('fabIcon', v)}
            />
          </div>
          <TextField
            id="ccb-fab-label"
            label="Accessible label / tooltip"
            value={settings.fabLabel}
            onChange={v => onField('fabLabel', v)}
            hint="Read by screen readers and shown on hover."
          />
        </>
      )}
    </FormSection>
  );
}
