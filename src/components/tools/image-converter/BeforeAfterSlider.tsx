import { useState, useId } from 'react';

interface Props {
  before: string;   // original image URL
  after: string;    // converted image URL
  beforeLabel?: string;
  afterLabel?: string;
}

// Side-by-side Before/After image comparison slider.
// Uses an invisible range input for full keyboard and pointer accessibility.
// The slider position controls a clip-path on the "before" layer.
//
// Architecture note: the slider position is intentionally kept as local state
// so the parent (PreviewPanel) stays simple. If we need to sync position
// across multiple instances later, lift state to the parent.
export function BeforeAfterSlider({
  before,
  after,
  beforeLabel = 'Original',
  afterLabel = 'Converted',
}: Props) {
  const [position, setPosition] = useState(50); // 0–100
  const sliderId = useId();

  return (
    <div className="ic-ba">
      {/* After image — always full width beneath the before overlay */}
      <img
        src={after}
        alt={afterLabel}
        className="ic-ba__img ic-ba__img--after"
        draggable={false}
      />

      {/* Before image — clipped on the right side by the slider position */}
      <div
        className="ic-ba__before-wrap"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={before}
          alt={beforeLabel}
          className="ic-ba__img ic-ba__img--before"
          draggable={false}
        />
      </div>

      {/* Divider line + drag handle */}
      <div
        className="ic-ba__divider"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        <div className="ic-ba__handle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 9l-3 3 3 3M19 9l3 3-3 3M3 12h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>

      {/* Corner labels */}
      <span className="ic-ba__label ic-ba__label--before">{beforeLabel}</span>
      <span className="ic-ba__label ic-ba__label--after">{afterLabel}</span>

      {/* Invisible range input — covers the full area for interaction */}
      <input
        id={sliderId}
        type="range"
        className="ic-ba__range"
        min={0}
        max={100}
        value={position}
        onChange={e => setPosition(Number(e.target.value))}
        aria-label={`${beforeLabel} / ${afterLabel} comparison. Drag to compare.`}
      />
    </div>
  );
}
