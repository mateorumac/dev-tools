// logic.ts — pure, framework-agnostic transforms for SEO Package Generator
// Input: SeoFields. Output: generated HTML tag strings + validation state.

export type SchemaType =
  | 'WebPage'
  | 'Article'
  | 'Product'
  | 'Organization'
  | 'LocalBusiness'
  | 'SoftwareApplication'
  | 'FAQPage'
  | 'BreadcrumbList';

export interface FaqItem {
  q: string;
  a: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface SeoFields {
  // Page essentials
  title: string;
  description: string;
  url: string;
  siteName: string;
  // Social / OG
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogType: 'website' | 'article' | 'product';
  twitterCard: 'summary' | 'summary_large_image';
  twitterHandle: string;
  // Advanced
  noindex: boolean;
  nofollow: boolean;
  locale: string;
  // Favicon & manifest
  faviconUrl: string;
  appleTouchIcon: string;
  webManifest: string;
  themeColor: string;
  colorScheme: string;
  // Structured data
  schemaType: SchemaType;
  // Article
  articleAuthor: string;
  articlePublishedTime: string;
  articleModifiedTime: string;
  articleSection: string;
  // Product
  productPrice: string;
  productCurrency: string;
  productAvailability: string;
  productBrand: string;
  // Organization / LocalBusiness
  orgLogo: string;
  orgPhone: string;
  orgStreetAddress: string;
  orgAddressLocality: string;
  orgAddressRegion: string;
  orgPostalCode: string;
  orgAddressCountry: string;
  // SoftwareApplication
  appCategory: string;
  appOperatingSystem: string;
  // FAQPage / BreadcrumbList
  faqItems: FaqItem[];
  breadcrumbItems: BreadcrumbItem[];
}

export interface SeoCheck {
  id: string;
  label: string;
  hint: string;
  status: 'pass' | 'warn' | 'fail';
  /** Form field id to focus when the user clicks this check, if actionable */
  fieldId?: string;
}

export interface SeoScore {
  score: number;
  total: number;
  checks: SeoCheck[];
}

export function seoHealthLabel(percentage: number): string {
  if (percentage >= 85) return 'Excellent';
  if (percentage >= 50) return 'Good';
  return 'Needs work';
}

export type CharStatus = 'empty' | 'good' | 'warn';

export function titleStatus(title: string): CharStatus {
  if (!title) return 'empty';
  const len = title.length;
  return len >= 30 && len <= 60 ? 'good' : 'warn';
}

export function descriptionStatus(desc: string): CharStatus {
  if (!desc) return 'empty';
  const len = desc.length;
  return len >= 70 && len <= 160 ? 'good' : 'warn';
}

export function isAbsoluteUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function generateMeta(f: SeoFields): string {
  const lines: string[] = [];
  if (f.title) lines.push(`  <title>${esc(f.title)}</title>`);
  if (f.description) lines.push(`  <meta name="description" content="${esc(f.description)}">`);
  if (f.url && isAbsoluteUrl(f.url)) lines.push(`  <link rel="canonical" href="${esc(f.url)}">`);
  const robots = [f.noindex ? 'noindex' : 'index', f.nofollow ? 'nofollow' : 'follow'].join(', ');
  lines.push(`  <meta name="robots" content="${robots}">`);
  if (f.locale) lines.push(`  <meta http-equiv="content-language" content="${esc(f.locale)}">`);
  if (f.faviconUrl) lines.push(`  <link rel="icon" href="${esc(f.faviconUrl)}">`);
  if (f.appleTouchIcon) lines.push(`  <link rel="apple-touch-icon" href="${esc(f.appleTouchIcon)}">`);
  if (f.webManifest) lines.push(`  <link rel="manifest" href="${esc(f.webManifest)}">`);
  if (f.themeColor) lines.push(`  <meta name="theme-color" content="${esc(f.themeColor)}">`);
  if (f.colorScheme) lines.push(`  <meta name="color-scheme" content="${esc(f.colorScheme)}">`);
  return lines.join('\n');
}

export function generateOpenGraph(f: SeoFields): string {
  const lines: string[] = [];
  if (f.title) lines.push(`  <meta property="og:title" content="${esc(f.title)}">`);
  if (f.description) lines.push(`  <meta property="og:description" content="${esc(f.description)}">`);
  if (f.url && isAbsoluteUrl(f.url)) lines.push(`  <meta property="og:url" content="${esc(f.url)}">`);
  if (f.siteName) lines.push(`  <meta property="og:site_name" content="${esc(f.siteName)}">`);
  lines.push(`  <meta property="og:type" content="${f.ogType}">`);
  if (f.ogImage && isAbsoluteUrl(f.ogImage)) {
    lines.push(`  <meta property="og:image" content="${esc(f.ogImage)}">`);
    if (f.ogImageAlt) lines.push(`  <meta property="og:image:alt" content="${esc(f.ogImageAlt)}">`);
    if (f.ogImageWidth) lines.push(`  <meta property="og:image:width" content="${esc(f.ogImageWidth)}">`);
    if (f.ogImageHeight) lines.push(`  <meta property="og:image:height" content="${esc(f.ogImageHeight)}">`);
  }
  if (f.locale) {
    const ogLocale = f.locale.replace('-', '_');
    lines.push(`  <meta property="og:locale" content="${esc(ogLocale)}">`);
  }
  if (f.ogType === 'article' || f.schemaType === 'Article') {
    if (f.articleAuthor) lines.push(`  <meta property="article:author" content="${esc(f.articleAuthor)}">`);
    if (f.articlePublishedTime) lines.push(`  <meta property="article:published_time" content="${esc(f.articlePublishedTime)}">`);
    if (f.articleModifiedTime) lines.push(`  <meta property="article:modified_time" content="${esc(f.articleModifiedTime)}">`);
    if (f.articleSection) lines.push(`  <meta property="article:section" content="${esc(f.articleSection)}">`);
  }
  return lines.join('\n');
}

export function generateTwitter(f: SeoFields): string {
  const lines: string[] = [];
  lines.push(`  <meta name="twitter:card" content="${f.twitterCard}">`);
  if (f.title) lines.push(`  <meta name="twitter:title" content="${esc(f.title)}">`);
  if (f.description) lines.push(`  <meta name="twitter:description" content="${esc(f.description)}">`);
  if (f.ogImage && isAbsoluteUrl(f.ogImage)) {
    lines.push(`  <meta name="twitter:image" content="${esc(f.ogImage)}">`);
    if (f.ogImageAlt) lines.push(`  <meta name="twitter:image:alt" content="${esc(f.ogImageAlt)}">`);
  }
  if (f.twitterHandle) {
    const handle = f.twitterHandle.startsWith('@') ? f.twitterHandle : `@${f.twitterHandle}`;
    lines.push(`  <meta name="twitter:site" content="${esc(handle)}">`);
  }
  return lines.join('\n');
}

function schemaBase(f: SeoFields): Record<string, unknown> {
  const schema: Record<string, unknown> = { '@context': 'https://schema.org' };
  if (f.title) schema.name = f.title;
  if (f.description) schema.description = f.description;
  if (f.url && isAbsoluteUrl(f.url)) schema.url = f.url;
  return schema;
}

function buildSchema(f: SeoFields): Record<string, unknown> {
  const schema = schemaBase(f);

  switch (f.schemaType) {
    case 'Article': {
      schema['@type'] = 'Article';
      if (f.articleAuthor) schema.author = { '@type': 'Person', name: f.articleAuthor };
      if (f.articlePublishedTime) schema.datePublished = f.articlePublishedTime;
      if (f.articleModifiedTime) schema.dateModified = f.articleModifiedTime;
      if (f.articleSection) schema.articleSection = f.articleSection;
      if (f.ogImage && isAbsoluteUrl(f.ogImage)) schema.image = f.ogImage;
      if (f.siteName) schema.publisher = { '@type': 'Organization', name: f.siteName };
      break;
    }
    case 'Product': {
      schema['@type'] = 'Product';
      if (f.productBrand) schema.brand = { '@type': 'Brand', name: f.productBrand };
      if (f.ogImage && isAbsoluteUrl(f.ogImage)) schema.image = f.ogImage;
      if (f.productPrice) {
        schema.offers = {
          '@type': 'Offer',
          price: f.productPrice,
          ...(f.productCurrency ? { priceCurrency: f.productCurrency } : {}),
          ...(f.productAvailability ? { availability: `https://schema.org/${f.productAvailability}` } : {}),
        };
      }
      break;
    }
    case 'Organization': {
      schema['@type'] = 'Organization';
      if (f.orgLogo && isAbsoluteUrl(f.orgLogo)) schema.logo = f.orgLogo;
      if (f.orgPhone) schema.telephone = f.orgPhone;
      break;
    }
    case 'LocalBusiness': {
      schema['@type'] = 'LocalBusiness';
      if (f.orgLogo && isAbsoluteUrl(f.orgLogo)) schema.image = f.orgLogo;
      if (f.orgPhone) schema.telephone = f.orgPhone;
      const hasAddress = f.orgStreetAddress || f.orgAddressLocality || f.orgAddressRegion || f.orgPostalCode || f.orgAddressCountry;
      if (hasAddress) {
        schema.address = {
          '@type': 'PostalAddress',
          ...(f.orgStreetAddress ? { streetAddress: f.orgStreetAddress } : {}),
          ...(f.orgAddressLocality ? { addressLocality: f.orgAddressLocality } : {}),
          ...(f.orgAddressRegion ? { addressRegion: f.orgAddressRegion } : {}),
          ...(f.orgPostalCode ? { postalCode: f.orgPostalCode } : {}),
          ...(f.orgAddressCountry ? { addressCountry: f.orgAddressCountry } : {}),
        };
      }
      break;
    }
    case 'SoftwareApplication': {
      schema['@type'] = 'SoftwareApplication';
      if (f.appCategory) schema.applicationCategory = f.appCategory;
      if (f.appOperatingSystem) schema.operatingSystem = f.appOperatingSystem;
      if (f.productPrice) {
        schema.offers = {
          '@type': 'Offer',
          price: f.productPrice,
          ...(f.productCurrency ? { priceCurrency: f.productCurrency } : {}),
        };
      }
      break;
    }
    case 'FAQPage': {
      schema['@type'] = 'FAQPage';
      const items = f.faqItems.filter(item => item.q && item.a);
      if (items.length) {
        schema.mainEntity = items.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        }));
      }
      break;
    }
    case 'BreadcrumbList': {
      schema['@type'] = 'BreadcrumbList';
      const items = f.breadcrumbItems.filter(item => item.name && item.url);
      if (items.length) {
        schema.itemListElement = items.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: item.name,
          item: item.url,
        }));
      }
      break;
    }
    case 'WebPage':
    default: {
      schema['@type'] = 'WebPage';
      if (f.siteName) schema.isPartOf = { '@type': 'WebSite', name: f.siteName };
      break;
    }
  }

  return schema;
}

export function generateJsonLd(f: SeoFields): string {
  const schema = buildSchema(f);
  // Escape '<' as its JSON unicode-escape so user input like `</script><script>...`
  // can't terminate the ld+json block early and inject a live <script> tag when this
  // snippet gets pasted into a real page. < round-trips to '<' for any JSON
  // parser, so the schema's meaning is unchanged — only its raw HTML text is safe.
  const json = JSON.stringify(schema, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/\n/g, '\n  ');
  return `  <script type="application/ld+json">\n  ${json}\n  </script>`;
}

export function generateAll(f: SeoFields): string {
  return [
    '<!-- Meta -->',
    generateMeta(f),
    '',
    '<!-- Open Graph -->',
    generateOpenGraph(f),
    '',
    '<!-- Twitter / X -->',
    generateTwitter(f),
    '',
    '<!-- Structured Data -->',
    generateJsonLd(f),
  ].join('\n');
}

// Fields recommended per schema type, used by computeScore to flag gaps.
const SCHEMA_RECOMMENDED_FIELDS: Record<SchemaType, { fieldId: string; label: string; filled: (f: SeoFields) => boolean }[]> = {
  WebPage: [],
  Article: [
    { fieldId: 'sp-article-author', label: 'Article author', filled: f => Boolean(f.articleAuthor) },
    { fieldId: 'sp-article-published', label: 'Published date', filled: f => Boolean(f.articlePublishedTime) },
  ],
  Product: [
    { fieldId: 'sp-product-price', label: 'Product price', filled: f => Boolean(f.productPrice) },
  ],
  Organization: [
    { fieldId: 'sp-org-logo', label: 'Organization logo', filled: f => Boolean(f.orgLogo) },
  ],
  LocalBusiness: [
    { fieldId: 'sp-org-street', label: 'Business address', filled: f => Boolean(f.orgStreetAddress) },
    { fieldId: 'sp-org-phone', label: 'Business phone', filled: f => Boolean(f.orgPhone) },
  ],
  SoftwareApplication: [
    { fieldId: 'sp-app-category', label: 'Application category', filled: f => Boolean(f.appCategory) },
  ],
  FAQPage: [
    { fieldId: 'sp-faq-items', label: 'At least one FAQ item', filled: f => f.faqItems.some(i => i.q && i.a) },
  ],
  BreadcrumbList: [
    { fieldId: 'sp-breadcrumb-items', label: 'At least one breadcrumb item', filled: f => f.breadcrumbItems.some(i => i.name && i.url) },
  ],
};

export function computeScore(f: SeoFields): SeoScore {
  const titleSt = titleStatus(f.title);
  const descSt  = descriptionStatus(f.description);

  const checks: SeoCheck[] = [
    {
      id: 'title',
      label: 'Page title',
      hint: titleSt === 'warn' ? (f.title.length < 30 ? 'Too short' : 'Too long') : '',
      status: titleSt === 'good' ? 'pass' : f.title ? 'warn' : 'fail',
      fieldId: 'sp-title',
    },
    {
      id: 'description',
      label: 'Meta description',
      hint: descSt === 'warn' ? (f.description.length < 70 ? 'Too short' : 'Too long') : 'Missing meta description',
      status: descSt === 'good' ? 'pass' : f.description ? 'warn' : 'fail',
      fieldId: 'sp-desc',
    },
    {
      id: 'url',
      label: 'Canonical URL',
      hint: f.url && !isAbsoluteUrl(f.url) ? 'Should be an absolute https:// URL' : '',
      status: isAbsoluteUrl(f.url) ? 'pass' : f.url ? 'warn' : 'fail',
      fieldId: 'sp-url',
    },
    {
      id: 'og-image',
      label: 'Social image',
      hint: f.ogImage && !isAbsoluteUrl(f.ogImage) ? 'Should be an absolute https:// URL' : 'Missing OG image',
      status: isAbsoluteUrl(f.ogImage) ? 'pass' : f.ogImage ? 'warn' : 'fail',
      fieldId: 'sp-og-image',
    },
    {
      id: 'site-name',
      label: 'Site name',
      hint: '',
      status: f.siteName ? 'pass' : 'fail',
      fieldId: 'sp-site-name',
    },
    {
      id: 'twitter',
      label: 'Twitter handle',
      hint: '',
      status: f.twitterHandle ? 'pass' : 'fail',
      fieldId: 'sp-twitter',
    },
  ];

  for (const rec of SCHEMA_RECOMMENDED_FIELDS[f.schemaType]) {
    checks.push({
      id: `schema-${rec.fieldId}`,
      label: rec.label,
      hint: `Recommended for ${f.schemaType} schema`,
      status: rec.filled(f) ? 'pass' : 'fail',
      fieldId: rec.fieldId,
    });
  }

  const score = checks.filter(c => c.status === 'pass').length;
  return { score, total: checks.length, checks };
}

// Helpers for SERP preview rendering
export function serpTitle(title: string): string {
  return title.length > 60 ? `${title.slice(0, 57)}…` : title;
}

export function serpDesc(desc: string): string {
  return desc.length > 155 ? `${desc.slice(0, 152)}…` : desc;
}

export function serpUrl(url: string, siteName: string): string {
  if (!url) return siteName || 'yourdomain.com';
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/$/, '');
    return u.hostname + (path || '');
  } catch {
    return url;
  }
}
