import { useState } from 'react';
import type { StageBackground } from './logic';

const STAGES: { value: StageBackground; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'transparent', label: 'Transparent' },
];

interface PreviewPanelProps {
  svg: string | null;
  outputSize: { width: number; height: number } | null;
  stage: StageBackground;
  onStageChange: (stage: StageBackground) => void;
  onBrowse: () => void;
  onDropFile: (file: File) => void;
}

export function PreviewPanel({ svg, outputSize, stage, onStageChange, onBrowse, onDropFile }: PreviewPanelProps) {
  const [dragging, setDragging] = useState(false);

  const dragProps = {
    onDragOver: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      setDragging(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      // Ignore leave events fired when moving between child elements
      if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
      setDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) onDropFile(file);
    },
  };

  return (
    <section className="mk-panel" aria-labelledby="mk-preview-title">
      <div className="mk-panel__header">
        <h2 className="mk-panel__title" id="mk-preview-title">Preview</h2>
        <span className="mk-panel__status" aria-live="polite">
          {/* Always rendered so the header's height is identical before and after upload */}
          {outputSize ? `${outputSize.width} × ${outputSize.height} px` : 'No image yet'}
        </span>
      </div>

      <div className="mk-stage-chips" role="radiogroup" aria-label="Preview background">
        {STAGES.map(s => (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={stage === s.value}
            className={`mk-chip${stage === s.value ? ' mk-chip--active' : ''}`}
            onClick={() => onStageChange(s.value)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        className={`mk-stage mk-stage--${stage}${dragging ? ' mk-stage--dragging' : ''}`}
        {...dragProps}
      >
        {svg ? (
          <div
            className="mk-stage__mockup"
            role="img"
            aria-label="Mac window mockup preview"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <button type="button" className="mk-dropzone" onClick={onBrowse}>
            <span className="mk-dropzone__icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 16V4m0 0-4 4m4-4 4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              </svg>
            </span>
            <span className="mk-dropzone__title">Drop a screenshot here, or click to choose</span>
            <span className="mk-dropzone__hint">You can also paste with Ctrl+V / ⌘V · PNG, JPEG, WebP, AVIF, GIF</span>
          </button>
        )}
      </div>

      <p className="mk-field__hint mk-stage-note">
        The preview background is for viewing only. Downloads have a transparent background.
      </p>
    </section>
  );
}
