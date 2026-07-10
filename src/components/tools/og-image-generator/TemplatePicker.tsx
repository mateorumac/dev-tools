import { TEMPLATES, type TemplateId } from './logic';

interface TemplatePickerProps {
  value: TemplateId;
  onChange: (id: TemplateId) => void;
}

export function TemplatePicker({ value, onChange }: TemplatePickerProps) {
  return (
    <section className="og-panel" aria-labelledby="og-template-title">
      <h2 className="og-panel__title" id="og-template-title">Template</h2>
      <div className="og-templates" role="radiogroup" aria-label="Layout template">
        {TEMPLATES.map(t => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={t.id === value}
            className={`og-template${t.id === value ? ' og-template--active' : ''}`}
            onClick={() => onChange(t.id)}
          >
            <span className={`og-template__thumb og-template__thumb--${t.id}`} aria-hidden="true">
              <i /><i /><i />
            </span>
            <span className="og-template__label">{t.label}</span>
            <span className="og-template__desc">{t.desc}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
