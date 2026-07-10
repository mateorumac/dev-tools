import { SIZES, getSize, type SizeId } from './logic';
import type { RenderState } from './useOgImage';

interface PreviewPanelProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  sizeId: SizeId;
  renderState: RenderState;
  onSizeChange: (id: SizeId) => void;
}

export function PreviewPanel({ canvasRef, sizeId, renderState, onSizeChange }: PreviewPanelProps) {
  const size = getSize(sizeId);

  return (
    <section className="og-panel" aria-labelledby="og-preview-title">
      <div className="og-panel__header">
        <h2 className="og-panel__title" id="og-preview-title">Preview</h2>
        <span className="og-panel__status" aria-live="polite">
          {renderState === 'rendering' && 'Rendering…'}
          {renderState === 'done' && `${size.width} × ${size.height} px`}
          {renderState === 'error' && 'Rendering failed'}
        </span>
      </div>

      <div className="og-size-chips" role="radiogroup" aria-label="Image size">
        {SIZES.map(s => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={s.id === sizeId}
            className={`og-chip${s.id === sizeId ? ' og-chip--active' : ''}`}
            onClick={() => onSizeChange(s.id)}
            title={s.hint}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        className="og-preview-frame"
        style={{ aspectRatio: `${size.width} / ${size.height}` }}
      >
        <canvas
          ref={canvasRef}
          className="og-canvas"
          aria-label={`Open Graph image preview, ${size.width} by ${size.height} pixels`}
        />
      </div>
      <p className="og-field__hint">{size.hint}</p>
    </section>
  );
}
