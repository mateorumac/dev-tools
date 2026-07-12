import { CustomSelect } from '@/components/ui/react/CustomSelect';
import {
  COMPONENT_TYPES,
  FRAMEWORKS,
  STYLING_APPROACHES,
  VISUAL_STYLES,
  RESPONSIVE_MODES,
  STATE_OPTIONS,
  A11Y_OPTIONS,
  type PromptFields,
} from './logic';

interface Props {
  fields: PromptFields;
  openSections: Record<number, boolean>;
  onToggleSection: (num: number) => void;
  onField: <K extends keyof PromptFields>(key: K, value: PromptFields[K]) => void;
  onToggleState: (state: string) => void;
  onToggleA11y: (item: string) => void;
  onReset: () => void;
}

function FieldLabel({ htmlFor, label, hint }: { htmlFor: string; label: string; hint?: string }) {
  return (
    <div className="cpg-field-label-row">
      <label className="cpg-label" htmlFor={htmlFor}>{label}</label>
      {hint && <span className="cpg-field-hint">{hint}</span>}
    </div>
  );
}

function ChipGroup({
  id,
  ariaLabel,
  options,
  selected,
  onToggle,
}: {
  id: string;
  ariaLabel: string;
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="cpg-chips" id={id} role="group" aria-label={ariaLabel}>
      {options.map(opt => (
        <button
          key={opt}
          type="button"
          className={`cpg-chip${selected.includes(opt) ? ' cpg-chip--on' : ''}`}
          aria-pressed={selected.includes(opt)}
          onClick={() => onToggle(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function CollapsibleSection({
  label,
  num,
  open,
  onToggle,
  children,
}: {
  label: string;
  num: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="cpg-section cpg-section--collapsible">
      <button type="button" className="cpg-advanced-toggle" onClick={onToggle} aria-expanded={open}>
        <span className="cpg-section-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center' }}>
          <span className="cpg-section-num" aria-hidden="true">{num}</span>
          {label}
        </span>
        <svg
          className={`cpg-chevron${open ? ' cpg-chevron--open' : ''}`}
          width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className={`cpg-section-body-wrap${open ? ' cpg-section-body-wrap--open' : ''}`} inert={!open}>
        <div className="cpg-section-body">{children}</div>
      </div>
    </section>
  );
}

export function InputForm({
  fields,
  openSections,
  onToggleSection,
  onField,
  onToggleState,
  onToggleA11y,
  onReset,
}: Props) {
  return (
    <div className="cpg-card cpg-form">

      {/* ── 1. Basics ─────────────────────────────────────────────────── */}
      <CollapsibleSection label="Basics" num={1} open={openSections[1]} onToggle={() => onToggleSection(1)}>
        <div className="cpg-field">
          <FieldLabel htmlFor="cpg-name" label="Component name" />
          <input
            id="cpg-name"
            type="text"
            className="cpg-input"
            placeholder="PricingCard"
            value={fields.componentName}
            onChange={e => onField('componentName', e.target.value)}
            maxLength={80}
          />
        </div>

        <div className="cpg-field-row">
          <div className="cpg-field">
            <FieldLabel htmlFor="cpg-type" label="Component type" />
            <CustomSelect
              id="cpg-type"
              value={fields.componentType}
              options={COMPONENT_TYPES.map(t => ({ value: t.value, label: t.label }))}
              onChange={v => onField('componentType', v)}
              placeholder="Select a type…"
            />
          </div>
          <div className="cpg-field">
            <FieldLabel htmlFor="cpg-framework" label="Framework" />
            <CustomSelect
              id="cpg-framework"
              value={fields.framework}
              options={FRAMEWORKS.map(f => ({ value: f.value, label: f.label }))}
              onChange={v => onField('framework', v)}
              placeholder="Select a framework…"
            />
          </div>
        </div>

        <div className="cpg-field">
          <FieldLabel htmlFor="cpg-styling" label="Styling approach" />
          <CustomSelect
            id="cpg-styling"
            value={fields.styling}
            options={STYLING_APPROACHES.map(s => ({ value: s.value, label: s.label }))}
            onChange={v => onField('styling', v)}
            placeholder="Select a styling approach…"
          />
        </div>
      </CollapsibleSection>

      {/* ── 2. Design direction ──────────────────────────────────────── */}
      <CollapsibleSection label="Design direction" num={2} open={openSections[2]} onToggle={() => onToggleSection(2)}>
        <div className="cpg-field-row">
          <div className="cpg-field">
            <FieldLabel htmlFor="cpg-visual" label="Visual style" />
            <CustomSelect
              id="cpg-visual"
              value={fields.visualStyle}
              options={VISUAL_STYLES.map(v => ({ value: v.value, label: v.label }))}
              onChange={v => onField('visualStyle', v)}
              placeholder="Select a visual style…"
            />
          </div>
          <div className="cpg-field">
            <FieldLabel htmlFor="cpg-responsive" label="Responsive behavior" />
            <CustomSelect
              id="cpg-responsive"
              value={fields.responsive}
              options={RESPONSIVE_MODES.map(r => ({ value: r.value, label: r.label }))}
              onChange={v => onField('responsive', v)}
              placeholder="Select an approach…"
            />
          </div>
        </div>

        <div className="cpg-field">
          <FieldLabel htmlFor="cpg-design-notes" label="Design notes" hint="tokens, brand, references" />
          <textarea
            id="cpg-design-notes"
            className="cpg-textarea"
            placeholder="Use our existing design tokens. Should feel like Stripe's pricing page."
            rows={3}
            value={fields.designNotes}
            onChange={e => onField('designNotes', e.target.value)}
          />
        </div>

        <div className="cpg-field">
          <FieldLabel htmlFor="cpg-layout-notes" label="Layout notes" hint="optional" />
          <textarea
            id="cpg-layout-notes"
            className="cpg-textarea"
            placeholder="Three columns on desktop, centered content, generous spacing."
            rows={2}
            value={fields.layoutNotes}
            onChange={e => onField('layoutNotes', e.target.value)}
          />
        </div>
      </CollapsibleSection>

      {/* ── 3. Behavior & states ─────────────────────────────────────── */}
      <CollapsibleSection label="Behavior & states" num={3} open={openSections[3]} onToggle={() => onToggleSection(3)}>
        <div className="cpg-field">
          <p className="cpg-label">Interactive states</p>
          <ChipGroup
            id="cpg-states"
            ariaLabel="Interactive states"
            options={STATE_OPTIONS}
            selected={fields.states}
            onToggle={onToggleState}
          />
        </div>

        <div className="cpg-field">
          <FieldLabel htmlFor="cpg-interactions" label="Interaction behavior" hint="optional" />
          <textarea
            id="cpg-interactions"
            className="cpg-textarea"
            placeholder="Clicking the card expands details. Submitting shows a spinner then a success toast."
            rows={3}
            value={fields.interactions}
            onChange={e => onField('interactions', e.target.value)}
          />
        </div>

        <div className="cpg-field">
          <p className="cpg-label">Accessibility requirements</p>
          <ChipGroup
            id="cpg-a11y"
            ariaLabel="Accessibility requirements"
            options={A11Y_OPTIONS}
            selected={fields.a11y}
            onToggle={onToggleA11y}
          />
        </div>
      </CollapsibleSection>

      {/* ── 4. Avoid & context ───────────────────────────────────────── */}
      <CollapsibleSection label="Avoid & context" num={4} open={openSections[4]} onToggle={() => onToggleSection(4)}>
        <div className="cpg-field">
          <FieldLabel htmlFor="cpg-avoid" label="Things to avoid" hint="optional" />
          <textarea
            id="cpg-avoid"
            className="cpg-textarea"
            placeholder="Don't use any UI libraries. Don't invent new design tokens. Don't add extra props not requested."
            rows={3}
            value={fields.avoid}
            onChange={e => onField('avoid', e.target.value)}
          />
        </div>

        <div className="cpg-field">
          <FieldLabel htmlFor="cpg-context" label="Extra context" hint="optional" />
          <textarea
            id="cpg-context"
            className="cpg-textarea"
            placeholder="This will be used inside a dashboard sidebar. Data comes from an existing API."
            rows={3}
            value={fields.extraContext}
            onChange={e => onField('extraContext', e.target.value)}
          />
        </div>
      </CollapsibleSection>

      <div className="cpg-form-footer">
        <button type="button" className="cpg-reset-btn" onClick={onReset}>
          Clear all fields
        </button>
      </div>

    </div>
  );
}
