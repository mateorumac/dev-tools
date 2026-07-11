import type { CcSettings, SectionId } from './logic';
import { isSafePolicyUrl } from './logic';
import { FormSection, TextField, TextareaField } from './controls';

interface ContentSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

export function ContentSection({ settings, onField, open, onToggle }: ContentSectionProps) {
  const urlInvalid = settings.policyLinkUrl.trim() !== '' && !isSafePolicyUrl(settings.policyLinkUrl);

  return (
    <FormSection
      id="content"
      title="Content"
      subtitle="Banner and modal copy, policy link, button labels"
      open={open}
      onToggle={onToggle}
    >
      <TextField
        id="ccb-title"
        label="Banner title"
        value={settings.title}
        onChange={v => onField('title', v)}
        placeholder="We value your privacy"
      />
      <TextareaField
        id="ccb-message"
        label="Banner message"
        value={settings.message}
        onChange={v => onField('message', v)}
        rows={3}
      />
      <div className="ccb-grid-2">
        <TextField
          id="ccb-policy-text"
          label="Policy link text"
          value={settings.policyLinkText}
          onChange={v => onField('policyLinkText', v)}
          placeholder="Cookie Policy"
        />
        <TextField
          id="ccb-policy-url"
          label="Policy link URL"
          value={settings.policyLinkUrl}
          onChange={v => onField('policyLinkUrl', v)}
          placeholder="https://example.com/cookies"
          error={urlInvalid ? 'Use an http(s), /relative, or #anchor URL — the link is omitted until fixed.' : undefined}
          hint="Shown after the message. Leave empty to hide the link."
        />
      </div>
      <div className="ccb-grid-2">
        <TextField
          id="ccb-accept-label"
          label="Accept button"
          value={settings.acceptLabel}
          onChange={v => onField('acceptLabel', v)}
        />
        <TextField
          id="ccb-reject-label"
          label="Reject button"
          value={settings.rejectLabel}
          onChange={v => onField('rejectLabel', v)}
        />
      </div>
      <div className="ccb-grid-2">
        <TextField
          id="ccb-preferences-label"
          label="Preferences button"
          value={settings.preferencesLabel}
          onChange={v => onField('preferencesLabel', v)}
        />
        <TextField
          id="ccb-save-label"
          label="Save button (modal)"
          value={settings.saveLabel}
          onChange={v => onField('saveLabel', v)}
        />
      </div>
      <TextField
        id="ccb-modal-title"
        label="Preferences modal title"
        value={settings.modalTitle}
        onChange={v => onField('modalTitle', v)}
      />
      <TextareaField
        id="ccb-modal-intro"
        label="Preferences modal intro"
        value={settings.modalIntro}
        onChange={v => onField('modalIntro', v)}
        rows={2}
      />
    </FormSection>
  );
}
