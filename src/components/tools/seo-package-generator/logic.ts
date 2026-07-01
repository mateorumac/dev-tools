// logic.ts — pure, framework-agnostic transforms for SEO Package Generator
// Input: SeoFields. Output: generated HTML tag strings + validation state.

export interface SeoFields {
  // Page essentials
  title: string;
  description: string;
  url: string;
  siteName: string;
  // Social / OG
  ogImage: string;
  ogType: 'website' | 'article' | 'product';
  twitterCard: 'summary' | 'summary_large_image';
  twitterHandle: string;
  // Advanced
  noindex: boolean;
  nofollow: boolean;
  locale: string;
}

export interface SeoCheck {
  id: string;
  label: string;
  hint: string;
  status: 'pass' | 'warn' | 'fail';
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
  return lines.join('\n');
}

export function generateOpenGraph(f: SeoFields): string {
  const lines: string[] = [];
  if (f.title) lines.push(`  <meta property="og:title" content="${esc(f.title)}">`);
  if (f.description) lines.push(`  <meta property="og:description" content="${esc(f.description)}">`);
  if (f.url && isAbsoluteUrl(f.url)) lines.push(`  <meta property="og:url" content="${esc(f.url)}">`);
  if (f.siteName) lines.push(`  <meta property="og:site_name" content="${esc(f.siteName)}">`);
  lines.push(`  <meta property="og:type" content="${f.ogType}">`);
  if (f.ogImage && isAbsoluteUrl(f.ogImage)) lines.push(`  <meta property="og:image" content="${esc(f.ogImage)}">`);
  if (f.locale) {
    const ogLocale = f.locale.replace('-', '_');
    lines.push(`  <meta property="og:locale" content="${esc(ogLocale)}">`);
  }
  return lines.join('\n');
}

export function generateTwitter(f: SeoFields): string {
  const lines: string[] = [];
  lines.push(`  <meta name="twitter:card" content="${f.twitterCard}">`);
  if (f.title) lines.push(`  <meta name="twitter:title" content="${esc(f.title)}">`);
  if (f.description) lines.push(`  <meta name="twitter:description" content="${esc(f.description)}">`);
  if (f.ogImage && isAbsoluteUrl(f.ogImage)) lines.push(`  <meta name="twitter:image" content="${esc(f.ogImage)}">`);
  if (f.twitterHandle) {
    const handle = f.twitterHandle.startsWith('@') ? f.twitterHandle : `@${f.twitterHandle}`;
    lines.push(`  <meta name="twitter:site" content="${esc(handle)}">`);
  }
  return lines.join('\n');
}

export function generateJsonLd(f: SeoFields): string {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
  };
  if (f.title) schema.name = f.title;
  if (f.description) schema.description = f.description;
  if (f.url && isAbsoluteUrl(f.url)) schema.url = f.url;
  if (f.siteName) schema.isPartOf = { '@type': 'WebSite', name: f.siteName };
  const json = JSON.stringify(schema, null, 2).replace(/\n/g, '\n  ');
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

export function computeScore(f: SeoFields): SeoScore {
  const titleSt = titleStatus(f.title);
  const descSt  = descriptionStatus(f.description);

  const checks: SeoCheck[] = [
    {
      id: 'title',
      label: 'Page title',
      hint: titleSt === 'warn' ? (f.title.length < 30 ? 'Too short' : 'Too long') : '',
      status: titleSt === 'good' ? 'pass' : f.title ? 'warn' : 'fail',
    },
    {
      id: 'description',
      label: 'Meta description',
      hint: descSt === 'warn' ? (f.description.length < 70 ? 'Too short' : 'Too long') : '',
      status: descSt === 'good' ? 'pass' : f.description ? 'warn' : 'fail',
    },
    {
      id: 'url',
      label: 'Canonical URL',
      hint: f.url && !isAbsoluteUrl(f.url) ? 'Needs https://' : '',
      status: isAbsoluteUrl(f.url) ? 'pass' : f.url ? 'warn' : 'fail',
    },
    {
      id: 'og-image',
      label: 'Social image',
      hint: f.ogImage && !isAbsoluteUrl(f.ogImage) ? 'Needs https://' : '',
      status: isAbsoluteUrl(f.ogImage) ? 'pass' : f.ogImage ? 'warn' : 'fail',
    },
    {
      id: 'site-name',
      label: 'Site name',
      hint: '',
      status: f.siteName ? 'pass' : 'fail',
    },
    {
      id: 'twitter',
      label: 'Twitter handle',
      hint: '',
      status: f.twitterHandle ? 'pass' : 'fail',
    },
  ];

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
