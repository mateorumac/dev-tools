import type { CcSettings, SectionId } from './logic';
import { clampExpiry, EXPIRY_MAX, EXPIRY_MIN } from './logic';
import { FormSection, NumberField, TextField, ToggleRow } from './controls';

interface BehaviorSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

export function BehaviorSection({ settings, onField, open, onToggle }: BehaviorSectionProps) {
  return (
    <FormSection
      id="behavior"
      title="Behavior & integrations"
      subtitle="Expiry, versioning, Consent Mode, GPC"
      open={open}
      onToggle={onToggle}
    >
      <div className="ccb-grid-2">
        <NumberField
          id="ccb-expiry-days"
          label="Consent expiry (days)"
          value={settings.expiryDays}
          min={EXPIRY_MIN}
          max={EXPIRY_MAX}
          onChange={v => onField('expiryDays', v)}
          normalize={clampExpiry}
          hint="Visitors are re-asked after this. EU guidance: ≤ 13 months."
        />
        <TextField
          id="ccb-consent-version"
          label="Consent version"
          value={settings.consentVersion}
          onChange={v => onField('consentVersion', v)}
          hint="Bump it when your cookie usage changes — everyone is re-prompted."
        />
      </div>

      <ToggleRow
        id="ccb-gcm"
        label="Google Consent Mode v2"
        hint="Sets gtag consent defaults (all denied) and sends updates on every choice. Needed for GA4/Google Ads in the EEA."
        checked={settings.googleConsentMode}
        onChange={v => onField('googleConsentMode', v)}
      />
      <ToggleRow
        id="ccb-gpc"
        label="Honor Global Privacy Control"
        hint="When the browser sends the GPC signal, marketing is forced off and its toggle disabled."
        checked={settings.respectGpc}
        onChange={v => onField('respectGpc', v)}
      />
    </FormSection>
  );
}
