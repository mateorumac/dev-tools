import { formatFileSize, type GeneratedAsset } from './logic';
import type { GenerationState } from './useFaviconGenerator';

interface OutputPanelProps {
  assets: GeneratedAsset[];
  generationState: GenerationState;
  onDownload: (asset: GeneratedAsset) => void;
  onDownloadZip: () => void;
}

export function OutputPanel({ assets, generationState, onDownload, onDownloadZip }: OutputPanelProps) {
  if (assets.length === 0) return null;

  return (
    <section className="fg-panel" aria-labelledby="fg-output-title">
      <div className="fg-panel__header">
        <h2 className="fg-panel__title" id="fg-output-title">Your favicon package</h2>
        <button
          type="button"
          className="fg-btn fg-btn--primary"
          onClick={onDownloadZip}
          disabled={generationState !== 'done'}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 4v12m0 0-4-4m4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Download ZIP
        </button>
      </div>

      <ul className="fg-output-list">
        {assets.map(asset => (
          <li key={asset.filename} className="fg-output-item">
            <span className="fg-output-item__badge" aria-hidden="true">
              {asset.kind === 'png' ? asset.label : asset.kind.toUpperCase()}
            </span>
            <span className="fg-output-item__name">{asset.filename}</span>
            <span className="fg-output-item__size">{formatFileSize(asset.bytes)}</span>
            <button
              type="button"
              className="fg-btn fg-btn--ghost fg-output-item__dl"
              onClick={() => onDownload(asset)}
              aria-label={`Download ${asset.filename}`}
            >
              Download
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
