import type { CategoryConfig, CcSettings, OptionalCategoryId, SectionId } from './logic';
import { OPTIONAL_CATEGORY_IDS } from './logic';
import { FormSection, TextField, TextareaField, ToggleRow } from './controls';

interface CategoriesSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  onCategory: (id: OptionalCategoryId, patch: Partial<CategoryConfig>) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

const CATEGORY_TOGGLE_HINTS: Record<OptionalCategoryId, string> = {
  functional: 'Preference cookies — language, region, UI choices.',
  analytics: 'Traffic measurement — GA4, Plausible, Matomo…',
  marketing: 'Advertising & cross-site tracking — ads pixels, remarketing.',
};

export function CategoriesSection({ settings, onField, onCategory, open, onToggle }: CategoriesSectionProps) {
  return (
    <FormSection
      id="categories"
      title="Cookie categories"
      subtitle="What visitors can consent to, per category"
      open={open}
      onToggle={onToggle}
    >
      <div className="ccb-cat-card ccb-cat-card--locked">
        <div>
          <span className="ccb-cat-card__badge">Always active</span>
        </div>
        <TextField
          id="ccb-necessary-name"
          label="Necessary — name"
          value={settings.necessaryName}
          onChange={v => onField('necessaryName', v)}
        />
        <TextareaField
          id="ccb-necessary-desc"
          label="Necessary — description"
          value={settings.necessaryDescription}
          onChange={v => onField('necessaryDescription', v)}
          rows={2}
        />
      </div>

      {OPTIONAL_CATEGORY_IDS.map(id => {
        const cat = settings.categories[id];
        return (
          <div key={id} className="ccb-cat-card">
            <ToggleRow
              id={`ccb-cat-${id}`}
              label={`Include ${id} category`}
              hint={CATEGORY_TOGGLE_HINTS[id]}
              checked={cat.enabled}
              onChange={checked => onCategory(id, { enabled: checked })}
            />
            {cat.enabled && (
              <>
                <TextField
                  id={`ccb-cat-${id}-name`}
                  label="Name"
                  value={cat.name}
                  onChange={v => onCategory(id, { name: v })}
                />
                <TextareaField
                  id={`ccb-cat-${id}-desc`}
                  label="Description"
                  value={cat.description}
                  onChange={v => onCategory(id, { description: v })}
                  rows={2}
                />
              </>
            )}
          </div>
        );
      })}
    </FormSection>
  );
}
