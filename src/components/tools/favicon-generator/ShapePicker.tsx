import { ICON_SHAPES, type IconShape } from './logic';

interface ShapePickerProps {
  value: IconShape;
  onChange: (shape: IconShape) => void;
}

export function ShapePicker({ value, onChange }: ShapePickerProps) {
  return (
    <div className="fg-field">
      <span className="fg-field__label">Shape</span>
      <div className="fg-shape-group" role="radiogroup" aria-label="Icon shape">
        {ICON_SHAPES.map(s => (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={value === s.value}
            className={`fg-shape-btn${value === s.value ? ' fg-shape-btn--active' : ''}`}
            onClick={() => onChange(s.value)}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
