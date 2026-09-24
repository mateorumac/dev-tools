import { type GeneratedAsset, type SourceMode } from './logic';
import type { GenerationState } from './useFaviconGenerator';

interface PreviewGridProps {
  assets: GeneratedAsset[];
  generationState: GenerationState;
  hasSource: boolean;
  mode: SourceMode;
}

const EMPTY_MESSAGE: Record<SourceMode, string> = {
  upload: 'Upload an image to see your favicon at every size.',
  letters: 'Type one or two letters to see your favicon at every size.',
  emoji: 'Pick an emoji to see your favicon at every size.',
};

export function PreviewGrid({ assets, generationState, hasSource, mode }: PreviewGridProps) {
  const pngs = assets.filter(a => a.kind === 'png');

  return (
    <section className="fg-panel" aria-labelledby="fg-preview-title">
      <div className="fg-panel__header">
        <h2 className="fg-panel__title" id="fg-preview-title">Preview</h2>
        <span className="fg-panel__status" aria-live="polite">
          {generationState === 'generating' && 'Generating…'}
          {generationState === 'done' && `${assets.length} files ready`}
        </span>
      </div>

      {!hasSource ? (
        <div className="fg-preview-empty">
          <span aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5"/>
              <polygon points="12 7 13.5 10.2 17 10.7 14.5 13.1 15.1 16.5 12 14.9 8.9 16.5 9.5 13.1 7 10.7 10.5 10.2 12 7" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </span>
          <p>{EMPTY_MESSAGE[mode]}</p>
        </div>
      ) : (
        <ul className="fg-preview-grid" aria-busy={generationState === 'generating'}>
          {pngs.map(asset => (
            <li key={asset.filename} className="fg-preview-cell">
              <div className="fg-preview-cell__frame">
                <img
                  src={asset.url}
                  alt={`${asset.label} preview — ${asset.purpose}`}
                  width={Math.min(asset.size ?? 64, 96)}
                  height={Math.min(asset.size ?? 64, 96)}
                  style={{ imageRendering: (asset.size ?? 0) <= 48 ? 'pixelated' : 'auto' }}
                />
              </div>
              <span className="fg-preview-cell__label">{asset.label}</span>
              <span className="fg-preview-cell__purpose">{asset.purpose}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
