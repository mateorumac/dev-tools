import type { SeoFields } from './logic';
import { serpTitle, serpDesc, serpUrl } from './logic';
import type { PreviewTab } from './useSeoPackage';

interface Props {
  fields: SeoFields;
  activeTab: PreviewTab;
  onTab: (tab: PreviewTab) => void;
  hasContent: boolean;
}

const TABS: { id: PreviewTab; label: string }[] = [
  { id: 'google', label: 'Google' },
  { id: 'social', label: 'Social' },
  { id: 'twitter', label: 'Twitter / X' },
];

// Placeholder values for empty-state rendering
const PH = {
  title: 'Your Page Title',
  desc: 'A clear, compelling description of this page will appear here in search results.',
  url: 'yourdomain.com/page',
  siteName: 'Your Site',
};

function GooglePreview({ fields, hasContent }: { fields: SeoFields; hasContent: boolean }) {
  const title = fields.title ? serpTitle(fields.title) : PH.title;
  const desc = fields.description ? serpDesc(fields.description) : PH.desc;
  const url = serpUrl(fields.url, fields.siteName) || PH.url;
  const isEmpty = !hasContent;

  return (
    <div className={`sp-serp${isEmpty ? ' sp-serp--empty' : ''}`} aria-label="Google search result preview">
      {/* Favicon + URL breadcrumb */}
      <div className="sp-serp__url-row">
        <div className="sp-serp__favicon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="currentColor" strokeWidth="1.5"/>
          </svg>
        </div>
        <div className="sp-serp__url-text">
          <span className="sp-serp__site">{fields.siteName || PH.siteName}</span>
          <span className="sp-serp__breadcrumb">{url}</span>
        </div>
        <svg className="sp-serp__dots" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>
        </svg>
      </div>

      {/* Title */}
      <p className="sp-serp__title">{title}</p>

      {/* Date stub + description */}
      <p className="sp-serp__desc">
        {desc}
      </p>
    </div>
  );
}

function SocialPreview({ fields, hasContent }: { fields: SeoFields; hasContent: boolean }) {
  const title = fields.title || PH.title;
  const desc = fields.description ? serpDesc(fields.description) : PH.desc;
  const domain = fields.url ? (() => {
    try { return new URL(fields.url).hostname; } catch { return fields.url; }
  })() : 'yourdomain.com';
  const isEmpty = !hasContent;
  const hasImage = fields.ogImage && fields.ogImage.startsWith('http');

  return (
    <div className={`sp-og-card${isEmpty ? ' sp-og-card--empty' : ''}`} aria-label="Social / Open Graph preview">
      {/* Image */}
      <div className="sp-og-card__image">
        {hasImage ? (
          <img
            src={fields.ogImage}
            alt="OG preview"
            className="sp-og-card__img"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className="sp-og-card__img-placeholder" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
              <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {isEmpty && <span className="sp-og-card__img-label">Social image appears here</span>}
          </div>
        )}
      </div>
      {/* Body */}
      <div className="sp-og-card__body">
        <p className="sp-og-card__domain">{domain.toUpperCase()}</p>
        <p className="sp-og-card__title">{title}</p>
        <p className="sp-og-card__desc">{desc}</p>
      </div>
    </div>
  );
}

function TwitterPreview({ fields, hasContent }: { fields: SeoFields; hasContent: boolean }) {
  const title = fields.title || PH.title;
  const desc = fields.description ? serpDesc(fields.description) : PH.desc;
  const domain = fields.url ? (() => {
    try { return new URL(fields.url).hostname; } catch { return fields.url; }
  })() : 'yourdomain.com';
  const isEmpty = !hasContent;
  const hasImage = fields.ogImage && fields.ogImage.startsWith('http');
  const isLarge = fields.twitterCard === 'summary_large_image';

  return (
    <div
      className={`sp-tw-card${isLarge ? ' sp-tw-card--large' : ''}${isEmpty ? ' sp-tw-card--empty' : ''}`}
      aria-label="Twitter / X card preview"
    >
      {isLarge ? (
        <>
          <div className="sp-tw-card__image sp-tw-card__image--large">
            {hasImage ? (
              <img src={fields.ogImage} alt="Twitter card preview" className="sp-tw-card__img" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
            ) : (
              <div className="sp-og-card__img-placeholder" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                  <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {isEmpty && <span className="sp-og-card__img-label">Social image appears here</span>}
              </div>
            )}
          </div>
          <div className="sp-tw-card__body">
            <p className="sp-tw-card__title">{title}</p>
            <p className="sp-tw-card__desc">{desc}</p>
            <p className="sp-tw-card__domain">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              {domain}
            </p>
          </div>
        </>
      ) : (
        <div className="sp-tw-card__summary">
          <div className="sp-tw-card__summary-image">
            {hasImage ? (
              <img src={fields.ogImage} alt="" className="sp-tw-card__img" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
          <div className="sp-tw-card__body">
            <p className="sp-tw-card__title">{title}</p>
            <p className="sp-tw-card__desc">{desc}</p>
            <p className="sp-tw-card__domain">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              {domain}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function PreviewCard({ fields, activeTab, onTab, hasContent }: Props) {
  return (
    <div className="sp-card sp-preview-card">
      {/* Header with tabs */}
      <div className="sp-card__head">
        <div className="sp-tabs" role="tablist" aria-label="Preview tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`sp-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`sp-tabpanel-${tab.id}`}
              className={`sp-tab${activeTab === tab.id ? ' sp-tab--active' : ''}`}
              onClick={() => onTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab panels */}
      <div className="sp-card__body">
        <div
          role="tabpanel"
          id={`sp-tabpanel-google`}
          aria-labelledby="sp-tab-google"
          hidden={activeTab !== 'google'}
        >
          <GooglePreview fields={fields} hasContent={hasContent} />
        </div>
        <div
          role="tabpanel"
          id={`sp-tabpanel-social`}
          aria-labelledby="sp-tab-social"
          hidden={activeTab !== 'social'}
        >
          <SocialPreview fields={fields} hasContent={hasContent} />
        </div>
        <div
          role="tabpanel"
          id={`sp-tabpanel-twitter`}
          aria-labelledby="sp-tab-twitter"
          hidden={activeTab !== 'twitter'}
        >
          <TwitterPreview fields={fields} hasContent={hasContent} />
        </div>
      </div>
    </div>
  );
}
