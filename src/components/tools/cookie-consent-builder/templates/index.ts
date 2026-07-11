// index.ts — aggregates the generated package and builds the live-preview document.
import type { CcSettings } from '../logic';
import { buildWidgetCss } from './css';
import { buildWidgetJs } from './js';
import { buildSetupSnippet, buildReactSnippet, buildReadme, buildExampleHtml } from './docs';

export interface CcOutput {
  setup: string;
  js: string;
  css: string;
  react: string;
  readme: string;
  exampleHtml: string;
}

export function buildOutput(settings: CcSettings): CcOutput {
  const css = buildWidgetCss(settings);
  return {
    setup: buildSetupSnippet(settings),
    js: buildWidgetJs(settings, css),
    css,
    react: buildReactSnippet(),
    readme: buildReadme(settings),
    exampleHtml: buildExampleHtml(settings),
  };
}

export type PreviewState = 'banner' | 'preferences' | 'fab';

/** Defense-in-depth for inlining generated JS into the srcdoc document. */
function escapeInlineScript(js: string): string {
  return js.replace(/<\/script/gi, '<\\/script');
}

/**
 * Builds the srcdoc for the sandboxed preview iframe. The iframe runs with
 * sandbox="allow-scripts" only — its opaque origin makes localStorage/cookies
 * throw, which the runtime swallows, so every preview reload starts unconsented.
 */
export function buildPreviewSrcdoc(js: string, state: PreviewState): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { font-family: system-ui, sans-serif; margin: 0; background: #f8fafc; color: #334155; }
  .demo { max-width: 46rem; margin: 0 auto; padding: 1.5rem; }
  .demo__bar { height: 14px; border-radius: 7px; background: #e2e8f0; margin-bottom: 12px; }
  .demo__bar--w60 { width: 60%; }
  .demo__bar--w80 { width: 80%; }
  .demo__card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 12px; }
  .demo__title { font-weight: 700; font-size: 15px; margin: 0 0 10px; color: #0f172a; }
  .demo__chips { margin-top: 4px; }
  .chip { display: inline-block; padding: 2px 10px; border-radius: 999px; background: #e2e8f0; margin: 2px 4px 2px 0; font-size: 12px; font-weight: 600; }
  .chip--on { background: #d1fae5; color: #065f46; }
</style>
</head>
<body>
<div class="demo" aria-hidden="true">
  <div class="demo__card">
    <p class="demo__title">Your website</p>
    <div class="demo__bar demo__bar--w80"></div>
    <div class="demo__bar"></div>
    <div class="demo__bar demo__bar--w60"></div>
  </div>
  <div class="demo__card">
    <p class="demo__title">Consent status</p>
    <div class="demo__chips" id="demo-chips"><span class="chip">no choice yet</span></div>
  </div>
  <div class="demo__card">
    <div class="demo__bar"></div>
    <div class="demo__bar demo__bar--w80"></div>
  </div>
</div>

<script type="text/plain" data-cc="analytics">
  window.__demoAnalyticsRan = true;
</script>

<script>${escapeInlineScript(js)}</script>

<script>
(function () {
  var chips = document.getElementById('demo-chips');
  document.addEventListener('cc:consent', function (e) {
    var cats = e.detail.categories;
    var html = '';
    for (var key in cats) {
      if (!Object.prototype.hasOwnProperty.call(cats, key)) continue;
      html += '<span class="chip' + (cats[key] ? ' chip--on' : '') + '">' +
        key + ': ' + (cats[key] ? 'on' : 'off') + '</span>';
    }
    if (window.__demoAnalyticsRan) {
      html += '<span class="chip chip--on">analytics script executed \\u2713</span>';
    }
    chips.innerHTML = html;
  });

  var state = ${JSON.stringify(state)};
  var applyPreviewState = function () {
    if (window.CookieConsent) {
      if (state === 'preferences') window.CookieConsent.openPreferences();
      if (state === 'fab') window.CookieConsent.acceptAll();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyPreviewState);
  } else {
    applyPreviewState();
  }
})();
</script>
</body>
</html>`;
}
