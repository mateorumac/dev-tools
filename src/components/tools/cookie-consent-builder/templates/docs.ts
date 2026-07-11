// docs.ts — human-facing output: setup snippet, React snippet, README.md, example.html.
import type { CcSettings } from '../logic';
import { OPTIONAL_CATEGORY_IDS, isSafePolicyUrl } from '../logic';

function enabledCategoryIds(s: CcSettings): string[] {
  return ['necessary', ...OPTIONAL_CATEGORY_IDS.filter(id => s.categories[id].enabled)];
}

function firstOptionalId(s: CcSettings): string {
  return OPTIONAL_CATEGORY_IDS.find(id => s.categories[id].enabled) ?? 'analytics';
}

export function buildSetupSnippet(s: CcSettings): string {
  const cat = firstOptionalId(s);
  return `<!-- ══ Cookie consent — setup ═══════════════════════════════════════
     1. Save the JS tab as cookie-consent.js and serve it from your site.
     2. Include it as high in <head> as possible (before any tracking scripts).
     3. Block every tracking script: set type="text/plain" and tag a category.
     Your category ids: ${enabledCategoryIds(s).join(', ')}
════════════════════════════════════════════════════════════════════ -->

<script src="/cookie-consent.js" defer></script>

<!-- Example: Google Analytics 4, blocked until "${cat}" is granted -->
<script type="text/plain" data-cc="${cat}" src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>
<script type="text/plain" data-cc="${cat}">
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXX');
</script>

<!-- Example: embed (YouTube, maps…) that only loads after consent -->
<iframe data-cc="marketing" data-cc-src="https://www.youtube.com/embed/VIDEO_ID"
        title="Video" width="560" height="315" loading="lazy"></iframe>

<!--
  JS API (window.CookieConsent):
    CookieConsent.getConsent()        → { necessary: true, ${cat}: true, … } or null
    CookieConsent.isAllowed('${cat}') → boolean
    CookieConsent.openPreferences()   → reopen the preferences modal
    CookieConsent.acceptAll() / .rejectAll() / .show() / .reset()
  Event:
    document.addEventListener('cc:consent', e => e.detail.categories)
-->`;
}

export function buildReactSnippet(): string {
  return `// React / Next.js (App Router: mark the file 'use client')
// Renders nothing — loads the script once and listens for consent changes.
import { useEffect } from 'react';

export function CookieConsent() {
  useEffect(() => {
    if (document.getElementById('cc-script')) return;
    const script = document.createElement('script');
    script.id = 'cc-script';
    script.src = '/cookie-consent.js'; // serve the generated file from /public
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    const onConsent = (event) => {
      const categories = event.detail.categories;
      // e.g. initialise analytics: if (categories.analytics) { ... }
    };
    document.addEventListener('cc:consent', onConsent);
    return () => document.removeEventListener('cc:consent', onConsent);
  }, []);

  return null;
}

// Blocked scripts work the same as plain HTML — in JSX remember that
// <script> children need dangerouslySetInnerHTML, so prefer src-based scripts:
// <script type="text/plain" data-cc="analytics" src="https://…" />`;
}

export function buildReadme(s: CcSettings): string {
  const ids = enabledCategoryIds(s);
  const cat = firstOptionalId(s);
  return `# Cookie Consent — generated package

Generated with the Cookie Consent Builder (all processing happened in your browser).

## Files

- \`cookie-consent.js\` — the complete consent solution. Injects its own styles,
  renders the banner, preferences modal${s.fabEnabled ? ', and floating cookie button' : ''},
  persists consent, blocks scripts, and exposes a JS API. **This is the only file you need.**
- \`cookie-consent.css\` — reference copy of the injected styles. Use it to see
  which custom properties (\`--cc-bg\`, \`--cc-accent\`, \`--cc-radius\`, …) you can
  override on \`.cc-root\` from your own stylesheet.
- \`example.html\` — working demo page. Open it in a browser to try the widget.

## Quick start

1. Copy \`cookie-consent.js\` into your site (e.g. \`/public\`).
2. Add \`<script src="/cookie-consent.js" defer></script>\` to \`<head>\`,
   **before** any analytics or marketing scripts.
3. Block every non-essential script by changing its \`type\` and tagging a category:

\`\`\`html
<script type="text/plain" data-cc="${cat}" src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>
\`\`\`

Inline scripts work the same way. Iframes (YouTube, maps): use \`data-cc\` +
\`data-cc-src\` and leave \`src\` off — it is set once consent is granted.

Your category ids: **${ids.join('**, **')}**.

## Consent lifecycle

- Consent is stored under the \`cc-consent\` key (localStorage, with a cookie
  fallback) as \`{ v, ts, categories }\`.
- It expires after **${s.expiryDays} days**, and is discarded when you change the
  consent version (currently \`"${s.consentVersion.trim() || '1'}"\`) — bump it when your cookie
  usage changes to re-prompt everyone.
- Optional categories always start **off** in the preferences modal.

## JS API

| Call | Returns |
|---|---|
| \`CookieConsent.getConsent()\` | \`{ necessary: true, ${cat}: true, … }\` or \`null\` before any choice |
| \`CookieConsent.isAllowed('${cat}')\` | \`boolean\` |
| \`CookieConsent.openPreferences()\` | opens the preferences modal (wire this to a footer link too) |
| \`CookieConsent.acceptAll()\` / \`.rejectAll()\` | programmatic consent |
| \`CookieConsent.show()\` | re-show the banner |
| \`CookieConsent.reset()\` | forget the stored choice and show the banner again (handy for testing) |

Listen for changes:

\`\`\`js
document.addEventListener('cc:consent', (e) => {
  if (e.detail.categories.${cat}) { /* start analytics */ }
});
\`\`\`
${s.googleConsentMode ? `
## Google Consent Mode v2

The script sets \`gtag('consent', 'default', …)\` with everything denied before
any Google tag loads, then sends \`gtag('consent', 'update', …)\` on every choice:
analytics → \`analytics_storage\`; marketing → \`ad_storage\`, \`ad_user_data\`,
\`ad_personalization\`; functional → \`functionality_storage\`, \`personalization_storage\`.
Load gtag.js itself as a blocked script (see Quick start) for full coverage.
` : ''}${s.respectGpc ? `
## Global Privacy Control

When a visitor's browser sends the GPC signal, the marketing category is forced
off and its toggle disabled — accepting all still excludes marketing.
` : ''}
## Restyling

Override the custom properties from your own CSS — no need to edit the file:

\`\`\`css
.cc-root { --cc-accent: #0f766e; --cc-radius: 4px; }
\`\`\`

## Disclaimer

This tool helps you implement consent correctly, but it is not legal advice.
Review your setup with a qualified professional for your jurisdiction.
`;
}

export function buildExampleHtml(s: CcSettings): string {
  const cat = firstOptionalId(s);
  const policyNote = isSafePolicyUrl(s.policyLinkUrl) ? '' : `
  <!-- Tip: set a Cookie Policy URL in the builder so the banner links to it. -->`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cookie consent demo</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; color: #1f2937; }
    main { max-width: 40rem; margin: 0 auto; padding: 4rem 1.5rem 8rem; }
    .chip { display: inline-block; padding: 2px 10px; border-radius: 999px; background: #f3f4f6; margin: 2px; font-size: 14px; }
    .chip--on { background: #d1fae5; }
    footer { border-top: 1px solid #e5e7eb; padding: 1.5rem; text-align: center; }
    footer button { background: none; border: none; color: #2563eb; text-decoration: underline; cursor: pointer; font: inherit; }
  </style>

  <!-- 1. The consent script — before anything that sets cookies -->
  <script src="cookie-consent.js" defer></script>${policyNote}
</head>
<body>
  <main>
    <h1>Cookie consent demo</h1>
    <p>This page loads the generated <code>cookie-consent.js</code>. The script below is
       blocked (<code>type="text/plain"</code>) and only runs once you grant the
       <strong>${cat}</strong> category.</p>
    <p id="cc-demo-status"><span class="chip">demo ${cat} script: blocked</span></p>

    <!-- 2. A blocked script: runs only after "${cat}" consent -->
    <script type="text/plain" data-cc="${cat}">
      var el = document.getElementById('cc-demo-status');
      el.innerHTML = '<span class="chip chip--on">demo ${cat} script: executed \\u2713</span>';
    </script>
  </main>

  <footer>
    <!-- 3. Always offer a way back to the preferences -->
    <button type="button" onclick="CookieConsent.openPreferences()">Cookie settings</button>
    ·
    <button type="button" onclick="CookieConsent.reset()">Reset consent (testing)</button>
  </footer>
</body>
</html>
`;
}
