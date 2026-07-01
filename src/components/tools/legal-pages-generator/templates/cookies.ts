// templates/cookies.ts — Cookie Policy generator
// Input: LegalFields. Output: GeneratedDoc with full markdown + section list.

import type { LegalFields } from '../logic';
import type { DocSection, GeneratedDoc } from './shared';
import { buildMarkdown, computeStats, ph } from './shared';

export function generateCookies(f: LegalFields): GeneratedDoc {
  const name = ph(f.businessName, '[Your Business Name]');
  const url = ph(f.websiteUrl, '[your-website.com]');
  const email = ph(f.contactEmail, '[contact@example.com]');

  const usesAnalyticsCookies = f.analytics === 'google' || f.analytics === 'other';
  const usesNoCookieAnalytics = f.analytics === 'plausible' || f.analytics === 'fathom';
  const usesAnyCookies =
    f.hasUserAccounts || usesAnalyticsCookies || f.emailMarketing || f.thirdPartyEmbeds;

  const sections: DocSection[] = [];

  // ── 1. Introduction ──────────────────────────────────────────────────────
  sections.push({
    id: 'introduction',
    heading: 'Introduction',
    body: `This Cookie Policy explains how ${name} ("we," "us," or "our") uses cookies and similar tracking technologies when you visit ${url} (the "Service").

${usesNoCookieAnalytics && !usesAnyCookies
  ? `We have chosen to use privacy-first analytics that do not set cookies or collect personally identifiable information. As a result, the Service uses only strictly necessary cookies (or no persistent cookies at all).`
  : `By continuing to use the Service, you consent to our use of cookies as described in this policy. You can control or disable cookies at any time — see the "Managing Cookies" section below.`}`,
  });

  // ── 2. What Are Cookies ──────────────────────────────────────────────────
  sections.push({
    id: 'what-are-cookies',
    heading: 'What Are Cookies?',
    body: `Cookies are small text files placed on your device by websites you visit. They are widely used to make sites work efficiently and to provide information to site owners.

Cookies can be:
- **Session cookies** — temporary, deleted when you close your browser
- **Persistent cookies** — remain on your device until they expire or you delete them
- **First-party cookies** — set by the website you are visiting
- **Third-party cookies** — set by a domain other than the one you are visiting

Similar technologies include local storage and pixel tags, which work in a comparable way to cookies.`,
  });

  // ── 3. Cookies We Use ────────────────────────────────────────────────────
  sections.push({
    id: 'types',
    heading: 'Cookies We Use',
    body: buildCookieTypeSection(f),
  });

  // ── 4. Specific Cookies ──────────────────────────────────────────────────
  const specificTable = buildSpecificCookiesSection(f);
  if (specificTable) {
    sections.push({
      id: 'specific-cookies',
      heading: 'Specific Cookies in Use',
      body: specificTable,
    });
  }

  // ── 5. Third-Party Cookies ───────────────────────────────────────────────
  if (f.analytics !== 'none' || f.thirdPartyEmbeds || f.emailMarketing) {
    const thirdPartyItems: string[] = [];

    if (f.analytics === 'google') {
      thirdPartyItems.push(
        '**Google Analytics (Google LLC)** — measures traffic and user behaviour. [Privacy policy](https://policies.google.com/privacy) · [Cookie details](https://developers.google.com/analytics/devguides/collection/analyticsjs/cookie-usage)',
      );
    } else if (f.analytics === 'plausible') {
      thirdPartyItems.push(
        '**Plausible Analytics** — privacy-first analytics that does not set cookies or collect personal data. [Privacy policy](https://plausible.io/privacy)',
      );
    } else if (f.analytics === 'fathom') {
      thirdPartyItems.push(
        '**Fathom Analytics** — cookieless, privacy-first analytics. [Privacy policy](https://usefathom.com/privacy)',
      );
    } else if (f.analytics === 'other') {
      thirdPartyItems.push(
        '**Analytics provider** — please refer to that provider\'s privacy and cookie policy for details.',
      );
    }

    if (f.thirdPartyEmbeds) {
      thirdPartyItems.push(
        '**Embedded content** — third-party content embedded on our pages (such as videos, maps, or social widgets) may set their own cookies. We have no control over these cookies, and they are governed by the respective providers\' policies.',
      );
    }

    if (f.emailMarketing) {
      thirdPartyItems.push(
        '**Email marketing provider** — if you subscribe to our newsletter, our email provider may use tracking pixels to measure email open rates. You can disable image loading in your email client to prevent this.',
      );
    }

    if (thirdPartyItems.length > 0) {
      sections.push({
        id: 'third-party',
        heading: 'Third-Party Cookies',
        body: `We do not control cookies set by third parties. The following services may set cookies when you use the Service:

${thirdPartyItems.map(t => `- ${t}`).join('\n')}

We recommend reviewing those providers' own cookie and privacy policies for full details.`,
      });
    }
  }

  // ── 6. Managing Cookies ──────────────────────────────────────────────────
  sections.push({
    id: 'manage-cookies',
    heading: 'Managing Cookies',
    body: `You have the right to accept or reject non-essential cookies. Here is how:

**Browser settings:** Most browsers let you block or delete cookies. Instructions for common browsers:
- [Google Chrome](https://support.google.com/chrome/answer/95647)
- [Mozilla Firefox](https://support.mozilla.org/en-US/kb/enable-and-disable-cookies-website-preferences)
- [Apple Safari](https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac)
- [Microsoft Edge](https://support.microsoft.com/en-us/help/4027947)

**Opt-out tools:**${f.analytics === 'google'
  ? '\n- Google Analytics: install the [Google Analytics Opt-out Browser Add-on](https://tools.google.com/dlpage/gaoptout)'
  : ''}
- [Your Online Choices](https://www.youronlinechoices.com/) (EU) for interest-based advertising opt-out
- [NAI Opt-out](https://optout.networkadvertising.org/) (US)

Please note that disabling certain cookies may prevent some features of the Service from working correctly.`,
  });

  // ── 7. Changes ───────────────────────────────────────────────────────────
  sections.push({
    id: 'changes',
    heading: 'Changes to This Cookie Policy',
    body: `We may update this Cookie Policy to reflect changes in technology, law, or our practices. We will notify you of significant changes by updating the "Last updated" date at the top of this page.`,
  });

  // ── 8. Contact ───────────────────────────────────────────────────────────
  sections.push({
    id: 'contact',
    heading: 'Contact Us',
    body: `If you have questions about our use of cookies or this policy, please contact us:

**${name}**
Email: ${email}
Website: ${url}`,
  });

  const markdown = buildMarkdown('Cookie Policy', f.effectiveDate, sections);
  return { title: 'Cookie Policy', markdown, sections, stats: computeStats(markdown, sections) };
}

function buildCookieTypeSection(f: LegalFields): string {
  const types: string[] = [];

  types.push(`**Strictly Necessary Cookies**
These cookies are essential for the Service to function. They enable core features such as page navigation and access to secure areas. You cannot opt out of these cookies as the Service cannot function without them.`);

  if (f.hasUserAccounts) {
    types.push(`**Functional Cookies**
These cookies remember choices you make (such as keeping you logged in) and provide a more personalised experience. Disabling them may mean you need to log in more frequently.`);
  }

  if (f.analytics === 'google' || f.analytics === 'other') {
    types.push(`**Analytics Cookies**
These cookies help us understand how visitors interact with the Service by collecting and reporting information anonymously. They allow us to improve site performance and user experience.`);
  } else if (f.analytics === 'plausible' || f.analytics === 'fathom') {
    types.push(`**Analytics (cookieless)**
We use a privacy-first analytics service that measures page views and traffic without setting cookies or collecting personally identifiable information.`);
  }

  if (f.emailMarketing || f.thirdPartyEmbeds) {
    types.push(`**Marketing / Third-Party Cookies**
These cookies may be set by our advertising partners or by third-party services embedded on our pages. They may be used to track your browsing activity across different sites and to show you relevant content or advertisements.`);
  }

  return types.join('\n\n');
}

function buildSpecificCookiesSection(f: LegalFields): string {
  const rows: string[] = [];

  if (f.hasUserAccounts) {
    rows.push('| `session_id` | First-party | Session | Authenticates your session | Essential |');
    rows.push('| `remember_token` | First-party | 30 days | Keeps you logged in between visits | Functional |');
  }

  if (f.analytics === 'google') {
    rows.push('| `_ga` | Google (third-party) | 2 years | Distinguishes unique users | Analytics |');
    rows.push('| `_gid` | Google (third-party) | 24 hours | Distinguishes users within a session | Analytics |');
    rows.push('| `_ga_*` | Google (third-party) | 2 years | Stores session state | Analytics |');
  }

  if (!rows.length) return '';

  return `| Cookie | Provider | Duration | Purpose | Category |
|--------|----------|----------|---------|----------|
${rows.join('\n')}`;
}
