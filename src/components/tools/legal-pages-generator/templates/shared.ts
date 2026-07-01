// templates/shared.ts — pure helpers for document generation
// Input: primitives. Output: Markdown strings and HTML.

export interface DocSection {
  id: string;
  heading: string;
  body: string;
}

export interface DocStats {
  sectionCount: number;
  wordCount: number;
  readingTimeMinutes: number;
}

export interface GeneratedDoc {
  title: string;
  markdown: string;
  sections: DocSection[];
  stats: DocStats;
}

export function computeStats(markdown: string, sections: DocSection[]): DocStats {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return {
    sectionCount: sections.length,
    wordCount: words,
    readingTimeMinutes: Math.max(1, Math.round(words / 200)),
  };
}

// HTML escape — for user values injected into HTML output
export function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Markdown escape — for user values injected into Markdown body
export function mdEsc(str: string): string {
  return str.replace(/([*_`[\]\\<>])/g, '\\$1');
}

// Resolve a user value or fall back to a visible placeholder
export function ph(value: string, placeholder: string): string {
  return value.trim() ? mdEsc(value) : placeholder;
}

// Format ISO date string as human-readable
export function formatDate(dateStr: string): string {
  if (!dateStr) return '[effective date]';
  try {
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

// Named analytics blurbs for sub-processor disclosure
export function analyticsBlurb(analytics: string): string {
  switch (analytics) {
    case 'google':
      return 'Google Analytics (Google LLC), which may set cookies and transfer data to the United States. You can opt out at [tools.google.com/dlpage/gaoptout](https://tools.google.com/dlpage/gaoptout).';
    case 'plausible':
      return 'Plausible Analytics, a privacy-first service that does not set cookies and does not collect personally identifiable information. [plausible.io/privacy](https://plausible.io/privacy)';
    case 'fathom':
      return 'Fathom Analytics, a privacy-first service that does not track you across sites. [usefathom.com/privacy](https://usefathom.com/privacy)';
    case 'other':
      return 'a third-party analytics service. Please review that provider\'s privacy policy for details.';
    default:
      return '';
  }
}

// Named payment processor blurbs for sub-processor disclosure
export function paymentBlurb(processor: string): string {
  switch (processor) {
    case 'stripe':
      return 'Stripe (Stripe, Inc.), a PCI-DSS compliant payment processor. We do not store your full card number. [stripe.com/privacy](https://stripe.com/privacy)';
    case 'paypal':
      return 'PayPal (PayPal Holdings, Inc.). When you pay via PayPal, you are redirected to their platform and subject to their privacy policy. [paypal.com/privacy](https://www.paypal.com/privacy)';
    case 'paddle':
      return 'Paddle (Paddle.com Market Limited), who acts as Merchant of Record for our transactions. [paddle.com/legal/privacy](https://www.paddle.com/legal/privacy)';
    case 'other':
      return 'a third-party payment processor. Please review that provider\'s privacy policy and PCI-DSS compliance status.';
    default:
      return '';
  }
}

// Assemble final Markdown from ordered sections
export function buildMarkdown(
  title: string,
  effectiveDate: string,
  sections: DocSection[],
): string {
  const header = [
    `# ${title}`,
    ``,
    `**Last updated:** ${formatDate(effectiveDate)}`,
    ``,
    `> **Starter template — not legal advice.** This document was generated as a starting point. Review it with a qualified attorney before publishing to ensure it meets your specific legal requirements and jurisdiction.`,
    ``,
    `---`,
    ``,
  ].join('\n');

  const body = sections
    .map(s => `## ${s.heading}\n\n${s.body}`)
    .join('\n\n---\n\n');

  return header + body;
}

// ─── Markdown → HTML ────────────────────────────────────────────────────────

function inlineFormat(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // italic: single * not part of **
    .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
      const safeHref = href.startsWith('http') || href.startsWith('/') ? href : '#';
      return `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
}

export function mdToHtml(md: string): string {
  const lines = md.split('\n');
  const out: string[] = [];
  let inUl = false;
  let pBuffer: string[] = [];

  const flushP = () => {
    if (pBuffer.length) {
      out.push(`<p>${pBuffer.join(' ')}</p>`);
      pBuffer = [];
    }
  };
  const closeUl = () => {
    if (inUl) {
      out.push('</ul>');
      inUl = false;
    }
  };

  for (const line of lines) {
    if (line.startsWith('# ')) {
      flushP(); closeUl();
      out.push(`<h1>${inlineFormat(line.slice(2))}</h1>`);
    } else if (line.startsWith('## ')) {
      flushP(); closeUl();
      out.push(`<h2>${inlineFormat(line.slice(3))}</h2>`);
    } else if (line.startsWith('### ')) {
      flushP(); closeUl();
      out.push(`<h3>${inlineFormat(line.slice(4))}</h3>`);
    } else if (/^[-*] /.test(line)) {
      flushP();
      if (!inUl) { out.push('<ul>'); inUl = true; }
      out.push(`<li>${inlineFormat(line.slice(2))}</li>`);
    } else if (line.startsWith('> ')) {
      flushP(); closeUl();
      out.push(`<blockquote><p>${inlineFormat(line.slice(2))}</p></blockquote>`);
    } else if (/^---+$/.test(line.trim())) {
      flushP(); closeUl();
      out.push('<hr>');
    } else if (line.trim() === '') {
      flushP(); closeUl();
    } else {
      closeUl();
      pBuffer.push(inlineFormat(line));
    }
  }

  flushP();
  closeUl();
  return out.join('\n');
}

export function mdToPlainText(md: string): string {
  return md
    .replace(/^#{1,6} /gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^[-*] /gm, '• ')
    .replace(/^> /gm, '')
    .replace(/^---+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function htmlDocShell(title: string, body: string, businessName: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}${businessName ? ` — ${esc(businessName)}` : ''}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      max-width: 780px;
      margin: 48px auto;
      padding: 0 24px 80px;
      line-height: 1.7;
      color: #1a1a1a;
      font-size: 15px;
    }
    h1 { font-size: 2rem; margin: 0 0 0.5rem; line-height: 1.2; }
    h2 { font-size: 1.2rem; margin: 2.5rem 0 0.75rem; padding-top: 1.5rem; border-top: 1px solid #e5e5e5; font-weight: 600; }
    h3 { font-size: 1rem; margin: 1.5rem 0 0.5rem; font-weight: 600; }
    p { margin: 0.75rem 0; }
    ul, ol { margin: 0.75rem 0; padding-left: 1.5rem; }
    li { margin: 0.4rem 0; }
    a { color: #1d4ed8; }
    blockquote {
      border-left: 4px solid #e5e5e5;
      margin: 1.5rem 0;
      padding: 0.75rem 1rem;
      background: #f9f9f9;
      border-radius: 4px;
      color: #555;
    }
    blockquote p { margin: 0; font-style: italic; font-size: 0.9em; }
    hr { border: none; border-top: 1px solid #e5e5e5; margin: 2rem 0; }
    strong { font-weight: 600; }
  </style>
</head>
<body>
${body}
</body>
</html>`;
}
