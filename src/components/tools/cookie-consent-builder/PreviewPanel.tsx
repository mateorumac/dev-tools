import type { PreviewState } from './templates';
import type { PreviewViewport } from './useCookieConsent';

interface PreviewPanelProps {
  srcdoc: string;
  state: PreviewState;
  viewport: PreviewViewport;
  fabEnabled: boolean;
  previewKey: number;
  onState: (state: PreviewState) => void;
  onViewport: (viewport: PreviewViewport) => void;
  onRestart: () => void;
}

const STATE_TABS: { id: PreviewState; label: string }[] = [
  { id: 'banner', label: 'Banner' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'fab', label: 'Floating button' },
];

export function PreviewPanel({
  srcdoc, state, viewport, fabEnabled, previewKey, onState, onViewport, onRestart,
}: PreviewPanelProps) {
  return (
    <div className="ccb-card ccb-preview">
      <div className="ccb-card__head">
        <div className="ccb-tabs" role="tablist" aria-label="Preview state">
          {STATE_TABS.map(tab => {
            const disabled = tab.id === 'fab' && !fabEnabled;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={state === tab.id}
                className={`ccb-tab${state === tab.id ? ' ccb-tab--active' : ''}`}
                disabled={disabled}
                title={disabled ? 'Enable the floating button first' : undefined}
                onClick={() => onState(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="ccb-preview__controls">
          <div className="ccb-viewport" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`ccb-viewport__btn${viewport === 'desktop' ? ' ccb-viewport__btn--active' : ''}`}
              aria-label="Desktop preview"
              aria-pressed={viewport === 'desktop'}
              onClick={() => onViewport('desktop')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="2" y="4" width="20" height="13" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                <path d="M8 21h8M12 17v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              </svg>
            </button>
            <button
              type="button"
              className={`ccb-viewport__btn${viewport === 'mobile' ? ' ccb-viewport__btn--active' : ''}`}
              aria-label="Mobile preview"
              aria-pressed={viewport === 'mobile'}
              onClick={() => onViewport('mobile')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="7" y="2" width="10" height="20" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                <path d="M11 18h2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          <button type="button" className="ccb-preview__restart" onClick={onRestart} title="Restart preview">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Restart
          </button>
        </div>
      </div>

      <div className={`ccb-preview__stage${viewport === 'mobile' ? ' ccb-preview__stage--mobile' : ''}`}>
        <div className="ccb-preview__chrome" aria-hidden="true">
          <span /><span /><span />
        </div>
        <iframe
          key={`${previewKey}-${state}-${viewport}`}
          className="ccb-preview__frame"
          title="Live preview of your cookie consent banner (runs the actual generated code)"
          sandbox="allow-scripts"
          srcDoc={srcdoc}
        />
      </div>

      <p className="ccb-preview__note">
        This preview runs the exact <code>cookie-consent.js</code> you'll download.
        Storage is sandboxed, so "Restart" always starts unconsented.
      </p>
    </div>
  );
}
