# Cookie Consent Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the Cookie Consent Builder as a live tool: customize a branded cookie banner + preferences modal + floating cookie-settings button (colors, typography, radius, shadow, density, layout type, position, button styles/order), watch a true-WYSIWYG live preview running the *actual generated code* in a sandboxed iframe, get live compliance checks, and export a production-ready, dependency-free consent solution — consent persistence with expiry & versioning, script blocking, Google Consent Mode v2, GPC support, a JS API, and integration guides — 100% client-side.

**Architecture:** Follows the established tool pattern exactly (mirror the SEO Package Generator's layout — left form with collapsible sections, sticky right column with health card + preview + code card, mobile sticky bar — and the favicon generator's settings-persistence and color-control patterns). Registry entry exists (flip to `live` in the final task), thin `.astro` page, isolated island under `src/components/tools/cookie-consent-builder/` with pure `logic.ts` + a `templates/` folder (like legal-pages-generator) that generates the widget's CSS, JS runtime, and docs as strings + `useCookieConsent.ts` hook + panel components, namespaced `ccb-*` CSS file imported in `global.css`. The live preview renders the generated `cookie-consent.js` inside a `sandbox="allow-scripts"` iframe via `srcdoc` — the preview IS the product, byte-for-byte. ZIP reuses `lib/zip.ts` (fflate, lazy-loaded); downloads reuse `lib/download.ts`; copy reuses `lib/clipboard.ts`; persistence reuses `lib/storage.ts`; the select control reuses `components/ui/react/CustomSelect`.

**Tech Stack:** Astro 5, React 19 island, TypeScript strict, plain CSS (`ccb-*` namespace for the builder UI, `cc-*` namespace inside the *generated* widget code), native `<dialog>` in the generated runtime, fflate (already a dependency).

## Global Constraints

- **No new dependencies.** fflate is already installed; everything else is native browser APIs.
- **No test runner in this project.** Verification per task = `npm run check` (0 errors) + the manual browser step given in the task. Final task also runs `npm run build`.
- **100% client-side.** Nothing leaves the browser. No network calls.
- **TypeScript strict**: no `any` (use `unknown` + narrowing), no non-null `!` without a justifying comment.
- **CSS**: all builder styles in `src/styles/tools/cookie-consent-builder.css`, `ccb-*` BEM-lite namespace, imported into `layer(components)`. Accent comes from ToolLayout's `--tool-color*` custom properties (orange from the registry: `#C2410C` / `#FFF7ED` / `#FED7AA` / `#9A3412`) — **do not hardcode accent hexes in the builder CSS; use `var(--tool-color)` etc.** The *generated* widget CSS is a string template and intentionally hardcodes the user's chosen colors (it ships to their site).
- **Namespace separation:** builder UI classes are `ccb-*`; classes inside the generated widget (banner, modal, FAB) are `cc-*`. They never meet — widget CSS only ever runs inside the preview iframe or on the user's site.
- **Do not modify** other tools, homepage, header, footer, or global styles — except the three required touchpoints: `src/data/tools.ts` (status flip + copy update, final task), `src/pages/cookie-consent-builder.astro` (replace coming-soon body), `src/styles/global.css` (one `@import` line).
- **Generated code quality bar:** the runtime is dependency-free ES2017-compatible vanilla JS, injects its own styles, uses `textContent` for all user-provided strings (no XSS via config), uses native `<dialog>` for the preferences modal (focus trap + Esc for free), respects `prefers-reduced-motion`, and never throws when storage is blocked (sandboxed iframes, Safari private mode) — every storage access is wrapped in try/catch.
- **Accessibility (builder):** labels on every input, real radio inputs behind segmented controls, `aria-live` where results change, visible `:focus-visible`, color never the sole signal.
- **Accessibility (generated widget):** banner is `role="region"` with `aria-label` (modal layout uses `<dialog>`), preferences modal is a native `<dialog>` with labelled switches, FAB is a real `<button>` with `aria-label`, all buttons keyboard-operable, focus outlines use the accent color, touch targets ≥ 44px.
- Dev server for manual checks: `npm run dev` → `http://localhost:4321/cookie-consent-builder`.

## File Structure

| File | Action | Responsibility |
|---|---|---|
| `src/data/tools.ts` | Modify (Task 9) | Flip status `coming-soon` → `live`, refresh copy to match shipped scope |
| `src/pages/cookie-consent-builder.astro` | Modify (Task 3) | Replace coming-soon body with `ToolLayout hideHeader` + island |
| `src/components/tools/cookie-consent-builder/logic.ts` | Create | Pure settings model: types, defaults, presets, position coercion, hex/url helpers, compliance report |
| `src/components/tools/cookie-consent-builder/templates/css.ts` | Create | `buildWidgetCss(settings)` — the generated `cookie-consent.css` string |
| `src/components/tools/cookie-consent-builder/templates/js.ts` | Create | `buildWidgetJs(settings, css)` — the generated `cookie-consent.js` runtime string (consent store, script blocking, GCM v2, banner/modal/FAB DOM, API) |
| `src/components/tools/cookie-consent-builder/templates/docs.ts` | Create | Setup snippet, React/Next snippet, README.md, example.html strings |
| `src/components/tools/cookie-consent-builder/templates/index.ts` | Create | `buildOutput(settings)` aggregate + `buildPreviewSrcdoc(js, state)` |
| `src/components/tools/cookie-consent-builder/useCookieConsent.ts` | Create | React state: settings (persisted), debounced preview srcdoc, output, compliance, copy, ZIP, sections |
| `src/components/tools/cookie-consent-builder/CookieConsentBuilder.tsx` | Create | Island root: hero, two-column layout, feature cards, about/related |
| `src/components/tools/cookie-consent-builder/PreviewPanel.tsx` | Create | Sandboxed iframe preview + state tabs (Banner / Preferences / Floating button) + viewport toggle + restart |
| `src/components/tools/cookie-consent-builder/controls.tsx` | Create | Local form primitives: FormSection, TextField, TextareaField, ColorField, SegmentedControl, ToggleRow, SliderField, NumberField, SelectField |
| `src/components/tools/cookie-consent-builder/ContentSection.tsx` | Create | Banner/modal copy + policy link + button labels |
| `src/components/tools/cookie-consent-builder/CategoriesSection.tsx` | Create | Necessary (locked) + functional/analytics/marketing category editors |
| `src/components/tools/cookie-consent-builder/ThemeSection.tsx` | Create | Theme presets, 4 color fields, font family, font size |
| `src/components/tools/cookie-consent-builder/LayoutSection.tsx` | Create | Banner type, position, radius, shadow, density, button style/order toggles |
| `src/components/tools/cookie-consent-builder/FabSection.tsx` | Create | Floating cookie button: enabled, position, size, shape, colors, label |
| `src/components/tools/cookie-consent-builder/BehaviorSection.tsx` | Create | Expiry, consent version, Google Consent Mode v2, GPC |
| `src/components/tools/cookie-consent-builder/ComplianceCard.tsx` | Create | Score ring + clickable checklist (mirrors sp-health) |
| `src/components/tools/cookie-consent-builder/CodeCard.tsx` | Create | Tabs (Setup / cookie-consent.js / CSS / React), copy per tab, ZIP download |
| `src/components/tools/cookie-consent-builder/StickyBar.tsx` | Create | Mobile sticky bar: compliance % + copy script |
| `src/styles/tools/cookie-consent-builder.css` | Create | All builder styles, `ccb-*` namespace |
| `src/styles/global.css` | Modify (Task 3) | One `@import` line |

## Product Decisions (locked)

- **Output shape:** one self-contained `cookie-consent.js` (injects its own `<style>`, builds all DOM, exposes `window.CookieConsent`). The standalone CSS tab/file exists for reference and overrides — the JS already embeds the same CSS, so integration is a single script tag. ZIP contains `cookie-consent.js`, `cookie-consent.css`, `README.md`, `example.html`.
- **Script blocking convention:** `<script type="text/plain" data-cc="analytics" src="…">` (or inline). On consent the runtime clones them into real scripts. Iframes use `data-cc` + `data-cc-src` (src assigned on consent). Documented in the Setup tab, README, and example.html.
- **Consent storage:** `localStorage` key `cc-consent` with cookie fallback, payload `{ v, ts, categories }`. Consent invalidated by version bump or expiry (`expiryDays`, default 182, clamp 30–730). Every storage access is try/catch-wrapped.
- **Categories (fixed ids):** `necessary` (always on, locked, editable copy), `functional`, `analytics`, `marketing` (each toggleable + editable name/description). Defaults: analytics + marketing enabled, functional disabled. Optional categories always default to **off** in the modal (no pre-ticked boxes).
- **Google Consent Mode v2** (toggle, default off): runtime sets `gtag('consent','default',…all denied…)` at the top of the script and maps updates — `analytics → analytics_storage`, `marketing → ad_storage + ad_user_data + ad_personalization`, `functional → functionality_storage + personalization_storage`.
- **Global Privacy Control** (toggle, default off): when enabled and `navigator.globalPrivacyControl` is true, the marketing category is forced off and its modal toggle disabled with an explanatory note.
- **Layouts (3):** `bar` (full-width, top/bottom), `card` (floating, 4 corners — default, bottom-left), `modal` (centered `<dialog>` with backdrop). Position choices depend on layout; changing layout coerces the position to a valid one.
- **Buttons:** Accept (always, primary), Reject (toggleable — hiding it fails compliance), Preferences (toggleable). `acceptFirst` controls order; `equalButtons` (default on) styles Reject identically to Accept; `secondaryStyle` (solid/outline/ghost) styles non-primary buttons.
- **Theme:** 4 color fields (background, text, accent, accent text) + 2 FAB colors; 4 one-click presets (Light, Dark, High contrast, Warm); font family (inherit page font — default —, system, serif, mono); font size 13–18px; radius 0–24px; shadow none/soft/medium/heavy; density compact/comfortable/spacious (scales all widget padding/gaps).
- **FAB:** enabled by default, 4 corners (default bottom-left), sizes sm/md/lg (44/52/60px — all ≥ 44px touch target), circle or rounded, own bg/icon colors, custom `aria-label`/tooltip. Runtime shows it whenever neither banner nor modal is open (including after dismissing without a choice), and it reopens the preferences modal.
- **Preview:** `srcdoc` iframe with `sandbox="allow-scripts"` — the opaque origin makes storage throw, which the runtime catches, so the banner always reappears on preview restarts (exactly what a preview wants). Three preview states: **Banner** (fresh visit), **Preferences** (modal open), **Floating button** (post-consent). Desktop/mobile (375px) viewport toggle + Restart button. Rebuilds are debounced 250ms.
- **Compliance card (7 checks, click-to-fix):** Reject present (fail), equal prominence (warn), granular choice available (fail if optional categories exist but Preferences hidden), policy link set (warn), withdrawal via FAB (warn), expiry ≤ 395 days (fail), no pre-ticked categories (informational pass). Score: pass=1, warn=0.5, fail=0.
- **Builder persistence:** full settings object in localStorage (`ccb-settings`, debounced 400ms) via `lib/storage.ts`, deep-merged over defaults on load. Reset button clears it. No URL-hash sharing (settings object is too large).
- **Policy link:** rendered only when a URL is set; URL must be http(s), `/relative`, or `#anchor` — otherwise the field shows an inline error and the link is omitted from output.

---

### Task 1: Pure settings model + compliance (`logic.ts`)

**Files:**
- Create: `src/components/tools/cookie-consent-builder/logic.ts`

**Interfaces:**
- Consumes: nothing (pure, framework-free).
- Produces (used by every later task):
  - Types: `CcSettings`, `BannerLayout`, `BannerPosition`, `SecondaryStyle`, `ShadowLevel`, `Density`, `FontChoice`, `FabPosition`, `FabSize`, `FabShape`, `OptionalCategoryId`, `CategoryConfig`, `ThemePreset`, `CheckStatus`, `ComplianceCheck`, `ComplianceReport`, `SectionId`
  - Constants: `DEFAULT_SETTINGS`, `THEME_PRESETS`, `OPTIONAL_CATEGORY_IDS`, `VALID_POSITIONS`, `POSITION_LABELS`, `EXPIRY_MIN`, `EXPIRY_MAX`
  - Functions: `normalizeHex(value, fallback)`, `coercePosition(layout, position)`, `clampExpiry(days)`, `isSafePolicyUrl(url)`, `hasOptionalCategories(settings)`, `computeCompliance(settings)`, `complianceLabel(pct)`

- [ ] **Step 1: Create the file with the complete implementation**

```ts
// logic.ts — pure settings model for the Cookie Consent Builder.
// Input: CcSettings (builder form state). Output: defaults, theme presets, position helpers, and the compliance report.

// ── Setting unions ────────────────────────────────────────────────────

export type BannerLayout = 'bar' | 'card' | 'modal';
export type BannerPosition =
  | 'top' | 'bottom'
  | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  | 'center';
export type SecondaryStyle = 'solid' | 'outline' | 'ghost';
export type ShadowLevel = 'none' | 'soft' | 'medium' | 'heavy';
export type Density = 'compact' | 'comfortable' | 'spacious';
export type FontChoice = 'inherit' | 'system' | 'serif' | 'mono';
export type FabPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type FabSize = 'sm' | 'md' | 'lg';
export type FabShape = 'circle' | 'rounded';
export type OptionalCategoryId = 'functional' | 'analytics' | 'marketing';

/** Form sections in the left column — compliance checks link into these. */
export type SectionId = 'content' | 'categories' | 'theme' | 'layout' | 'fab' | 'behavior';

export interface CategoryConfig {
  enabled: boolean;
  name: string;
  description: string;
}

export interface CcSettings {
  // Content
  title: string;
  message: string;
  policyLinkText: string;
  policyLinkUrl: string;
  acceptLabel: string;
  rejectLabel: string;
  preferencesLabel: string;
  saveLabel: string;
  modalTitle: string;
  modalIntro: string;
  // Categories
  necessaryName: string;
  necessaryDescription: string;
  categories: Record<OptionalCategoryId, CategoryConfig>;
  // Theme
  colorBg: string;
  colorText: string;
  colorAccent: string;
  colorAccentText: string;
  font: FontChoice;
  fontSize: number;        // px, 13–18
  radius: number;          // px, 0–24
  shadow: ShadowLevel;
  density: Density;
  // Layout & buttons
  layout: BannerLayout;
  position: BannerPosition;
  secondaryStyle: SecondaryStyle;
  acceptFirst: boolean;
  equalButtons: boolean;
  showReject: boolean;
  showPreferences: boolean;
  // Floating cookie-settings button
  fabEnabled: boolean;
  fabPosition: FabPosition;
  fabSize: FabSize;
  fabShape: FabShape;
  fabBg: string;
  fabIcon: string;
  fabLabel: string;
  // Behavior
  expiryDays: number;      // 30–730
  consentVersion: string;
  googleConsentMode: boolean;
  respectGpc: boolean;
}

export const OPTIONAL_CATEGORY_IDS: OptionalCategoryId[] = ['functional', 'analytics', 'marketing'];

export const EXPIRY_MIN = 30;
export const EXPIRY_MAX = 730;

export const DEFAULT_SETTINGS: CcSettings = {
  title: 'We value your privacy',
  message:
    'We use cookies to improve your experience, analyse site traffic, and personalise content. ' +
    'You can accept all cookies, reject non-essential ones, or manage your preferences.',
  policyLinkText: 'Cookie Policy',
  policyLinkUrl: '',
  acceptLabel: 'Accept all',
  rejectLabel: 'Reject non-essential',
  preferencesLabel: 'Preferences',
  saveLabel: 'Save preferences',
  modalTitle: 'Cookie preferences',
  modalIntro:
    'Manage how cookies are used on this site. Strictly necessary cookies are always on — they make the site work.',
  necessaryName: 'Strictly necessary',
  necessaryDescription:
    'Required for core functionality such as security, network management, and remembering your consent choice. Always active.',
  categories: {
    functional: {
      enabled: false,
      name: 'Functional',
      description: 'Remember your choices — like language or region — to personalise your experience.',
    },
    analytics: {
      enabled: true,
      name: 'Analytics',
      description: 'Help us understand how visitors use the site so we can improve it.',
    },
    marketing: {
      enabled: true,
      name: 'Marketing',
      description: 'Used to show relevant ads and measure campaign performance across sites.',
    },
  },
  colorBg: '#FFFFFF',
  colorText: '#1F2937',
  colorAccent: '#C2410C',
  colorAccentText: '#FFFFFF',
  font: 'inherit',
  fontSize: 15,
  radius: 12,
  shadow: 'medium',
  density: 'comfortable',
  layout: 'card',
  position: 'bottom-left',
  secondaryStyle: 'outline',
  acceptFirst: true,
  equalButtons: true,
  showReject: true,
  showPreferences: true,
  fabEnabled: true,
  fabPosition: 'bottom-left',
  fabSize: 'md',
  fabShape: 'circle',
  fabBg: '#C2410C',
  fabIcon: '#FFFFFF',
  fabLabel: 'Cookie settings',
  expiryDays: 182,
  consentVersion: '1',
  googleConsentMode: false,
  respectGpc: false,
};

// ── Theme presets ─────────────────────────────────────────────────────

export interface ThemePreset {
  id: string;
  label: string;
  colors: Pick<CcSettings, 'colorBg' | 'colorText' | 'colorAccent' | 'colorAccentText' | 'fabBg' | 'fabIcon'>;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'light',
    label: 'Light',
    colors: { colorBg: '#FFFFFF', colorText: '#1F2937', colorAccent: '#C2410C', colorAccentText: '#FFFFFF', fabBg: '#C2410C', fabIcon: '#FFFFFF' },
  },
  {
    id: 'dark',
    label: 'Dark',
    colors: { colorBg: '#111827', colorText: '#F9FAFB', colorAccent: '#F59E0B', colorAccentText: '#111827', fabBg: '#F59E0B', fabIcon: '#111827' },
  },
  {
    id: 'contrast',
    label: 'High contrast',
    colors: { colorBg: '#000000', colorText: '#FFFFFF', colorAccent: '#FFD60A', colorAccentText: '#000000', fabBg: '#FFD60A', fabIcon: '#000000' },
  },
  {
    id: 'warm',
    label: 'Warm',
    colors: { colorBg: '#FAF7F2', colorText: '#44403C', colorAccent: '#9A3412', colorAccentText: '#FFFFFF', fabBg: '#9A3412', fabIcon: '#FFFFFF' },
  },
];

// ── Position helpers ──────────────────────────────────────────────────

export const VALID_POSITIONS: Record<BannerLayout, BannerPosition[]> = {
  bar: ['bottom', 'top'],
  card: ['bottom-left', 'bottom-right', 'top-left', 'top-right'],
  modal: ['center'],
};

export const POSITION_LABELS: Record<BannerPosition, string> = {
  top: 'Top',
  bottom: 'Bottom',
  'top-left': 'Top left',
  'top-right': 'Top right',
  'bottom-left': 'Bottom left',
  'bottom-right': 'Bottom right',
  center: 'Centered',
};

/** Returns `position` if valid for `layout`, otherwise the layout's first valid position. */
export function coercePosition(layout: BannerLayout, position: BannerPosition): BannerPosition {
  const valid = VALID_POSITIONS[layout];
  return valid.includes(position) ? position : valid[0];
}

// ── Value helpers ─────────────────────────────────────────────────────

/** Expand/validate a hex color; falls back when unparseable. Accepts #rgb and #rrggbb. */
export function normalizeHex(value: string, fallback: string): string {
  const raw = value.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return `#${raw.split('').map(c => c + c).join('')}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    return `#${raw}`.toLowerCase();
  }
  return fallback;
}

export function clampExpiry(days: number): number {
  if (Number.isNaN(days)) return DEFAULT_SETTINGS.expiryDays;
  return Math.min(EXPIRY_MAX, Math.max(EXPIRY_MIN, Math.round(days)));
}

/** Policy link must be http(s), site-relative, or an anchor — anything else is dropped from output. */
export function isSafePolicyUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return false;
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('#');
}

export function hasOptionalCategories(settings: CcSettings): boolean {
  return OPTIONAL_CATEGORY_IDS.some(id => settings.categories[id].enabled);
}

// ── Compliance report ─────────────────────────────────────────────────

export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface ComplianceCheck {
  id: string;
  label: string;
  status: CheckStatus;
  hint?: string;
  /** Form control to scroll to when the user clicks a failing check. */
  fieldId?: string;
  /** Section that owns the field (opened before scrolling). */
  sectionId?: SectionId;
}

export interface ComplianceReport {
  /** pass = 1, warn = 0.5, fail = 0 */
  score: number;
  total: number;
  checks: ComplianceCheck[];
}

export function computeCompliance(settings: CcSettings): ComplianceReport {
  const optional = hasOptionalCategories(settings);

  const checks: ComplianceCheck[] = [
    {
      id: 'reject-visible',
      label: 'Rejecting is as easy as accepting',
      status: settings.showReject ? 'pass' : 'fail',
      hint: settings.showReject ? undefined : 'GDPR requires a reject option with the same effort as accept. Show the reject button.',
      fieldId: 'ccb-show-reject',
      sectionId: 'layout',
    },
    {
      id: 'equal-prominence',
      label: 'Accept and Reject equally prominent',
      status: !settings.showReject ? 'fail' : settings.equalButtons ? 'pass' : 'warn',
      hint: settings.showReject && !settings.equalButtons
        ? 'Regulators flag visually demoted reject buttons. Enable equal button styling.'
        : !settings.showReject
          ? 'There is no reject button to compare.'
          : undefined,
      fieldId: 'ccb-equal-buttons',
      sectionId: 'layout',
    },
    {
      id: 'granular-choice',
      label: 'Per-category choice available',
      status: !optional || settings.showPreferences ? 'pass' : 'fail',
      hint: optional && !settings.showPreferences
        ? 'You use optional categories, so visitors must be able to pick per category. Show the preferences button.'
        : undefined,
      fieldId: 'ccb-show-preferences',
      sectionId: 'layout',
    },
    {
      id: 'policy-link',
      label: 'Cookie/privacy policy linked',
      status: isSafePolicyUrl(settings.policyLinkUrl) ? 'pass' : 'warn',
      hint: isSafePolicyUrl(settings.policyLinkUrl)
        ? undefined
        : 'Link your cookie or privacy policy so visitors can read what they consent to.',
      fieldId: 'ccb-policy-url',
      sectionId: 'content',
    },
    {
      id: 'withdraw-easy',
      label: 'Consent withdrawal always reachable',
      status: settings.fabEnabled ? 'pass' : 'warn',
      hint: settings.fabEnabled
        ? undefined
        : 'Withdrawing consent must be as easy as giving it. Enable the floating cookie button (or wire CookieConsent.openPreferences() to a footer link).',
      fieldId: 'ccb-fab-enabled',
      sectionId: 'fab',
    },
    {
      id: 'expiry-bounded',
      label: 'Consent expires within 13 months',
      status: settings.expiryDays <= 395 ? 'pass' : 'fail',
      hint: settings.expiryDays > 395
        ? 'Most EU regulators cap consent validity around 6–13 months. Lower the expiry.'
        : undefined,
      fieldId: 'ccb-expiry-days',
      sectionId: 'behavior',
    },
    {
      id: 'no-preticked',
      label: 'No pre-ticked optional categories',
      status: 'pass',
      hint: 'The generated widget always defaults optional categories to off — required by GDPR (Planet49 ruling).',
    },
  ];

  const score = checks.reduce((sum, check) => {
    if (check.status === 'pass') return sum + 1;
    if (check.status === 'warn') return sum + 0.5;
    return sum;
  }, 0);

  return { score, total: checks.length, checks };
}

export function complianceLabel(pct: number): string {
  if (pct === 100) return 'Compliant setup';
  if (pct >= 75) return 'Nearly there';
  if (pct >= 50) return 'Needs attention';
  return 'At risk';
}
```

- [ ] **Step 2: Type-check**

Run: `npm run check`
Expected: 0 errors, 0 warnings.

- [ ] **Step 3: Commit**

```bash
git add src/components/tools/cookie-consent-builder/logic.ts
git commit -m "feat(cookie-consent): add pure settings model, theme presets, and compliance report"
```

### Task 2: Widget code generators (`templates/`)

**Files:**
- Create: `src/components/tools/cookie-consent-builder/templates/css.ts`
- Create: `src/components/tools/cookie-consent-builder/templates/js.ts`
- Create: `src/components/tools/cookie-consent-builder/templates/docs.ts`
- Create: `src/components/tools/cookie-consent-builder/templates/index.ts`

**Interfaces:**
- Consumes (Task 1): `CcSettings`, `normalizeHex`, `isSafePolicyUrl`, `clampExpiry`, `OPTIONAL_CATEGORY_IDS`.
- Produces (used by Task 3's hook, Task 8's CodeCard):
  - `buildWidgetCss(settings: CcSettings): string`
  - `buildWidgetJs(settings: CcSettings, css: string): string`
  - `buildSetupSnippet(settings: CcSettings): string`, `buildReactSnippet(): string`, `buildReadme(settings: CcSettings): string`, `buildExampleHtml(settings: CcSettings): string`
  - `interface CcOutput { setup: string; js: string; css: string; react: string; readme: string; exampleHtml: string }`
  - `buildOutput(settings: CcSettings): CcOutput`
  - `type PreviewState = 'banner' | 'preferences' | 'fab'`
  - `buildPreviewSrcdoc(js: string, state: PreviewState): string`

**Important template-literal rule:** the JS runtime template in `js.ts` is one big template literal — the runtime code inside it must use **string concatenation, never backticks or `${`**, so the outer literal stays inert. `</` sequences inside embedded JSON are escaped to `<` so a `</script>` in user copy can never terminate the host script tag.

- [ ] **Step 1: Create `templates/css.ts`**

```ts
// css.ts — generates cookie-consent.css from CcSettings. This string ships to the user's site
// (and is also embedded inside cookie-consent.js), so the chosen colors are hardcoded on purpose.
import type { CcSettings } from '../logic';
import { normalizeHex } from '../logic';

const FONT_STACKS: Record<CcSettings['font'], string> = {
  inherit: 'inherit',
  system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};

const SHADOW_VALUES: Record<CcSettings['shadow'], string> = {
  none: 'none',
  soft: '0 2px 10px rgba(0, 0, 0, 0.08)',
  medium: '0 8px 28px rgba(0, 0, 0, 0.16)',
  heavy: '0 18px 50px rgba(0, 0, 0, 0.28)',
};

const DENSITY_SCALE: Record<CcSettings['density'], number> = {
  compact: 0.75,
  comfortable: 1,
  spacious: 1.3,
};

function secondaryButtonCss(style: CcSettings['secondaryStyle']): string {
  switch (style) {
    case 'solid':
      return `background: color-mix(in srgb, var(--cc-text) 10%, var(--cc-bg));
  color: var(--cc-text);`;
    case 'outline':
      return `background: transparent;
  color: var(--cc-text);
  border-color: color-mix(in srgb, var(--cc-text) 32%, transparent);`;
    case 'ghost':
      return `background: transparent;
  color: var(--cc-text);`;
  }
}

export function buildWidgetCss(s: CcSettings): string {
  const bg = normalizeHex(s.colorBg, '#ffffff');
  const text = normalizeHex(s.colorText, '#1f2937');
  const accent = normalizeHex(s.colorAccent, '#c2410c');
  const accentText = normalizeHex(s.colorAccentText, '#ffffff');
  const fabBg = normalizeHex(s.fabBg, accent);
  const fabIcon = normalizeHex(s.fabIcon, accentText);
  const space = DENSITY_SCALE[s.density];

  return `/* cookie-consent.css — generated by the Cookie Consent Builder
 * Override any of the custom properties on .cc-root to restyle. */

.cc-root {
  --cc-bg: ${bg};
  --cc-text: ${text};
  --cc-accent: ${accent};
  --cc-accent-text: ${accentText};
  --cc-fab-bg: ${fabBg};
  --cc-fab-icon: ${fabIcon};
  --cc-radius: ${s.radius}px;
  --cc-shadow: ${SHADOW_VALUES[s.shadow]};
  --cc-font: ${FONT_STACKS[s.font]};
  --cc-size: ${s.fontSize}px;
  --cc-space: ${space}rem;
  --cc-border: color-mix(in srgb, var(--cc-text) 14%, transparent);
  --cc-muted: color-mix(in srgb, var(--cc-text) 72%, transparent);
}

.cc-root, .cc-root *, .cc-root *::before, .cc-root *::after { box-sizing: border-box; }

.cc-banner, .cc-modal, .cc-fab {
  font-family: var(--cc-font);
  font-size: var(--cc-size);
  line-height: 1.55;
  color: var(--cc-text);
  -webkit-font-smoothing: antialiased;
}

/* ── Banner ─────────────────────────────────────────────────────── */

.cc-banner {
  position: fixed;
  z-index: 2147483000;
  background: var(--cc-bg);
  box-shadow: var(--cc-shadow);
  padding: calc(var(--cc-space) * 1.25);
  animation: cc-in 0.3s ease both;
}
.cc-banner[hidden] { display: none; }

.cc-banner--bar { left: 0; right: 0; border-radius: 0; }
.cc-banner--bar.cc-pos-top { top: 0; border-bottom: 1px solid var(--cc-border); }
.cc-banner--bar.cc-pos-bottom { bottom: 0; border-top: 1px solid var(--cc-border); }
.cc-banner--bar .cc-banner__inner {
  max-width: 74rem;
  margin-inline: auto;
  display: flex;
  align-items: center;
  gap: calc(var(--cc-space) * 1.5);
  flex-wrap: wrap;
}
.cc-banner--bar .cc-banner__body { flex: 1 1 24rem; min-width: 0; }
.cc-banner--bar .cc-banner__message { margin-bottom: 0; }

.cc-banner--card {
  width: min(23.5rem, calc(100vw - 2rem));
  border: 1px solid var(--cc-border);
  border-radius: var(--cc-radius);
}
.cc-banner--card.cc-pos-bottom-left { left: 1rem; bottom: 1rem; }
.cc-banner--card.cc-pos-bottom-right { right: 1rem; bottom: 1rem; }
.cc-banner--card.cc-pos-top-left { left: 1rem; top: 1rem; }
.cc-banner--card.cc-pos-top-right { right: 1rem; top: 1rem; }

dialog.cc-banner--modal {
  inset: 0;
  margin: auto;
  width: min(26rem, calc(100vw - 2rem));
  border: 1px solid var(--cc-border);
  border-radius: var(--cc-radius);
  padding: calc(var(--cc-space) * 1.5);
}
dialog.cc-banner--modal::backdrop { background: rgba(15, 23, 42, 0.45); }

.cc-banner__title {
  margin: 0 0 calc(var(--cc-space) * 0.5);
  font-size: 1.08em;
  font-weight: 700;
}
.cc-banner__message {
  margin: 0 0 var(--cc-space);
  color: var(--cc-muted);
}
.cc-link { color: var(--cc-accent); text-decoration: underline; text-underline-offset: 2px; }

/* ── Buttons ────────────────────────────────────────────────────── */

.cc-actions {
  display: flex;
  gap: calc(var(--cc-space) * 0.6);
  flex-wrap: wrap;
  align-items: center;
}

.cc-btn {
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  padding: calc(var(--cc-space) * 0.55) calc(var(--cc-space) * 1.05);
  border-radius: calc(var(--cc-radius) * 0.75);
  border: 1px solid transparent;
  transition: filter 0.15s ease, background-color 0.15s ease;
}
.cc-btn--primary { background: var(--cc-accent); color: var(--cc-accent-text); }
.cc-btn--primary:hover { filter: brightness(0.92); }
.cc-btn--secondary {
  ${secondaryButtonCss(s.secondaryStyle)}
}
.cc-btn--secondary:hover { background: color-mix(in srgb, var(--cc-text) 8%, transparent); }

.cc-btn:focus-visible, .cc-fab:focus-visible, .cc-modal__close:focus-visible, .cc-link:focus-visible {
  outline: 2px solid var(--cc-accent);
  outline-offset: 2px;
}

/* ── Preferences modal ──────────────────────────────────────────── */

dialog.cc-modal {
  inset: 0;
  margin: auto;
  width: min(30rem, calc(100vw - 2rem));
  max-height: min(85vh, 42rem);
  background: var(--cc-bg);
  border: 1px solid var(--cc-border);
  border-radius: var(--cc-radius);
  box-shadow: var(--cc-shadow);
  padding: 0;
}
dialog.cc-modal::backdrop { background: rgba(15, 23, 42, 0.45); }

.cc-modal__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space);
  padding: calc(var(--cc-space) * 1.25) calc(var(--cc-space) * 1.25) 0;
}
.cc-modal__title { margin: 0; font-size: 1.15em; font-weight: 700; }
.cc-modal__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: calc(var(--cc-radius) * 0.5);
  background: transparent;
  color: var(--cc-muted);
  cursor: pointer;
  font-size: 20px;
  line-height: 1;
}
.cc-modal__close:hover { background: color-mix(in srgb, var(--cc-text) 8%, transparent); }
.cc-modal__intro {
  margin: calc(var(--cc-space) * 0.5) 0 0;
  padding-inline: calc(var(--cc-space) * 1.25);
  color: var(--cc-muted);
  font-size: 0.9em;
}

.cc-cats {
  list-style: none;
  margin: 0;
  padding: var(--cc-space) calc(var(--cc-space) * 1.25);
  display: flex;
  flex-direction: column;
  gap: calc(var(--cc-space) * 0.6);
  overflow-y: auto;
  max-height: 46vh;
}
.cc-cat {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--cc-space);
  border: 1px solid var(--cc-border);
  border-radius: calc(var(--cc-radius) * 0.75);
  padding: calc(var(--cc-space) * 0.85);
}
.cc-cat__name { margin: 0; font-weight: 650; font-size: 0.95em; }
.cc-cat__badge {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--cc-accent) 14%, transparent);
  color: var(--cc-accent);
  font-size: 0.72em;
  font-weight: 700;
  vertical-align: middle;
}
.cc-cat__desc { margin: 2px 0 0; font-size: 0.85em; color: var(--cc-muted); }

.cc-switch { position: relative; flex-shrink: 0; width: 44px; height: 24px; }
.cc-switch input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.cc-switch input:disabled { cursor: not-allowed; }
.cc-switch__track {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--cc-text) 24%, transparent);
  transition: background-color 0.15s ease;
  pointer-events: none;
}
.cc-switch__track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transition: transform 0.15s ease;
}
.cc-switch input:checked + .cc-switch__track { background: var(--cc-accent); }
.cc-switch input:checked + .cc-switch__track::after { transform: translateX(20px); }
.cc-switch input:disabled + .cc-switch__track { opacity: 0.55; }
.cc-switch input:focus-visible + .cc-switch__track {
  outline: 2px solid var(--cc-accent);
  outline-offset: 2px;
}

.cc-modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: calc(var(--cc-space) * 0.6);
  flex-wrap: wrap;
  padding: 0 calc(var(--cc-space) * 1.25) calc(var(--cc-space) * 1.25);
}

/* ── Floating cookie-settings button ────────────────────────────── */

.cc-fab {
  position: fixed;
  z-index: 2147482999;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  background: var(--cc-fab-bg);
  color: var(--cc-fab-icon);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
  transition: transform 0.15s ease;
}
.cc-fab[hidden] { display: none; }
.cc-fab:hover { transform: scale(1.06); }
.cc-fab--circle { border-radius: 50%; }
.cc-fab--rounded { border-radius: max(8px, var(--cc-radius)); }
.cc-fab--sm { width: 44px; height: 44px; }
.cc-fab--md { width: 52px; height: 52px; }
.cc-fab--lg { width: 60px; height: 60px; }
.cc-fab svg { width: 55%; height: 55%; }
.cc-fab.cc-pos-bottom-left { left: 1rem; bottom: 1rem; }
.cc-fab.cc-pos-bottom-right { right: 1rem; bottom: 1rem; }
.cc-fab.cc-pos-top-left { left: 1rem; top: 1rem; }
.cc-fab.cc-pos-top-right { right: 1rem; top: 1rem; }

/* ── Motion & small screens ─────────────────────────────────────── */

@keyframes cc-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 480px) {
  .cc-banner--card {
    width: auto;
    left: 0.75rem;
    right: 0.75rem;
    top: auto;
    bottom: 0.75rem;
  }
  .cc-actions .cc-btn { flex: 1 1 auto; text-align: center; }
  .cc-modal__actions .cc-btn { flex: 1 1 auto; }
}

@media (prefers-reduced-motion: reduce) {
  .cc-banner { animation: none; }
  .cc-btn, .cc-fab, .cc-switch__track, .cc-switch__track::after { transition: none; }
}
`;
}
```

- [ ] **Step 2: Create `templates/js.ts`**

```ts
// js.ts — generates cookie-consent.js: a dependency-free consent manager with the widget CSS inlined.
// The runtime handles: consent persistence (versioned, expiring, storage-safe), script/iframe
// blocking, Google Consent Mode v2, GPC, banner + preferences <dialog> + FAB, and a public API.
import type { CcSettings } from '../logic';
import { OPTIONAL_CATEGORY_IDS, clampExpiry, isSafePolicyUrl, normalizeHex } from '../logic';

interface RuntimeCategory {
  id: string;
  name: string;
  description: string;
  required: boolean;
}

interface RuntimeConfig {
  version: string;
  expiryDays: number;
  layout: CcSettings['layout'];
  position: CcSettings['position'];
  acceptFirst: boolean;
  equalButtons: boolean;
  showReject: boolean;
  showPreferences: boolean;
  googleConsentMode: boolean;
  respectGpc: boolean;
  fab: { position: string; size: string; shape: string; label: string } | null;
  text: {
    title: string;
    message: string;
    accept: string;
    reject: string;
    preferences: string;
    save: string;
    modalTitle: string;
    modalIntro: string;
    policyText: string;
    policyUrl: string;
  };
  categories: RuntimeCategory[];
}

function buildRuntimeConfig(s: CcSettings): RuntimeConfig {
  const categories: RuntimeCategory[] = [
    { id: 'necessary', name: s.necessaryName, description: s.necessaryDescription, required: true },
    ...OPTIONAL_CATEGORY_IDS
      .filter(id => s.categories[id].enabled)
      .map(id => ({
        id,
        name: s.categories[id].name,
        description: s.categories[id].description,
        required: false,
      })),
  ];

  return {
    version: s.consentVersion.trim() || '1',
    expiryDays: clampExpiry(s.expiryDays),
    layout: s.layout,
    position: s.position,
    acceptFirst: s.acceptFirst,
    equalButtons: s.equalButtons,
    showReject: s.showReject,
    showPreferences: s.showPreferences,
    googleConsentMode: s.googleConsentMode,
    respectGpc: s.respectGpc,
    fab: s.fabEnabled
      ? { position: s.fabPosition, size: s.fabSize, shape: s.fabShape, label: s.fabLabel.trim() || 'Cookie settings' }
      : null,
    text: {
      title: s.title,
      message: s.message,
      accept: s.acceptLabel,
      reject: s.rejectLabel,
      preferences: s.preferencesLabel,
      save: s.saveLabel,
      modalTitle: s.modalTitle,
      modalIntro: s.modalIntro,
      policyText: s.policyLinkText,
      policyUrl: isSafePolicyUrl(s.policyLinkUrl) ? s.policyLinkUrl.trim() : '',
    },
    categories,
  };
}

/** `<` → < so embedded JSON can never contain a literal `</script>`. */
function inlineSafe(json: string): string {
  return json.replace(/</g, '\\u003c');
}

export function buildWidgetJs(s: CcSettings, css: string): string {
  const config = inlineSafe(JSON.stringify(buildRuntimeConfig(s), null, 2));
  const cssJson = inlineSafe(JSON.stringify(css));

  return `/*!
 * cookie-consent.js — generated by the Cookie Consent Builder (dev-tools)
 * Self-contained: injects its own styles, manages consent, blocks scripts.
 *
 * Block a script until consent:  <script type="text/plain" data-cc="analytics" src="..."></scr` + `ipt>
 * Block an iframe until consent: <iframe data-cc="marketing" data-cc-src="..."></iframe>
 * API: window.CookieConsent — getConsent(), isAllowed(cat), acceptAll(), rejectAll(),
 *      openPreferences(), show(), reset(). Event: document "cc:consent" (detail.categories).
 */
(function () {
  'use strict';

  var CONFIG = ${config};

  var CSS = ${cssJson};

  var STORAGE_KEY = 'cc-consent';

  /* ── Google Consent Mode v2: defaults must run before any gtag loads ── */
  if (CONFIG.googleConsentMode) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      functionality_storage: 'denied',
      personalization_storage: 'denied',
      security_storage: 'granted',
      wait_for_update: 500
    });
  }

  var gpcActive = CONFIG.respectGpc && navigator.globalPrivacyControl === true;

  /* ── Storage: localStorage with cookie fallback; both may be blocked ── */

  function readRaw() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      if (v) return v;
    } catch (e) { /* blocked */ }
    try {
      var m = document.cookie.match(new RegExp('(?:^|; )' + STORAGE_KEY + '=([^;]*)'));
      if (m) return decodeURIComponent(m[1]);
    } catch (e) { /* blocked */ }
    return null;
  }

  function writeRaw(value) {
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* blocked */ }
    try {
      var maxAge = CONFIG.expiryDays * 86400;
      document.cookie = STORAGE_KEY + '=' + encodeURIComponent(value) +
        '; path=/; max-age=' + maxAge + '; SameSite=Lax';
    } catch (e) { /* blocked */ }
  }

  function clearRaw() {
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* blocked */ }
    try { document.cookie = STORAGE_KEY + '=; path=/; max-age=0; SameSite=Lax'; } catch (e) { /* blocked */ }
  }

  function getStoredConsent() {
    var raw = readRaw();
    if (!raw) return null;
    try {
      var data = JSON.parse(raw);
      if (!data || data.v !== CONFIG.version) return null;
      if (typeof data.ts !== 'number' || Date.now() - data.ts > CONFIG.expiryDays * 86400000) return null;
      if (typeof data.categories !== 'object' || data.categories === null) return null;
      return data.categories;
    } catch (e) {
      return null;
    }
  }

  function storeConsent(categories) {
    writeRaw(JSON.stringify({ v: CONFIG.version, ts: Date.now(), categories: categories }));
  }

  /* ── Consent application: unblock, signal, persist ── */

  function unblockScripts(categories) {
    var blocked = document.querySelectorAll('script[type="text/plain"][data-cc]');
    for (var i = 0; i < blocked.length; i++) {
      var tpl = blocked[i];
      var cat = tpl.getAttribute('data-cc');
      if (!categories[cat] || tpl.getAttribute('data-cc-activated')) continue;
      tpl.setAttribute('data-cc-activated', 'true');
      var script = document.createElement('script');
      for (var a = 0; a < tpl.attributes.length; a++) {
        var attr = tpl.attributes[a];
        if (attr.name === 'type' || attr.name === 'data-cc' || attr.name === 'data-cc-activated') continue;
        script.setAttribute(attr.name, attr.value);
      }
      if (!tpl.getAttribute('src')) script.textContent = tpl.textContent;
      tpl.parentNode.insertBefore(script, tpl.nextSibling);
    }
    var frames = document.querySelectorAll('iframe[data-cc][data-cc-src]');
    for (var j = 0; j < frames.length; j++) {
      var frame = frames[j];
      var fcat = frame.getAttribute('data-cc');
      if (categories[fcat] && !frame.getAttribute('src')) {
        frame.setAttribute('src', frame.getAttribute('data-cc-src'));
      }
    }
  }

  function updateConsentMode(categories) {
    if (!CONFIG.googleConsentMode) return;
    var g = function (allowed) { return allowed ? 'granted' : 'denied'; };
    window.gtag('consent', 'update', {
      ad_storage: g(!!categories.marketing),
      ad_user_data: g(!!categories.marketing),
      ad_personalization: g(!!categories.marketing),
      analytics_storage: g(!!categories.analytics),
      functionality_storage: g(!!categories.functional),
      personalization_storage: g(!!categories.functional)
    });
  }

  function applyConsent(categories, persist) {
    categories.necessary = true;
    if (gpcActive) categories.marketing = false;
    if (persist !== false) storeConsent(categories);
    state.consent = categories;
    unblockScripts(categories);
    updateConsentMode(categories);
    try {
      document.dispatchEvent(new CustomEvent('cc:consent', { detail: { categories: categories } }));
    } catch (e) { /* CustomEvent unavailable — ignore */ }
  }

  function allCategories(value) {
    var out = {};
    for (var i = 0; i < CONFIG.categories.length; i++) {
      var c = CONFIG.categories[i];
      out[c.id] = c.required ? true : value;
    }
    return out;
  }

  /* ── DOM helpers ── */

  function el(tag, className, attrs) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
      }
    }
    return node;
  }

  function btn(label, variant, onClick) {
    var b = el('button', 'cc-btn cc-btn--' + variant, { type: 'button' });
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  /* Static markup only — never receives user-provided strings. */
  var COOKIE_ICON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path d="M21.5 12.5a9.5 9.5 0 1 1-10-9.95 3.5 3.5 0 0 0 4 3.95 3.5 3.5 0 0 0 3.5 3.5c.9 0 1.75-.34 2.4-.9.07.46.1.93.1 1.4Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>' +
    '<circle cx="9" cy="9" r="1" fill="currentColor"/>' +
    '<circle cx="8" cy="14.5" r="1" fill="currentColor"/>' +
    '<circle cx="13" cy="13" r="1" fill="currentColor"/>' +
    '<circle cx="14.5" cy="17" r="1" fill="currentColor"/>' +
    '</svg>';

  var state = { consent: null, root: null, banner: null, modal: null, fab: null };

  /* ── Banner ── */

  function buildBanner() {
    var isModal = CONFIG.layout === 'modal';
    var banner;
    if (isModal) {
      banner = el('dialog', 'cc-banner cc-banner--modal', { 'aria-label': CONFIG.text.title });
      banner.addEventListener('close', function () {
        banner.hidden = true;
        syncFab();
      });
    } else {
      banner = el('div', 'cc-banner cc-banner--' + CONFIG.layout + ' cc-pos-' + CONFIG.position, {
        role: 'region',
        'aria-label': CONFIG.text.title
      });
    }

    var inner = el('div', 'cc-banner__inner');
    var body = el('div', 'cc-banner__body');

    var title = el('p', 'cc-banner__title');
    title.textContent = CONFIG.text.title;
    body.appendChild(title);

    var message = el('p', 'cc-banner__message');
    message.textContent = CONFIG.text.message + ' ';
    if (CONFIG.text.policyUrl) {
      var link = el('a', 'cc-link', {
        href: CONFIG.text.policyUrl,
        target: '_blank',
        rel: 'noopener noreferrer'
      });
      link.textContent = CONFIG.text.policyText;
      message.appendChild(link);
    }
    body.appendChild(message);

    var actions = el('div', 'cc-actions');
    var acceptBtn = btn(CONFIG.text.accept, 'primary', function () {
      applyConsent(allCategories(true));
      closeBanner();
    });
    var rejectBtn = null;
    if (CONFIG.showReject) {
      rejectBtn = btn(CONFIG.text.reject, CONFIG.equalButtons ? 'primary' : 'secondary', function () {
        applyConsent(allCategories(false));
        closeBanner();
      });
    }
    if (CONFIG.acceptFirst) {
      actions.appendChild(acceptBtn);
      if (rejectBtn) actions.appendChild(rejectBtn);
    } else {
      if (rejectBtn) actions.appendChild(rejectBtn);
      actions.appendChild(acceptBtn);
    }
    if (CONFIG.showPreferences) {
      actions.appendChild(btn(CONFIG.text.preferences, 'secondary', openPreferences));
    }

    inner.appendChild(body);
    inner.appendChild(actions);
    banner.appendChild(inner);
    return banner;
  }

  function showBanner() {
    state.banner.hidden = false;
    if (CONFIG.layout === 'modal' && !state.banner.open) {
      try { state.banner.showModal(); } catch (e) { state.banner.setAttribute('open', ''); }
    }
    syncFab();
  }

  function closeBanner() {
    if (CONFIG.layout === 'modal' && state.banner.open) state.banner.close();
    state.banner.hidden = true;
    syncFab();
  }

  /* ── Preferences modal ── */

  function buildModal() {
    var modal = el('dialog', 'cc-modal', { 'aria-labelledby': 'cc-modal-title' });
    modal.addEventListener('close', syncFab);

    var head = el('div', 'cc-modal__head');
    var heading = el('h2', 'cc-modal__title', { id: 'cc-modal-title' });
    heading.textContent = CONFIG.text.modalTitle;
    var close = el('button', 'cc-modal__close', { type: 'button', 'aria-label': 'Close' });
    close.textContent = '\\u00d7';
    close.addEventListener('click', function () { modal.close(); });
    head.appendChild(heading);
    head.appendChild(close);
    modal.appendChild(head);

    var intro = el('p', 'cc-modal__intro');
    intro.textContent = CONFIG.text.modalIntro;
    modal.appendChild(intro);

    var list = el('ul', 'cc-cats');
    for (var i = 0; i < CONFIG.categories.length; i++) {
      var cat = CONFIG.categories[i];
      var gpcLocked = gpcActive && cat.id === 'marketing';
      var item = el('li', 'cc-cat');

      var catBody = el('div', 'cc-cat__body');
      var name = el('p', 'cc-cat__name');
      name.textContent = cat.name;
      if (cat.required) {
        var badge = el('span', 'cc-cat__badge');
        badge.textContent = 'Always active';
        name.appendChild(badge);
      }
      var desc = el('p', 'cc-cat__desc');
      desc.textContent = cat.description + (gpcLocked
        ? ' Disabled by your browser\\u2019s Global Privacy Control signal.'
        : '');
      catBody.appendChild(name);
      catBody.appendChild(desc);

      var toggle = el('label', 'cc-switch');
      var input = el('input', '', { type: 'checkbox', 'data-cc-cat': cat.id, 'aria-label': cat.name });
      if (cat.required) {
        input.checked = true;
        input.disabled = true;
      }
      if (gpcLocked) input.disabled = true;
      toggle.appendChild(input);
      toggle.appendChild(el('span', 'cc-switch__track'));

      item.appendChild(catBody);
      item.appendChild(toggle);
      list.appendChild(item);
    }
    modal.appendChild(list);

    var actions = el('div', 'cc-modal__actions');
    actions.appendChild(btn(CONFIG.text.reject, 'secondary', function () {
      applyConsent(allCategories(false));
      modal.close();
      closeBanner();
    }));
    actions.appendChild(btn(CONFIG.text.accept, 'secondary', function () {
      applyConsent(allCategories(true));
      modal.close();
      closeBanner();
    }));
    actions.appendChild(btn(CONFIG.text.save, 'primary', function () {
      var out = {};
      var inputs = modal.querySelectorAll('input[data-cc-cat]');
      for (var n = 0; n < inputs.length; n++) {
        out[inputs[n].getAttribute('data-cc-cat')] = inputs[n].checked;
      }
      applyConsent(out);
      modal.close();
      closeBanner();
    }));
    modal.appendChild(actions);

    return modal;
  }

  function syncModalToggles() {
    var consent = state.consent || {};
    var inputs = state.modal.querySelectorAll('input[data-cc-cat]');
    for (var i = 0; i < inputs.length; i++) {
      var input = inputs[i];
      if (input.disabled && input.checked) continue; /* required stays on */
      input.checked = !!consent[input.getAttribute('data-cc-cat')];
    }
  }

  function openPreferences() {
    if (CONFIG.layout === 'modal' && state.banner.open) state.banner.close();
    syncModalToggles();
    if (!state.modal.open) {
      try { state.modal.showModal(); } catch (e) { state.modal.setAttribute('open', ''); }
    }
    syncFab();
  }

  /* ── Floating cookie-settings button ── */

  function buildFab() {
    if (!CONFIG.fab) return null;
    var fab = el('button',
      'cc-fab cc-fab--' + CONFIG.fab.size + ' cc-fab--' + CONFIG.fab.shape + ' cc-pos-' + CONFIG.fab.position,
      { type: 'button', 'aria-label': CONFIG.fab.label, title: CONFIG.fab.label });
    fab.innerHTML = COOKIE_ICON;
    fab.addEventListener('click', openPreferences);
    fab.hidden = true;
    return fab;
  }

  function bannerVisible() {
    if (!state.banner || state.banner.hidden) return false;
    if (CONFIG.layout === 'modal') return state.banner.open === true;
    return true;
  }

  function syncFab() {
    if (!state.fab) return;
    state.fab.hidden = bannerVisible() || (state.modal && state.modal.open === true);
  }

  /* ── Init & public API ── */

  function init() {
    if (state.root) return;

    var style = document.createElement('style');
    style.id = 'cc-styles';
    style.textContent = CSS;
    document.head.appendChild(style);

    state.root = el('div', 'cc-root');
    state.banner = buildBanner();
    state.banner.hidden = true;
    state.modal = buildModal();
    state.fab = buildFab();
    state.root.appendChild(state.banner);
    state.root.appendChild(state.modal);
    if (state.fab) state.root.appendChild(state.fab);
    document.body.appendChild(state.root);

    var stored = getStoredConsent();
    if (stored) {
      applyConsent(stored, false); /* keep original timestamp */
    } else {
      showBanner();
    }
    syncFab();
  }

  window.CookieConsent = {
    getConsent: function () {
      return state.consent ? JSON.parse(JSON.stringify(state.consent)) : null;
    },
    isAllowed: function (category) {
      return !!(state.consent && state.consent[category]);
    },
    acceptAll: function () {
      applyConsent(allCategories(true));
      if (state.modal && state.modal.open) state.modal.close();
      closeBanner();
    },
    rejectAll: function () {
      applyConsent(allCategories(false));
      if (state.modal && state.modal.open) state.modal.close();
      closeBanner();
    },
    openPreferences: openPreferences,
    show: showBanner,
    reset: function () {
      clearRaw();
      state.consent = null;
      showBanner();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
`;
}
```

Note the `'</scr' + 'ipt>'` split in the header comment — it keeps the literal out of the generated file's own parsing context AND out of this template. Do not "simplify" it.

- [ ] **Step 3: Create `templates/docs.ts`**

```ts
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
```

- [ ] **Step 4: Create `templates/index.ts`**

```ts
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
  if (window.CookieConsent) {
    if (state === 'preferences') window.CookieConsent.openPreferences();
    if (state === 'fab') window.CookieConsent.acceptAll();
  }
})();
</script>
</body>
</html>`;
}
```

Note: the chip keys come from the runtime's own category ids (never user-typed names), so `innerHTML` here is safe; everything user-typed stays inside the widget where `textContent` is used.

- [ ] **Step 5: Type-check**

Run: `npm run check`
Expected: 0 errors. (Visual verification of the generated widget happens in Task 3's preview — these are pure string builders.)

- [ ] **Step 6: Commit**

```bash
git add src/components/tools/cookie-consent-builder/templates
git commit -m "feat(cookie-consent): generate widget CSS, consent runtime JS, docs, and preview document"
```

### Task 3: Page scaffolding, hook, live preview, and tool CSS

**Files:**
- Create: `src/components/tools/cookie-consent-builder/useCookieConsent.ts`
- Create: `src/components/tools/cookie-consent-builder/PreviewPanel.tsx`
- Create: `src/components/tools/cookie-consent-builder/CookieConsentBuilder.tsx`
- Create: `src/styles/tools/cookie-consent-builder.css`
- Modify: `src/pages/cookie-consent-builder.astro` (replace whole file)
- Modify: `src/styles/global.css` (one import line)

**Interfaces:**
- Consumes: Task 1 (`logic.ts`), Task 2 (`templates/`), `@/lib/storage`, `@/lib/clipboard`, `@/lib/download`.
- Produces (used by Tasks 4–8):
  - `useCookieConsent(): UseCookieConsentReturn` — full hook (written completely now; later tasks only consume it)
  - `type PreviewViewport = 'desktop' | 'mobile'`, `type CodeTab = 'setup' | 'js' | 'css' | 'react'`
  - Island root with `<div className="ccb-left" />` that Task 4 fills with form sections
  - The **complete** `ccb-*` stylesheet (all classes for every later task are defined here, once)

- [ ] **Step 1: Create `useCookieConsent.ts`**

```ts
// useCookieConsent.ts — React state & wiring for the Cookie Consent Builder island.
import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  DEFAULT_SETTINGS,
  coercePosition,
  computeCompliance,
  type BannerLayout,
  type CategoryConfig,
  type CcSettings,
  type ComplianceReport,
  type OptionalCategoryId,
  type SectionId,
  type ThemePreset,
} from './logic';
import { buildOutput, buildPreviewSrcdoc, type CcOutput, type PreviewState } from './templates';
import { storageGet, storageSet, storageRemove } from '@/lib/storage';
import { copyText } from '@/lib/clipboard';
import { downloadBlob } from '@/lib/download';

export type PreviewViewport = 'desktop' | 'mobile';
export type CodeTab = 'setup' | 'js' | 'css' | 'react';

const SETTINGS_KEY = 'ccb-settings';

function loadSettings(): CcSettings {
  const saved = storageGet<Partial<CcSettings>>(SETTINGS_KEY);
  if (!saved) return DEFAULT_SETTINGS;
  // Deep-merge categories so newly added defaults survive old saved payloads.
  const categories = { ...DEFAULT_SETTINGS.categories };
  if (saved.categories) {
    for (const id of Object.keys(categories) as OptionalCategoryId[]) {
      categories[id] = { ...categories[id], ...(saved.categories[id] ?? {}) };
    }
  }
  return { ...DEFAULT_SETTINGS, ...saved, categories };
}

export interface UseCookieConsentReturn {
  settings: CcSettings;
  output: CcOutput;
  compliance: ComplianceReport;
  previewSrcdoc: string;
  previewState: PreviewState;
  viewport: PreviewViewport;
  previewKey: number;
  codeTab: CodeTab;
  copiedSection: string | null;
  openSections: SectionId[];
  setField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  setCategory: (id: OptionalCategoryId, patch: Partial<CategoryConfig>) => void;
  setLayout: (layout: BannerLayout) => void;
  applyPreset: (preset: ThemePreset) => void;
  resetAll: () => void;
  setPreviewState: (state: PreviewState) => void;
  setViewport: (viewport: PreviewViewport) => void;
  restartPreview: () => void;
  setCodeTab: (tab: CodeTab) => void;
  toggleSection: (id: SectionId) => void;
  openSection: (id: SectionId) => void;
  copy: (section: string, text: string) => Promise<void>;
  downloadZip: () => Promise<void>;
}

export function useCookieConsent(): UseCookieConsentReturn {
  const [settings, setSettings] = useState<CcSettings>(loadSettings);
  const [debouncedSettings, setDebouncedSettings] = useState<CcSettings>(settings);
  const [previewState, setPreviewState] = useState<PreviewState>('banner');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [previewKey, setPreviewKey] = useState(0);
  const [codeTab, setCodeTab] = useState<CodeTab>('setup');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<SectionId[]>(['content']);

  // Persist builder settings (debounced, same pattern as favicon-generator)
  useEffect(() => {
    const timer = setTimeout(() => storageSet(SETTINGS_KEY, settings), 400);
    return () => clearTimeout(timer);
  }, [settings]);

  // Debounce the preview document so typing doesn't thrash the iframe
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSettings(settings), 250);
    return () => clearTimeout(timer);
  }, [settings]);

  const output = useMemo(() => buildOutput(settings), [settings]);
  const compliance = useMemo(() => computeCompliance(settings), [settings]);
  const previewSrcdoc = useMemo(
    () => buildPreviewSrcdoc(buildOutput(debouncedSettings).js, previewState),
    [debouncedSettings, previewState],
  );

  const setField = useCallback(<K extends keyof CcSettings>(key: K, value: CcSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const setCategory = useCallback((id: OptionalCategoryId, patch: Partial<CategoryConfig>) => {
    setSettings(prev => ({
      ...prev,
      categories: { ...prev.categories, [id]: { ...prev.categories[id], ...patch } },
    }));
  }, []);

  const setLayout = useCallback((layout: BannerLayout) => {
    setSettings(prev => ({ ...prev, layout, position: coercePosition(layout, prev.position) }));
  }, []);

  const applyPreset = useCallback((preset: ThemePreset) => {
    setSettings(prev => ({ ...prev, ...preset.colors }));
  }, []);

  const resetAll = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    storageRemove(SETTINGS_KEY);
    setPreviewKey(k => k + 1);
  }, []);

  const restartPreview = useCallback(() => {
    setPreviewKey(k => k + 1);
  }, []);

  const toggleSection = useCallback((id: SectionId) => {
    setOpenSections(prev => (prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]));
  }, []);

  const openSection = useCallback((id: SectionId) => {
    setOpenSections(prev => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const copy = useCallback(async (section: string, text: string) => {
    const success = await copyText(text);
    if (success) {
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1600);
    }
  }, []);

  const downloadZip = useCallback(async () => {
    const { createZip } = await import('@/lib/zip');
    const blob = await createZip([
      { name: 'cookie-consent.js', data: output.js },
      { name: 'cookie-consent.css', data: output.css },
      { name: 'README.md', data: output.readme },
      { name: 'example.html', data: output.exampleHtml },
    ]);
    downloadBlob(blob, 'cookie-consent.zip');
  }, [output]);

  return {
    settings, output, compliance, previewSrcdoc, previewState, viewport, previewKey,
    codeTab, copiedSection, openSections,
    setField, setCategory, setLayout, applyPreset, resetAll,
    setPreviewState, setViewport, restartPreview, setCodeTab,
    toggleSection, openSection, copy, downloadZip,
  };
}
```

Note: `createZip` is imported inside `downloadZip` (lazy) so fflate never loads until a ZIP is requested — but `@/lib/zip` itself already lazy-imports fflate, so a top-level import would also be acceptable; keep the dynamic import anyway for symmetry with the other tools.

- [ ] **Step 2: Create `PreviewPanel.tsx`**

```tsx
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
```

- [ ] **Step 3: Create `CookieConsentBuilder.tsx` (island root — left column filled in Task 4)**

```tsx
import { tools } from '@/data/tools';
import { useCookieConsent } from './useCookieConsent';
import { PreviewPanel } from './PreviewPanel';

const RELATED_SLUGS = ['legal-pages-generator', 'seo-package-generator', 'website-launch-checklist'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'legal-pages-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
      <path d="M14 2v6h6M9 13h6M9 17h6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
  'website-launch-checklist': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m8 12 3 3 5-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};

export function CookieConsentBuilder() {
  const cc = useCookieConsent();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  return (
    <div className="ccb-root">

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="ccb-hero">
        <span className="ccb-hero__live" aria-label="Status: Live">Live</span>
        <div className="ccb-hero__inner">
          <div className="ccb-hero__icon-wrap">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M21.5 12.5a9.5 9.5 0 1 1-10-9.95 3.5 3.5 0 0 0 4 3.95 3.5 3.5 0 0 0 3.5 3.5c.9 0 1.75-.34 2.4-.9.07.46.1.93.1 1.4Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
              <circle cx="9" cy="9" r="1" fill="currentColor"/>
              <circle cx="8" cy="14.5" r="1" fill="currentColor"/>
              <circle cx="13" cy="13" r="1" fill="currentColor"/>
              <circle cx="14.5" cy="17" r="1" fill="currentColor"/>
            </svg>
          </div>
          <div className="ccb-hero__content">
            <div className="ccb-hero__top-row">
              <span className="ccb-hero__category">Legal</span>
            </div>
            <h1 className="ccb-hero__title">Cookie Consent Builder</h1>
            <p className="ccb-hero__desc">
              Design a branded cookie banner, preferences modal and floating settings
              button — then export a complete, dependency-free consent solution with
              script blocking, consent persistence and Google Consent Mode v2.
            </p>
            <p className="ccb-hero__privacy">
              <span className="ccb-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Everything is generated in your browser. Nothing leaves your device.
            </p>
          </div>
        </div>
      </div>

      {/* ── Two-column workspace ─────────────────────────────────────── */}
      <div className="ccb-layout">
        <div className="ccb-left">
          {/* Form sections are added in Tasks 4–6 */}
        </div>

        <div className="ccb-right">
          <div className="ccb-output-stack">
            <PreviewPanel
              srcdoc={cc.previewSrcdoc}
              state={cc.previewState}
              viewport={cc.viewport}
              fabEnabled={cc.settings.fabEnabled}
              previewKey={cc.previewKey}
              onState={cc.setPreviewState}
              onViewport={cc.setViewport}
              onRestart={cc.restartPreview}
            />
          </div>
        </div>
      </div>

      {/* ── About + Related ──────────────────────────────────────────── */}
      <div className="ccb-about-related">
        <div className="ccb-about">
          <h2 className="ccb-section-title">About this tool</h2>
          <p className="ccb-about__body">
            Most free cookie banner generators hand you static HTML and CSS and stop
            there. This one generates the whole consent layer: a banner, a preferences
            modal with per-category switches, a floating cookie button to change your
            mind later, versioned consent storage with expiry, script and iframe
            blocking, Google Consent Mode v2 signals, and a small JS API — in one
            dependency-free file. The preview runs the exact code you download.
            Not legal advice: review your final setup for your jurisdiction.
          </p>
          <div className="ccb-about__perfect-for">
            <p className="ccb-about__perfect-label">Perfect for</p>
            <div className="ccb-about__tags">
              {['Landing pages', 'SaaS products', 'Blogs', 'E-commerce', 'Client sites'].map(tag => (
                <span key={tag} className="ccb-about__tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="ccb-related">
          <h2 className="ccb-section-title">Related tools</h2>
          <div className="ccb-related-list">
            {relatedTools.map(tool => (
              <a key={tool.slug} href={`/${tool.slug}`} className="ccb-related-item">
                <span
                  className="ccb-related-icon"
                  style={{ backgroundColor: tool.accent.subtle, color: tool.accent.color }}
                  aria-hidden="true"
                >
                  {RELATED_ICONS[tool.slug] ?? null}
                </span>
                <div className="ccb-related-content">
                  <span className="ccb-related-name">{tool.title}</span>
                  <span className="ccb-related-desc">{tool.shortDescription}</span>
                </div>
                <svg className="ccb-related-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
```

- [ ] **Step 4: Replace `src/pages/cookie-consent-builder.astro`**

```astro
---
import ToolLayout from "@/layouts/ToolLayout.astro";
import { getTool } from "@/data/tools";
import { CookieConsentBuilder as CookieConsentBuilderIsland } from "@/components/tools/cookie-consent-builder/CookieConsentBuilder";

const tool = getTool("cookie-consent-builder");
---

<ToolLayout tool={tool} hideHeader={true}>
  <CookieConsentBuilderIsland client:load />
</ToolLayout>
```

- [ ] **Step 5: Add the stylesheet import to `src/styles/global.css`**

Add after the favicon-generator line:

```css
@import "./tools/cookie-consent-builder.css"  layer(components);
```

- [ ] **Step 6: Create `src/styles/tools/cookie-consent-builder.css` (complete — all later tasks' classes included)**

This file is written once, in full, so Tasks 4–8 are TSX-only. It mirrors the structure and visual language of `seo-package-generator.css` but uses `var(--tool-color)` (orange, provided by ToolLayout) instead of hardcoded hues.

```css
/* ================================================================== */
/* COOKIE CONSENT BUILDER — .ccb-* namespace                          */
/* ================================================================== */

.ccb-root {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding-bottom: var(--space-16);
}

/* ---- Hero -------------------------------------------------------- */

.ccb-hero {
  padding-block: var(--space-6) var(--space-8);
  border-bottom: 1px solid var(--color-border);
  margin-bottom: var(--space-2);
  position: relative;
  isolation: isolate;
}

.ccb-hero::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse 88% 90% at 52% 50%,
    color-mix(in srgb, var(--tool-color) 8%, transparent) 0%,
    color-mix(in srgb, var(--tool-color-muted) 5%, transparent) 42%,
    transparent 65%
  );
  pointer-events: none;
  z-index: 0;
}

.ccb-hero > * { position: relative; z-index: 1; }

.ccb-hero__inner {
  display: flex;
  align-items: flex-start;
  gap: var(--space-5);
}

.ccb-hero__icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  flex-shrink: 0;
  background-color: var(--white);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-xl);
  color: var(--tool-color);
  box-shadow: var(--shadow-sm);
}

.ccb-hero__content { flex: 1; min-width: 0; padding-top: var(--space-1); }

.ccb-hero__top-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-2);
}

.ccb-hero__category {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--tool-color);
}

.ccb-hero__live {
  position: absolute;
  top: var(--space-6);
  right: 0;
  padding: 2px 10px;
  border-radius: var(--radius-full);
  background-color: var(--tool-color-subtle);
  border: 1px solid var(--tool-color-muted);
  color: var(--tool-color);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}

.ccb-hero__title {
  font-size: var(--text-3xl);
  line-height: 1.15;
  margin-bottom: var(--space-2);
}

.ccb-hero__desc {
  color: var(--color-text-muted);
  max-width: 60ch;
  margin-bottom: var(--space-3);
}

.ccb-hero__privacy {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--tool-color);
  background-color: var(--tool-color-subtle);
  border: 1px solid var(--tool-color-muted);
  border-radius: var(--radius-full);
  padding: 4px 12px;
}

.ccb-hero__privacy-icon { display: inline-flex; }

/* ---- Two-column workspace ---------------------------------------- */

.ccb-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 31rem);
  gap: var(--space-6);
  align-items: start;
}

.ccb-left {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.ccb-right { min-width: 0; }

.ccb-output-stack {
  position: sticky;
  top: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* ---- Cards -------------------------------------------------------- */

.ccb-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.ccb-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

/* ---- Collapsible form sections ------------------------------------ */

.ccb-section { padding: 0; }

.ccb-section__toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  width: 100%;
  padding: var(--space-4);
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
}

.ccb-section__toggle:hover { background-color: var(--color-bg-subtle); }

.ccb-section__heading { display: flex; flex-direction: column; gap: 2px; min-width: 0; }

.ccb-section__title {
  font-size: var(--text-base);
  font-weight: var(--weight-semibold);
  color: var(--color-text);
}

.ccb-section__subtitle {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.ccb-section__chevron {
  flex-shrink: 0;
  color: var(--color-text-muted);
  transition: transform 0.2s ease;
}

.ccb-section--open .ccb-section__chevron { transform: rotate(180deg); }

.ccb-section__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 0 var(--space-4) var(--space-4);
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-4);
}

/* ---- Fields -------------------------------------------------------- */

.ccb-field { display: flex; flex-direction: column; gap: var(--space-1); min-width: 0; }

.ccb-field__label {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text);
}

.ccb-field__value {
  font-weight: var(--weight-regular);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.ccb-field__hint {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin: 0;
}

.ccb-field__error {
  font-size: var(--text-xs);
  color: var(--color-danger, #b91c1c);
  margin: 0;
}

.ccb-input,
.ccb-textarea {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  font-family: inherit;
  color: var(--color-text);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.ccb-textarea { resize: vertical; min-height: 4.5rem; }

.ccb-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

/* ---- Color control (swatch + hex + copy) --------------------------- */

.ccb-color-control {
  display: flex;
  align-items: stretch;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background-color: var(--color-surface);
}

.ccb-color-control__swatch-wrap {
  display: flex;
  align-items: center;
  padding: 4px;
  cursor: pointer;
}

.ccb-swatch {
  width: 34px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  cursor: pointer;
}

.ccb-swatch::-webkit-color-swatch-wrapper { padding: 2px; }
.ccb-swatch::-webkit-color-swatch { border: 1px solid var(--color-border); border-radius: var(--radius-sm); }

.ccb-color-control__divider { width: 1px; background-color: var(--color-border); }

.ccb-color-control__input {
  flex: 1;
  min-width: 0;
  border: none;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  font-family: var(--font-mono, monospace);
  color: var(--color-text);
  background: none;
}

.ccb-color-control__input:focus { outline: none; box-shadow: none; border: none; }

.ccb-color-control__copy {
  display: inline-flex;
  align-items: center;
  padding-inline: var(--space-2);
  border: none;
  border-left: 1px solid var(--color-border);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.ccb-color-control__copy:hover { color: var(--color-text); background-color: var(--color-bg-subtle); }
.ccb-color-control__copy--copied { color: var(--color-success, #047857); }

/* ---- Segmented control --------------------------------------------- */

.ccb-seg {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  background-color: var(--color-bg-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.ccb-seg__opt {
  flex: 1 1 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  cursor: pointer;
  text-align: center;
  user-select: none;
}

.ccb-seg__opt:hover { color: var(--color-text); }

.ccb-seg__opt--active {
  background-color: var(--color-surface);
  color: var(--color-text);
  font-weight: var(--weight-medium);
  box-shadow: var(--shadow-sm);
}

.ccb-seg__opt:has(input:focus-visible) {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 1px;
}

.ccb-seg__input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* ---- Toggle row (builder switch) ------------------------------------ */

.ccb-toggle-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.ccb-toggle-row__text { min-width: 0; }

.ccb-toggle-row__label {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text);
  cursor: pointer;
}

.ccb-toggle-row__hint {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin: 2px 0 0;
}

.ccb-switch { position: relative; flex-shrink: 0; width: 40px; height: 22px; margin-top: 1px; }

.ccb-switch input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.ccb-switch input:disabled { cursor: not-allowed; }

.ccb-switch__track {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-full);
  background-color: var(--gray-300);
  transition: background-color 0.15s ease;
  pointer-events: none;
}

.ccb-switch__track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: var(--white);
  box-shadow: var(--shadow-sm);
  transition: transform 0.15s ease;
}

.ccb-switch input:checked + .ccb-switch__track { background-color: var(--tool-color); }
.ccb-switch input:checked + .ccb-switch__track::after { transform: translateX(18px); }
.ccb-switch input:disabled + .ccb-switch__track { opacity: 0.5; }
.ccb-switch input:focus-visible + .ccb-switch__track {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

/* ---- Range slider ---------------------------------------------------- */

.ccb-range {
  width: 100%;
  accent-color: var(--tool-color);
  cursor: pointer;
}

/* ---- Theme presets ---------------------------------------------------- */

.ccb-presets {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-2);
}

.ccb-preset {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.ccb-preset:hover { border-color: var(--tool-color-muted); color: var(--color-text); }

.ccb-preset__swatches { display: flex; }

.ccb-preset__swatch {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--white);
  box-shadow: 0 0 0 1px var(--color-border);
}

.ccb-preset__swatch + .ccb-preset__swatch { margin-left: -6px; }

/* ---- Category editor -------------------------------------------------- */

.ccb-cat-card {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ccb-cat-card--locked { background-color: var(--color-bg-subtle); }

.ccb-cat-card__badge {
  display: inline-block;
  padding: 1px 8px;
  border-radius: var(--radius-full);
  background-color: var(--tool-color-subtle);
  color: var(--tool-color);
  border: 1px solid var(--tool-color-muted);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}

/* ---- Preview ----------------------------------------------------------- */

.ccb-preview__controls { display: flex; align-items: center; gap: var(--space-2); }

.ccb-viewport {
  display: flex;
  gap: 2px;
  padding: 2px;
  background-color: var(--color-bg-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.ccb-viewport__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 26px;
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.ccb-viewport__btn--active {
  background-color: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-sm);
}

.ccb-preview__restart {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  cursor: pointer;
}

.ccb-preview__restart:hover { color: var(--color-text); border-color: var(--gray-300); }

.ccb-preview__stage {
  padding: var(--space-3);
  background:
    repeating-conic-gradient(var(--gray-100) 0% 25%, var(--white) 0% 50%) 0 0 / 16px 16px;
}

.ccb-preview__chrome {
  display: flex;
  gap: 5px;
  padding: 8px 10px;
  background-color: var(--gray-100);
  border: 1px solid var(--color-border);
  border-bottom: none;
  border-radius: var(--radius-md) var(--radius-md) 0 0;
  max-width: 100%;
  margin-inline: auto;
}

.ccb-preview__chrome span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--gray-300);
}

.ccb-preview__frame {
  display: block;
  width: 100%;
  height: 430px;
  border: 1px solid var(--color-border);
  border-radius: 0 0 var(--radius-md) var(--radius-md);
  background-color: var(--white);
  margin-inline: auto;
}

.ccb-preview__stage--mobile .ccb-preview__chrome,
.ccb-preview__stage--mobile .ccb-preview__frame {
  width: 375px;
  max-width: 100%;
}

.ccb-preview__note {
  padding: var(--space-2) var(--space-4) var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin: 0;
}

.ccb-preview__note code {
  font-size: 0.95em;
  background-color: var(--color-bg-subtle);
  padding: 1px 4px;
  border-radius: var(--radius-sm);
}

/* ---- Tabs (shared: preview states + code card) -------------------------- */

.ccb-tabs { display: flex; gap: 2px; flex-wrap: wrap; }

.ccb-tab {
  padding: var(--space-1) var(--space-3);
  border: none;
  border-radius: var(--radius-md);
  background: none;
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
  cursor: pointer;
}

.ccb-tab:hover:not(:disabled) { color: var(--color-text); background-color: var(--color-bg-subtle); }

.ccb-tab--active {
  background-color: var(--tool-color-subtle);
  color: var(--tool-color);
}

.ccb-tab:disabled { opacity: 0.45; cursor: not-allowed; }

/* ---- Compliance card ------------------------------------------------------ */

.ccb-health__body {
  display: flex;
  align-items: center;
  gap: var(--space-5);
  padding: var(--space-4);
}

.ccb-health__title { font-weight: var(--weight-semibold); font-size: var(--text-sm); }

.ccb-health__ring { position: relative; width: 116px; height: 116px; flex-shrink: 0; }

.ccb-health__ring svg { width: 100%; height: 100%; }

.ccb-health__ring-label {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
}

.ccb-health__pct { font-size: var(--text-xl); font-weight: var(--weight-bold); }

.ccb-health__status { font-size: var(--text-xs); font-weight: var(--weight-medium); text-align: center; }
.ccb-health__status--good { color: var(--color-success, #047857); }
.ccb-health__status--warn { color: #b45309; }
.ccb-health__status--low { color: var(--color-danger, #b91c1c); }

.ccb-checklist {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  flex: 1;
}

.ccb-checklist__item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.ccb-checklist__btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: inherit;
  cursor: pointer;
  text-align: left;
}

.ccb-checklist__btn:hover .ccb-checklist__label { color: var(--color-text); text-decoration: underline; }

.ccb-checklist__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  flex-shrink: 0;
}

.ccb-checklist__item--pass .ccb-checklist__icon { background-color: var(--color-success, #047857); }
.ccb-checklist__item--warn .ccb-checklist__icon { background-color: #f59e0b; }
.ccb-checklist__item--fail .ccb-checklist__icon { background-color: var(--color-danger, #dc2626); }

.ccb-health__footer {
  margin: 0;
  padding: var(--space-2) var(--space-4) var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  border-top: 1px solid var(--color-border);
}

/* ---- Code card -------------------------------------------------------------- */

.ccb-code-toolbar {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background-color: var(--gray-50);
  border-bottom: 1px solid var(--color-border);
}

.ccb-copy-btn,
.ccb-zip-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
  cursor: pointer;
}

.ccb-copy-btn:hover, .ccb-zip-btn:hover { color: var(--color-text); border-color: var(--gray-300); }

.ccb-copy-btn--copied { color: var(--color-success, #047857); border-color: var(--color-success, #047857); }

.ccb-zip-btn {
  background-color: var(--tool-color);
  border-color: var(--tool-color);
  color: var(--white);
}

.ccb-zip-btn:hover { background-color: var(--tool-color-dark); border-color: var(--tool-color-dark); color: var(--white); }

.ccb-code-pre {
  margin: 0;
  padding: var(--space-4);
  max-height: 420px;
  overflow: auto;
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  line-height: 1.6;
  color: var(--color-text);
  background-color: var(--color-surface);
  white-space: pre;
}

/* ---- Mobile sticky bar --------------------------------------------------------- */

.ccb-sticky-bar {
  display: none;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: var(--z-sticky, 40);
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background-color: var(--color-surface);
  border-top: 1px solid var(--color-border);
  box-shadow: 0 -4px 16px rgb(0 0 0 / 0.08);
}

.ccb-sticky-bar__score { display: flex; flex-direction: column; }

.ccb-sticky-bar__label { font-size: var(--text-xs); color: var(--color-text-muted); }

.ccb-sticky-bar__value { font-weight: var(--weight-bold); font-variant-numeric: tabular-nums; }

.ccb-sticky-bar__actions { display: flex; gap: var(--space-2); }

.ccb-sticky-bar__btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-4);
  border: none;
  border-radius: var(--radius-md);
  background-color: var(--tool-color);
  color: var(--white);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  cursor: pointer;
}

.ccb-sticky-bar__btn:hover { background-color: var(--tool-color-dark); }

.ccb-sticky-bar__btn--copied { background-color: var(--color-success, #047857); }

/* ---- Feature cards ---------------------------------------------------------------- */

.ccb-features {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
}

.ccb-feature {
  display: flex;
  gap: var(--space-3);
  align-items: flex-start;
  padding: var(--space-4);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.ccb-feature__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: var(--radius-md);
  background-color: var(--tool-color-subtle);
  color: var(--tool-color);
}

.ccb-feature__title { font-size: var(--text-sm); font-weight: var(--weight-semibold); margin: 0 0 2px; }

.ccb-feature__desc { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }

/* ---- About + Related ----------------------------------------------------------------- */

.ccb-about-related {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: var(--space-8);
  padding-top: var(--space-6);
  border-top: 1px solid var(--color-border);
}

.ccb-section-title { font-size: var(--text-lg); margin-bottom: var(--space-3); }

.ccb-about__body { color: var(--color-text-muted); font-size: var(--text-sm); line-height: 1.7; }

.ccb-about__perfect-for { margin-top: var(--space-4); }

.ccb-about__perfect-label {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
  margin-bottom: var(--space-2);
}

.ccb-about__tags { display: flex; flex-wrap: wrap; gap: var(--space-2); }

.ccb-about__tag {
  padding: 2px 10px;
  border-radius: var(--radius-full);
  background-color: var(--color-bg-subtle);
  border: 1px solid var(--color-border);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.ccb-related-list { display: flex; flex-direction: column; gap: var(--space-2); }

.ccb-related-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);
  text-decoration: none;
  color: inherit;
}

.ccb-related-item:hover { border-color: var(--tool-color-muted); box-shadow: var(--shadow-sm); }

.ccb-related-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: var(--radius-md);
}

.ccb-related-content { min-width: 0; flex: 1; display: flex; flex-direction: column; }

.ccb-related-name { font-size: var(--text-sm); font-weight: var(--weight-semibold); }

.ccb-related-desc {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ccb-related-arrow { flex-shrink: 0; color: var(--color-text-muted); }

/* ---- Responsive -------------------------------------------------------------------------- */

@media (max-width: 1024px) {
  .ccb-layout { grid-template-columns: 1fr; }
  .ccb-output-stack { position: static; }
  .ccb-features { grid-template-columns: repeat(2, 1fr); }
  .ccb-about-related { grid-template-columns: 1fr; gap: var(--space-6); }
}

@media (max-width: 768px) {
  .ccb-hero__inner { flex-direction: column; gap: var(--space-3); }
  .ccb-hero__live { top: var(--space-4); }
  .ccb-grid-2 { grid-template-columns: 1fr; }
  .ccb-presets { grid-template-columns: repeat(2, 1fr); }
  .ccb-sticky-bar { display: flex; }
  .ccb-root { padding-bottom: calc(var(--space-16) + 64px); }
  .ccb-health__body { flex-direction: column; align-items: flex-start; }
}

@media (max-width: 480px) {
  .ccb-features { grid-template-columns: 1fr; }
  .ccb-preview__stage--mobile .ccb-preview__chrome,
  .ccb-preview__stage--mobile .ccb-preview__frame { width: 100%; }
}
```

If any token used above (`--color-bg-subtle`, `--gray-50`, `--font-mono`, `--z-sticky`, `--color-success`, `--color-danger`) doesn't exist in `src/styles/tokens.css`, check what the equivalent token is named there (e.g. grep `surface` / `mono` / `success` in `tokens.css` and `components.css`) and use the project's real token — the fallbacks written inline (`var(--x, literal)`) keep it safe either way, but prefer the real token and drop the fallback.

- [ ] **Step 7: Type-check**

Run: `npm run check`
Expected: 0 errors.

- [ ] **Step 8: Manual browser verification**

Run `npm run dev`, open `http://localhost:4321/cookie-consent-builder` and verify:
1. Hero renders with orange accent, "Live" pill, cookie icon; breadcrumbs above.
2. The preview card shows a fake demo page with the **cookie banner card visible bottom-left** (default settings).
3. Click **Accept all** in the preview → banner disappears, the orange **floating cookie button** appears bottom-left, and the "Consent status" chips show `necessary: on`, `analytics: on`, `marketing: on`, plus `analytics script executed ✓` (proves script blocking works).
4. Click the floating button → the **preferences modal** opens with switches (Strictly necessary locked "Always active"); Esc closes it.
5. Switch preview tab to **Preferences** → modal opens automatically. Switch to **Floating button** → post-consent state.
6. Toggle **mobile viewport** → preview narrows to 375px; **Restart** → banner state returns.

- [ ] **Step 9: Commit**

```bash
git add src/components/tools/cookie-consent-builder src/pages/cookie-consent-builder.astro src/styles/tools/cookie-consent-builder.css src/styles/global.css
git commit -m "feat(cookie-consent): scaffold island with live sandboxed preview of the generated widget"
```

### Task 4: Form primitives + Content & Categories sections

**Files:**
- Create: `src/components/tools/cookie-consent-builder/controls.tsx`
- Create: `src/components/tools/cookie-consent-builder/ContentSection.tsx`
- Create: `src/components/tools/cookie-consent-builder/CategoriesSection.tsx`
- Modify: `src/components/tools/cookie-consent-builder/CookieConsentBuilder.tsx` (fill `.ccb-left`)
- Modify: `src/styles/tools/cookie-consent-builder.css` (append form-header styles)

**Interfaces:**
- Consumes: Task 1 types + `normalizeHex`, `isSafePolicyUrl`; Task 3 hook (`settings`, `setField`, `setCategory`, `openSections`, `toggleSection`, `resetAll`); `@/components/ui/react/CustomSelect`; `@/lib/clipboard`.
- Produces (used by Tasks 5–6): the control components below with these exact props — `FormSection`, `TextField`, `TextareaField`, `ColorField`, `SegmentedControl`, `ToggleRow`, `SliderField`, `NumberField`, `SelectField`.

- [ ] **Step 1: Create `controls.tsx`**

```tsx
// controls.tsx — local form primitives for the Cookie Consent Builder.
// Same visual language as the other tools' fields, ccb-* classes only.
import { useState, useCallback, type ReactNode } from 'react';
import { normalizeHex, type SectionId } from './logic';
import { copyText } from '@/lib/clipboard';
import { CustomSelect, type CustomSelectOption } from '@/components/ui/react/CustomSelect';

/* ── Collapsible section card ────────────────────────────────────── */

interface FormSectionProps {
  id: SectionId;
  title: string;
  subtitle: string;
  open: boolean;
  onToggle: (id: SectionId) => void;
  children: ReactNode;
}

export function FormSection({ id, title, subtitle, open, onToggle, children }: FormSectionProps) {
  return (
    <section className={`ccb-card ccb-section${open ? ' ccb-section--open' : ''}`} id={`ccb-section-${id}`}>
      <button
        type="button"
        className="ccb-section__toggle"
        aria-expanded={open}
        aria-controls={`ccb-section-body-${id}`}
        onClick={() => onToggle(id)}
      >
        <span className="ccb-section__heading">
          <span className="ccb-section__title">{title}</span>
          <span className="ccb-section__subtitle">{subtitle}</span>
        </span>
        <svg className="ccb-section__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div className="ccb-section__body" id={`ccb-section-body-${id}`}>
          {children}
        </div>
      )}
    </section>
  );
}

/* ── Text input ──────────────────────────────────────────────────── */

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
}

export function TextField({ id, label, value, onChange, placeholder, hint, error }: TextFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <input
        type="text"
        id={id}
        className="ccb-input"
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
      />
      {error ? <p className="ccb-field__error" role="alert">{error}</p>
        : hint ? <p className="ccb-field__hint">{hint}</p> : null}
    </div>
  );
}

/* ── Textarea ────────────────────────────────────────────────────── */

interface TextareaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
}

export function TextareaField({ id, label, value, onChange, placeholder, hint, rows = 3 }: TextareaFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <textarea
        id={id}
        className="ccb-textarea"
        value={value}
        placeholder={placeholder}
        rows={rows}
        onChange={e => onChange(e.target.value)}
      />
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Color field (swatch + hex + copy) ───────────────────────────── */

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  fallback: string;
  onChange: (value: string) => void;
  hint?: string;
}

export function ColorField({ id, label, value, fallback, onChange, hint }: ColorFieldProps) {
  const [copied, setCopied] = useState(false);
  const normalized = normalizeHex(value, fallback);

  const handleCopy = useCallback(async () => {
    const success = await copyText(normalized);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [normalized]);

  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <div className="ccb-color-control">
        <label className="ccb-color-control__swatch-wrap">
          <input
            type="color"
            className="ccb-swatch"
            aria-label={`${label} color picker`}
            value={normalized}
            onChange={e => onChange(e.target.value)}
          />
        </label>
        <div className="ccb-color-control__divider" aria-hidden="true" />
        <input
          id={id}
          type="text"
          className="ccb-color-control__input"
          placeholder="#000000"
          spellCheck={false}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={e => onChange(normalizeHex(e.target.value, fallback))}
        />
        <button
          type="button"
          className={`ccb-color-control__copy${copied ? ' ccb-color-control__copy--copied' : ''}`}
          onClick={() => void handleCopy()}
          aria-label={`Copy ${label} hex value`}
          title="Copy hex value"
        >
          {copied ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.75"/>
              <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          )}
        </button>
      </div>
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Segmented control (real radios, arrow-key nav for free) ─────── */

interface SegmentedControlProps<T extends string> {
  name: string;
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  hint?: string;
}

export function SegmentedControl<T extends string>({
  name, label, options, value, onChange, hint,
}: SegmentedControlProps<T>) {
  return (
    <div className="ccb-field">
      <span className="ccb-field__label" id={`${name}-label`}>{label}</span>
      <div className="ccb-seg" role="radiogroup" aria-labelledby={`${name}-label`}>
        {options.map(opt => (
          <label
            key={opt.value}
            className={`ccb-seg__opt${opt.value === value ? ' ccb-seg__opt--active' : ''}`}
          >
            <input
              type="radio"
              className="ccb-seg__input"
              name={name}
              value={opt.value}
              checked={opt.value === value}
              onChange={() => onChange(opt.value)}
            />
            {opt.label}
          </label>
        ))}
      </div>
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Toggle row (switch) ─────────────────────────────────────────── */

interface ToggleRowProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
  disabled?: boolean;
}

export function ToggleRow({ id, label, checked, onChange, hint, disabled }: ToggleRowProps) {
  return (
    <div className="ccb-toggle-row">
      <div className="ccb-toggle-row__text">
        <label className="ccb-toggle-row__label" htmlFor={id}>{label}</label>
        {hint && <p className="ccb-toggle-row__hint">{hint}</p>}
      </div>
      <span className="ccb-switch">
        <input
          type="checkbox"
          id={id}
          role="switch"
          checked={checked}
          disabled={disabled}
          onChange={e => onChange(e.target.checked)}
        />
        <span className="ccb-switch__track" aria-hidden="true" />
      </span>
    </div>
  );
}

/* ── Slider ──────────────────────────────────────────────────────── */

interface SliderFieldProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  hint?: string;
}

export function SliderField({ id, label, min, max, step = 1, value, onChange, unit = '', hint }: SliderFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>
        {label} <span className="ccb-field__value">{value}{unit}</span>
      </label>
      <input
        type="range"
        id={id}
        className="ccb-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Number input ────────────────────────────────────────────────── */

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Called on blur to clamp/normalize the committed value. */
  normalize?: (value: number) => number;
  hint?: string;
}

export function NumberField({ id, label, value, min, max, onChange, normalize, hint }: NumberFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <input
        type="number"
        id={id}
        className="ccb-input"
        value={Number.isNaN(value) ? '' : value}
        min={min}
        max={max}
        onChange={e => onChange(e.target.valueAsNumber)}
        onBlur={e => { if (normalize) onChange(normalize(e.target.valueAsNumber)); }}
      />
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Select (wraps the shared CustomSelect) ──────────────────────── */

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  hint?: string;
}

export function SelectField({ id, label, value, options, onChange, hint }: SelectFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <CustomSelect id={id} value={value} options={options} onChange={onChange} />
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}
```

Before writing, confirm the CustomSelect import path/exports by opening `src/components/ui/react/CustomSelect.tsx` (it exports `CustomSelect` and `CustomSelectOption`) and copy how an existing tool imports it (grep `CustomSelect` under `src/components/tools/`).

- [ ] **Step 2: Create `ContentSection.tsx`**

```tsx
import type { CcSettings, SectionId } from './logic';
import { isSafePolicyUrl } from './logic';
import { FormSection, TextField, TextareaField } from './controls';

interface ContentSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

export function ContentSection({ settings, onField, open, onToggle }: ContentSectionProps) {
  const urlInvalid = settings.policyLinkUrl.trim() !== '' && !isSafePolicyUrl(settings.policyLinkUrl);

  return (
    <FormSection
      id="content"
      title="Content"
      subtitle="Banner and modal copy, policy link, button labels"
      open={open}
      onToggle={onToggle}
    >
      <TextField
        id="ccb-title"
        label="Banner title"
        value={settings.title}
        onChange={v => onField('title', v)}
        placeholder="We value your privacy"
      />
      <TextareaField
        id="ccb-message"
        label="Banner message"
        value={settings.message}
        onChange={v => onField('message', v)}
        rows={3}
      />
      <div className="ccb-grid-2">
        <TextField
          id="ccb-policy-text"
          label="Policy link text"
          value={settings.policyLinkText}
          onChange={v => onField('policyLinkText', v)}
          placeholder="Cookie Policy"
        />
        <TextField
          id="ccb-policy-url"
          label="Policy link URL"
          value={settings.policyLinkUrl}
          onChange={v => onField('policyLinkUrl', v)}
          placeholder="https://example.com/cookies"
          error={urlInvalid ? 'Use an http(s), /relative, or #anchor URL — the link is omitted until fixed.' : undefined}
          hint="Shown after the message. Leave empty to hide the link."
        />
      </div>
      <div className="ccb-grid-2">
        <TextField
          id="ccb-accept-label"
          label="Accept button"
          value={settings.acceptLabel}
          onChange={v => onField('acceptLabel', v)}
        />
        <TextField
          id="ccb-reject-label"
          label="Reject button"
          value={settings.rejectLabel}
          onChange={v => onField('rejectLabel', v)}
        />
      </div>
      <div className="ccb-grid-2">
        <TextField
          id="ccb-preferences-label"
          label="Preferences button"
          value={settings.preferencesLabel}
          onChange={v => onField('preferencesLabel', v)}
        />
        <TextField
          id="ccb-save-label"
          label="Save button (modal)"
          value={settings.saveLabel}
          onChange={v => onField('saveLabel', v)}
        />
      </div>
      <TextField
        id="ccb-modal-title"
        label="Preferences modal title"
        value={settings.modalTitle}
        onChange={v => onField('modalTitle', v)}
      />
      <TextareaField
        id="ccb-modal-intro"
        label="Preferences modal intro"
        value={settings.modalIntro}
        onChange={v => onField('modalIntro', v)}
        rows={2}
      />
    </FormSection>
  );
}
```

- [ ] **Step 3: Create `CategoriesSection.tsx`**

```tsx
import type { CategoryConfig, CcSettings, OptionalCategoryId, SectionId } from './logic';
import { OPTIONAL_CATEGORY_IDS } from './logic';
import { FormSection, TextField, TextareaField, ToggleRow } from './controls';

interface CategoriesSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  onCategory: (id: OptionalCategoryId, patch: Partial<CategoryConfig>) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

const CATEGORY_TOGGLE_HINTS: Record<OptionalCategoryId, string> = {
  functional: 'Preference cookies — language, region, UI choices.',
  analytics: 'Traffic measurement — GA4, Plausible, Matomo…',
  marketing: 'Advertising & cross-site tracking — ads pixels, remarketing.',
};

export function CategoriesSection({ settings, onField, onCategory, open, onToggle }: CategoriesSectionProps) {
  return (
    <FormSection
      id="categories"
      title="Cookie categories"
      subtitle="What visitors can consent to, per category"
      open={open}
      onToggle={onToggle}
    >
      <div className="ccb-cat-card ccb-cat-card--locked">
        <div>
          <span className="ccb-cat-card__badge">Always active</span>
        </div>
        <TextField
          id="ccb-necessary-name"
          label="Necessary — name"
          value={settings.necessaryName}
          onChange={v => onField('necessaryName', v)}
        />
        <TextareaField
          id="ccb-necessary-desc"
          label="Necessary — description"
          value={settings.necessaryDescription}
          onChange={v => onField('necessaryDescription', v)}
          rows={2}
        />
      </div>

      {OPTIONAL_CATEGORY_IDS.map(id => {
        const cat = settings.categories[id];
        return (
          <div key={id} className="ccb-cat-card">
            <ToggleRow
              id={`ccb-cat-${id}`}
              label={`Include ${id} category`}
              hint={CATEGORY_TOGGLE_HINTS[id]}
              checked={cat.enabled}
              onChange={checked => onCategory(id, { enabled: checked })}
            />
            {cat.enabled && (
              <>
                <TextField
                  id={`ccb-cat-${id}-name`}
                  label="Name"
                  value={cat.name}
                  onChange={v => onCategory(id, { name: v })}
                />
                <TextareaField
                  id={`ccb-cat-${id}-desc`}
                  label="Description"
                  value={cat.description}
                  onChange={v => onCategory(id, { description: v })}
                  rows={2}
                />
              </>
            )}
          </div>
        );
      })}
    </FormSection>
  );
}
```

- [ ] **Step 4: Append form-header styles to `cookie-consent-builder.css`**

Append at the end of the file (before the responsive block is fine too, but end-of-file keeps the diff simple — layer order makes it equivalent):

```css
/* ---- Form header (reset) ------------------------------------------ */

.ccb-form-head {
  display: flex;
  justify-content: flex-end;
}

.ccb-reset-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: var(--color-text-muted);
  cursor: pointer;
}

.ccb-reset-btn:hover {
  color: var(--color-danger, #b91c1c);
  border-color: color-mix(in srgb, var(--color-danger, #b91c1c) 40%, var(--color-border));
}
```

- [ ] **Step 5: Wire the sections into `CookieConsentBuilder.tsx`**

Add the imports:

```tsx
import { ContentSection } from './ContentSection';
import { CategoriesSection } from './CategoriesSection';
```

Replace the left-column placeholder:

```tsx
        <div className="ccb-left">
          {/* Form sections are added in Tasks 4–6 */}
        </div>
```

with:

```tsx
        <div className="ccb-left">
          <div className="ccb-form-head">
            <button type="button" className="ccb-reset-btn" onClick={cc.resetAll}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 2.64-6.36M3 3v6h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Reset to defaults
            </button>
          </div>

          <ContentSection
            settings={cc.settings}
            onField={cc.setField}
            open={cc.openSections.includes('content')}
            onToggle={cc.toggleSection}
          />
          <CategoriesSection
            settings={cc.settings}
            onField={cc.setField}
            onCategory={cc.setCategory}
            open={cc.openSections.includes('categories')}
            onToggle={cc.toggleSection}
          />
        </div>
```

- [ ] **Step 6: Type-check**

Run: `npm run check`
Expected: 0 errors.

- [ ] **Step 7: Manual browser verification**

On `http://localhost:4321/cookie-consent-builder`:
1. Content section is open by default; Categories collapsed — clicking its header expands it (chevron rotates).
2. Edit **Banner title** → preview banner text updates ~¼s after you stop typing.
3. Set **Policy link URL** to `foo` → inline error appears, preview shows *no* link; set `https://example.com/cookies` → error clears, link appears in the banner and opening Preferences still works.
4. Toggle **marketing off** → in the preview's Preferences tab the Marketing row disappears; chips after accepting no longer include marketing.
5. Rename Analytics to "Statistics" → modal row updates.
6. Click **Reset to defaults** → everything returns to the defaults, preview restarts with the banner.
7. Reload the page mid-edit → your edits persisted (localStorage).

- [ ] **Step 8: Commit**

```bash
git add src/components/tools/cookie-consent-builder src/styles/tools/cookie-consent-builder.css
git commit -m "feat(cookie-consent): add content and category form sections with live preview updates"
```

---

### Task 5: Theme & Layout sections

**Files:**
- Create: `src/components/tools/cookie-consent-builder/ThemeSection.tsx`
- Create: `src/components/tools/cookie-consent-builder/LayoutSection.tsx`
- Modify: `src/components/tools/cookie-consent-builder/CookieConsentBuilder.tsx` (add the two sections)

**Interfaces:**
- Consumes: Task 1 (`THEME_PRESETS`, `VALID_POSITIONS`, `POSITION_LABELS`, types), Task 3 hook (`applyPreset`, `setLayout`), Task 4 controls.
- Produces: nothing new for later tasks.

- [ ] **Step 1: Create `ThemeSection.tsx`**

```tsx
import type { CcSettings, FontChoice, SectionId, ThemePreset } from './logic';
import { THEME_PRESETS } from './logic';
import { ColorField, FormSection, SelectField, SliderField } from './controls';

interface ThemeSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  onPreset: (preset: ThemePreset) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

const FONT_OPTIONS: { value: FontChoice; label: string }[] = [
  { value: 'inherit', label: 'Inherit page font (recommended)' },
  { value: 'system', label: 'System sans-serif' },
  { value: 'serif', label: 'Serif' },
  { value: 'mono', label: 'Monospace' },
];

export function ThemeSection({ settings, onField, onPreset, open, onToggle }: ThemeSectionProps) {
  return (
    <FormSection
      id="theme"
      title="Theme & colors"
      subtitle="Presets, brand colors, typography"
      open={open}
      onToggle={onToggle}
    >
      <div className="ccb-field">
        <span className="ccb-field__label">Quick presets</span>
        <div className="ccb-presets">
          {THEME_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              className="ccb-preset"
              onClick={() => onPreset(preset)}
            >
              <span className="ccb-preset__swatches" aria-hidden="true">
                <span className="ccb-preset__swatch" style={{ backgroundColor: preset.colors.colorBg }} />
                <span className="ccb-preset__swatch" style={{ backgroundColor: preset.colors.colorText }} />
                <span className="ccb-preset__swatch" style={{ backgroundColor: preset.colors.colorAccent }} />
              </span>
              {preset.label}
            </button>
          ))}
        </div>
        <p className="ccb-field__hint">Presets set the six colors below — everything stays editable.</p>
      </div>

      <div className="ccb-grid-2">
        <ColorField
          id="ccb-color-bg" label="Background" fallback="#ffffff"
          value={settings.colorBg} onChange={v => onField('colorBg', v)}
        />
        <ColorField
          id="ccb-color-text" label="Text" fallback="#1f2937"
          value={settings.colorText} onChange={v => onField('colorText', v)}
        />
      </div>
      <div className="ccb-grid-2">
        <ColorField
          id="ccb-color-accent" label="Accent (primary button)" fallback="#c2410c"
          value={settings.colorAccent} onChange={v => onField('colorAccent', v)}
        />
        <ColorField
          id="ccb-color-accent-text" label="Text on accent" fallback="#ffffff"
          value={settings.colorAccentText} onChange={v => onField('colorAccentText', v)}
          hint="Check it against the accent with the Color Contrast Checker."
        />
      </div>

      <SelectField
        id="ccb-font"
        label="Font family"
        value={settings.font}
        options={FONT_OPTIONS}
        onChange={v => onField('font', v as FontChoice)}
        hint="Inherit blends the widget into the host site's typography."
      />
      <SliderField
        id="ccb-font-size"
        label="Base font size"
        min={13} max={18} value={settings.fontSize} unit="px"
        onChange={v => onField('fontSize', v)}
      />
    </FormSection>
  );
}
```

(The `v as FontChoice` cast is safe: the options array only contains `FontChoice` values. If you prefer zero casts, narrow with a type guard — but this matches how other tools use CustomSelect.)

- [ ] **Step 2: Create `LayoutSection.tsx`**

```tsx
import type { BannerLayout, BannerPosition, CcSettings, Density, SecondaryStyle, SectionId, ShadowLevel } from './logic';
import { POSITION_LABELS, VALID_POSITIONS } from './logic';
import { FormSection, SegmentedControl, SliderField, ToggleRow } from './controls';

interface LayoutSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  onLayout: (layout: BannerLayout) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

const LAYOUT_OPTIONS: { value: BannerLayout; label: string }[] = [
  { value: 'bar', label: 'Bar' },
  { value: 'card', label: 'Floating card' },
  { value: 'modal', label: 'Centered modal' },
];

const SHADOW_OPTIONS: { value: ShadowLevel; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'soft', label: 'Soft' },
  { value: 'medium', label: 'Medium' },
  { value: 'heavy', label: 'Heavy' },
];

const DENSITY_OPTIONS: { value: Density; label: string }[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'spacious', label: 'Spacious' },
];

const SECONDARY_OPTIONS: { value: SecondaryStyle; label: string }[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
];

export function LayoutSection({ settings, onField, onLayout, open, onToggle }: LayoutSectionProps) {
  const positions = VALID_POSITIONS[settings.layout];

  return (
    <FormSection
      id="layout"
      title="Layout & buttons"
      subtitle="Banner type, position, shape, button behavior"
      open={open}
      onToggle={onToggle}
    >
      <SegmentedControl
        name="ccb-layout"
        label="Banner type"
        options={LAYOUT_OPTIONS}
        value={settings.layout}
        onChange={onLayout}
      />
      {positions.length > 1 && (
        <SegmentedControl<BannerPosition>
          name="ccb-position"
          label="Position"
          options={positions.map(p => ({ value: p, label: POSITION_LABELS[p] }))}
          value={settings.position}
          onChange={v => onField('position', v)}
        />
      )}

      <SliderField
        id="ccb-radius"
        label="Border radius"
        min={0} max={24} value={settings.radius} unit="px"
        onChange={v => onField('radius', v)}
      />
      <SegmentedControl<ShadowLevel>
        name="ccb-shadow"
        label="Shadow"
        options={SHADOW_OPTIONS}
        value={settings.shadow}
        onChange={v => onField('shadow', v)}
      />
      <SegmentedControl<Density>
        name="ccb-density"
        label="Density"
        options={DENSITY_OPTIONS}
        value={settings.density}
        onChange={v => onField('density', v)}
        hint="Scales all padding and gaps inside the widget."
      />
      <SegmentedControl<SecondaryStyle>
        name="ccb-secondary-style"
        label="Secondary button style"
        options={SECONDARY_OPTIONS}
        value={settings.secondaryStyle}
        onChange={v => onField('secondaryStyle', v)}
      />

      <ToggleRow
        id="ccb-accept-first"
        label="Accept button first"
        hint="Order of the Accept/Reject pair."
        checked={settings.acceptFirst}
        onChange={v => onField('acceptFirst', v)}
      />
      <ToggleRow
        id="ccb-equal-buttons"
        label="Equal button prominence"
        hint="Styles Reject like Accept — regulators expect equal weight."
        checked={settings.equalButtons}
        onChange={v => onField('equalButtons', v)}
      />
      <ToggleRow
        id="ccb-show-reject"
        label="Show reject button"
        hint="Hiding it fails GDPR-style compliance."
        checked={settings.showReject}
        onChange={v => onField('showReject', v)}
      />
      <ToggleRow
        id="ccb-show-preferences"
        label="Show preferences button"
        hint="Lets visitors choose per category."
        checked={settings.showPreferences}
        onChange={v => onField('showPreferences', v)}
      />
    </FormSection>
  );
}
```

- [ ] **Step 3: Wire into `CookieConsentBuilder.tsx`**

Add imports:

```tsx
import { ThemeSection } from './ThemeSection';
import { LayoutSection } from './LayoutSection';
```

After the `<CategoriesSection … />` element, add:

```tsx
          <ThemeSection
            settings={cc.settings}
            onField={cc.setField}
            onPreset={cc.applyPreset}
            open={cc.openSections.includes('theme')}
            onToggle={cc.toggleSection}
          />
          <LayoutSection
            settings={cc.settings}
            onField={cc.setField}
            onLayout={cc.setLayout}
            open={cc.openSections.includes('layout')}
            onToggle={cc.toggleSection}
          />
```

- [ ] **Step 4: Type-check**

Run: `npm run check`
Expected: 0 errors.

- [ ] **Step 5: Manual browser verification**

1. Open **Theme & colors**: click the **Dark** preset → preview banner turns dark instantly; accent color field now `#F59E0B`.
2. Change **Accent** with the color picker → primary button color follows in the preview.
3. Set font **Monospace** and size 17px → preview typography updates.
4. Open **Layout & buttons**: switch type to **Bar** → position control now offers Top/Bottom only and the banner spans the full preview width; switch to **Centered modal** → position control disappears, banner is centered over a dimmed backdrop.
5. Radius 0 → sharp corners; Shadow heavy → deep shadow; Density spacious → larger padding.
6. Turn **Equal button prominence** off → Reject renders in the secondary style; turn **Accept button first** off → order flips.
7. Turn **Show reject** off → Reject disappears from banner (compliance impact verified in Task 7).

- [ ] **Step 6: Commit**

```bash
git add src/components/tools/cookie-consent-builder
git commit -m "feat(cookie-consent): add theme presets, color/typography, and layout/button controls"
```

### Task 6: Floating button & Behavior sections

**Files:**
- Create: `src/components/tools/cookie-consent-builder/FabSection.tsx`
- Create: `src/components/tools/cookie-consent-builder/BehaviorSection.tsx`
- Modify: `src/components/tools/cookie-consent-builder/CookieConsentBuilder.tsx` (add the two sections)

**Interfaces:**
- Consumes: Task 1 (`clampExpiry`, `EXPIRY_MIN`, `EXPIRY_MAX`, types), Task 4 controls.
- Produces: field ids the Task 7 compliance card links to: `ccb-fab-enabled`, `ccb-expiry-days`.

- [ ] **Step 1: Create `FabSection.tsx`**

```tsx
import type { CcSettings, FabPosition, FabShape, FabSize, SectionId } from './logic';
import { ColorField, FormSection, SegmentedControl, TextField, ToggleRow } from './controls';

interface FabSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

const FAB_POSITION_OPTIONS: { value: FabPosition; label: string }[] = [
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'top-left', label: 'Top left' },
  { value: 'top-right', label: 'Top right' },
];

const FAB_SIZE_OPTIONS: { value: FabSize; label: string }[] = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
];

const FAB_SHAPE_OPTIONS: { value: FabShape; label: string }[] = [
  { value: 'circle', label: 'Circle' },
  { value: 'rounded', label: 'Rounded' },
];

export function FabSection({ settings, onField, open, onToggle }: FabSectionProps) {
  return (
    <FormSection
      id="fab"
      title="Floating cookie button"
      subtitle="Reopens preferences after consent"
      open={open}
      onToggle={onToggle}
    >
      <ToggleRow
        id="ccb-fab-enabled"
        label="Show floating button"
        hint="Appears whenever the banner is closed, so consent can always be changed."
        checked={settings.fabEnabled}
        onChange={v => onField('fabEnabled', v)}
      />

      {settings.fabEnabled && (
        <>
          <SegmentedControl<FabPosition>
            name="ccb-fab-position"
            label="Position"
            options={FAB_POSITION_OPTIONS}
            value={settings.fabPosition}
            onChange={v => onField('fabPosition', v)}
          />
          <div className="ccb-grid-2">
            <SegmentedControl<FabSize>
              name="ccb-fab-size"
              label="Size"
              options={FAB_SIZE_OPTIONS}
              value={settings.fabSize}
              onChange={v => onField('fabSize', v)}
            />
            <SegmentedControl<FabShape>
              name="ccb-fab-shape"
              label="Shape"
              options={FAB_SHAPE_OPTIONS}
              value={settings.fabShape}
              onChange={v => onField('fabShape', v)}
            />
          </div>
          <div className="ccb-grid-2">
            <ColorField
              id="ccb-fab-bg" label="Button color" fallback="#c2410c"
              value={settings.fabBg} onChange={v => onField('fabBg', v)}
            />
            <ColorField
              id="ccb-fab-icon" label="Icon color" fallback="#ffffff"
              value={settings.fabIcon} onChange={v => onField('fabIcon', v)}
            />
          </div>
          <TextField
            id="ccb-fab-label"
            label="Accessible label / tooltip"
            value={settings.fabLabel}
            onChange={v => onField('fabLabel', v)}
            hint="Read by screen readers and shown on hover."
          />
        </>
      )}
    </FormSection>
  );
}
```

- [ ] **Step 2: Create `BehaviorSection.tsx`**

```tsx
import type { CcSettings, SectionId } from './logic';
import { clampExpiry, EXPIRY_MAX, EXPIRY_MIN } from './logic';
import { FormSection, NumberField, TextField, ToggleRow } from './controls';

interface BehaviorSectionProps {
  settings: CcSettings;
  onField: <K extends keyof CcSettings>(key: K, value: CcSettings[K]) => void;
  open: boolean;
  onToggle: (id: SectionId) => void;
}

export function BehaviorSection({ settings, onField, open, onToggle }: BehaviorSectionProps) {
  return (
    <FormSection
      id="behavior"
      title="Behavior & integrations"
      subtitle="Expiry, versioning, Consent Mode, GPC"
      open={open}
      onToggle={onToggle}
    >
      <div className="ccb-grid-2">
        <NumberField
          id="ccb-expiry-days"
          label="Consent expiry (days)"
          value={settings.expiryDays}
          min={EXPIRY_MIN}
          max={EXPIRY_MAX}
          onChange={v => onField('expiryDays', v)}
          normalize={clampExpiry}
          hint="Visitors are re-asked after this. EU guidance: ≤ 13 months."
        />
        <TextField
          id="ccb-consent-version"
          label="Consent version"
          value={settings.consentVersion}
          onChange={v => onField('consentVersion', v)}
          hint="Bump it when your cookie usage changes — everyone is re-prompted."
        />
      </div>

      <ToggleRow
        id="ccb-gcm"
        label="Google Consent Mode v2"
        hint="Sets gtag consent defaults (all denied) and sends updates on every choice. Needed for GA4/Google Ads in the EEA."
        checked={settings.googleConsentMode}
        onChange={v => onField('googleConsentMode', v)}
      />
      <ToggleRow
        id="ccb-gpc"
        label="Honor Global Privacy Control"
        hint="When the browser sends the GPC signal, marketing is forced off and its toggle disabled."
        checked={settings.respectGpc}
        onChange={v => onField('respectGpc', v)}
      />
    </FormSection>
  );
}
```

- [ ] **Step 3: Wire into `CookieConsentBuilder.tsx`**

Add imports:

```tsx
import { FabSection } from './FabSection';
import { BehaviorSection } from './BehaviorSection';
```

After the `<LayoutSection … />` element, add:

```tsx
          <FabSection
            settings={cc.settings}
            onField={cc.setField}
            open={cc.openSections.includes('fab')}
            onToggle={cc.toggleSection}
          />
          <BehaviorSection
            settings={cc.settings}
            onField={cc.setField}
            open={cc.openSections.includes('behavior')}
            onToggle={cc.toggleSection}
          />
```

- [ ] **Step 4: Type-check**

Run: `npm run check`
Expected: 0 errors.

- [ ] **Step 5: Manual browser verification**

1. Open **Floating cookie button**, switch preview to the **Floating button** tab: change position to bottom-right → the FAB moves; size Large → grows; shape Rounded → follows the radius slider; change button/icon colors → applied.
2. Change the accessible label → hover tooltip in the preview updates.
3. Disable the FAB → the **Floating button** preview tab becomes disabled; compliance impact lands in Task 7.
4. Open **Behavior & integrations**: type `9999` in expiry and blur → clamps to 730.
5. Enable **Google Consent Mode v2**, then (Task 8 will expose the code — for now) verify in devtools: the preview iframe's consent chips still work, and nothing errors in the console.

- [ ] **Step 6: Commit**

```bash
git add src/components/tools/cookie-consent-builder
git commit -m "feat(cookie-consent): add floating-button and behavior/integration controls"
```

---

### Task 7: Compliance card + mobile sticky bar

**Files:**
- Create: `src/components/tools/cookie-consent-builder/ComplianceCard.tsx`
- Create: `src/components/tools/cookie-consent-builder/StickyBar.tsx`
- Modify: `src/components/tools/cookie-consent-builder/CookieConsentBuilder.tsx`

**Interfaces:**
- Consumes: Task 1 (`ComplianceReport`, `complianceLabel`, `SectionId`), Task 3 hook (`compliance`, `openSection`, `copy`, `copiedSection`, `output`).
- Produces: `ComplianceCard({ report, onFocusCheck })`, `StickyBar({ report, copiedSection, js, onCopy })`.

- [ ] **Step 1: Create `ComplianceCard.tsx`**

```tsx
import type { ComplianceReport, SectionId } from './logic';
import { complianceLabel } from './logic';

interface ComplianceCardProps {
  report: ComplianceReport;
  onFocusCheck: (sectionId: SectionId | undefined, fieldId: string | undefined) => void;
}

export function ComplianceCard({ report, onFocusCheck }: ComplianceCardProps) {
  const pct = Math.round((report.score / report.total) * 100);
  const scoreClass = pct === 100 ? 'good' : pct >= 60 ? 'warn' : 'low';

  const ringRadius = 53;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - pct / 100);
  const ringFillColor = scoreClass === 'good' ? '#10B981' : scoreClass === 'warn' ? '#F59E0B' : '#EF4444';

  const hasIssues = report.checks.some(check => check.status !== 'pass');

  return (
    <div className="ccb-card ccb-health">
      <div className="ccb-card__head">
        <span className="ccb-health__title">Compliance check</span>
      </div>

      <div className="ccb-health__body">
        <div
          className="ccb-health__ring"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${pct}% — ${complianceLabel(pct)}`}
        >
          <svg viewBox="0 0 132 132" fill="none">
            <circle cx="66" cy="66" r={ringRadius} stroke="#E5E7EB" strokeWidth="10" />
            <circle
              cx="66" cy="66" r={ringRadius}
              stroke={ringFillColor} strokeWidth="10"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              transform="rotate(-90 66 66)"
              style={{ transition: 'stroke-dashoffset 0.4s ease' }}
            />
          </svg>
          <div className="ccb-health__ring-label" aria-hidden="true">
            <span className="ccb-health__pct">{pct}%</span>
            <span className={`ccb-health__status ccb-health__status--${scoreClass}`}>
              {complianceLabel(pct)}
            </span>
          </div>
        </div>

        <ul className="ccb-checklist" aria-label="Compliance checks">
          {report.checks.map(check => {
            const icon = (
              <span className="ccb-checklist__icon" aria-hidden="true">
                {check.status === 'pass' ? (
                  <svg width="8" height="8" viewBox="0 0 15 15" fill="none">
                    <path d="M2.5 7.5l3.5 3.5 6.5-6.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="8" height="8" viewBox="0 0 15 15" fill="none">
                    <path d="M7.5 4v4.5M7.5 11h.01" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            );
            const actionable = check.status !== 'pass' && (check.fieldId || check.sectionId);
            return (
              <li key={check.id} className={`ccb-checklist__item ccb-checklist__item--${check.status}`}>
                {actionable ? (
                  <button
                    type="button"
                    className="ccb-checklist__btn"
                    onClick={() => onFocusCheck(check.sectionId, check.fieldId)}
                    title={check.hint ?? `Fix: ${check.label}`}
                  >
                    {icon}
                    <span className="ccb-checklist__label">{check.label}</span>
                  </button>
                ) : (
                  <>
                    {icon}
                    <span className="ccb-checklist__label" title={check.hint}>{check.label}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {hasIssues && (
        <p className="ccb-health__footer">
          Click a flagged check to jump to its setting. This is guidance, not legal advice.
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Create `StickyBar.tsx`**

```tsx
import type { ComplianceReport } from './logic';

interface StickyBarProps {
  report: ComplianceReport;
  copiedSection: string | null;
  js: string;
  onCopy: (section: string, text: string) => void;
}

export function StickyBar({ report, copiedSection, js, onCopy }: StickyBarProps) {
  const pct = Math.round((report.score / report.total) * 100);
  const copied = copiedSection === 'sticky-js';

  return (
    <div className="ccb-sticky-bar">
      <div className="ccb-sticky-bar__score">
        <span className="ccb-sticky-bar__label">Compliance</span>
        <span className="ccb-sticky-bar__value">{pct}%</span>
      </div>
      <div className="ccb-sticky-bar__actions">
        <button
          type="button"
          className={`ccb-sticky-bar__btn${copied ? ' ccb-sticky-bar__btn--copied' : ''}`}
          onClick={() => void onCopy('sticky-js', js)}
        >
          {copied ? 'Copied!' : 'Copy script'}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Wire into `CookieConsentBuilder.tsx`**

Add imports:

```tsx
import { ComplianceCard } from './ComplianceCard';
import { StickyBar } from './StickyBar';
import type { SectionId } from './logic';
```

Inside the component, before `return`, add the focus helper (same pattern as seo-package-generator's `focusField`):

```tsx
  const focusCheck = (sectionId: SectionId | undefined, fieldId: string | undefined) => {
    if (sectionId) cc.openSection(sectionId);
    if (!fieldId) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(fieldId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
    });
  };
```

In the right column, put the compliance card at the top of the sticky stack — replace:

```tsx
          <div className="ccb-output-stack">
            <PreviewPanel
```

with:

```tsx
          <div className="ccb-output-stack">
            <ComplianceCard report={cc.compliance} onFocusCheck={focusCheck} />
            <PreviewPanel
```

And just before the closing `</div>` of `.ccb-root` (after the About+Related block), add:

```tsx
      <StickyBar
        report={cc.compliance}
        copiedSection={cc.copiedSection}
        js={cc.output.js}
        onCopy={cc.copy}
      />
```

- [ ] **Step 4: Type-check**

Run: `npm run check`
Expected: 0 errors.

- [ ] **Step 5: Manual browser verification**

1. With default settings the ring shows **93%** (6 passes + 1 warn: policy link unset). Set a valid policy URL → **100% / "Compliant setup"**.
2. Turn **Show reject** off → two checks degrade (reject fail + equal-prominence fail), ring drops and turns red/amber; click "Rejecting is as easy as accepting" → the Layout section opens and the page scrolls to the toggle, which receives focus.
3. Disable the FAB → "Consent withdrawal always reachable" becomes a warning; click it → FAB section opens and scrolls.
4. Set expiry 500 → expiry check fails; blur clamps stay within 730 but 500 (>395) still fails, as designed.
5. Narrow the window below 768px → sticky bar appears with the compliance % and a **Copy script** button; click it → "Copied!", paste somewhere → full `cookie-consent.js` content.

- [ ] **Step 6: Commit**

```bash
git add src/components/tools/cookie-consent-builder
git commit -m "feat(cookie-consent): add live compliance checks with click-to-fix and mobile sticky bar"
```

---

### Task 8: Code card with export tabs, copy, and ZIP download

**Files:**
- Create: `src/components/tools/cookie-consent-builder/CodeCard.tsx`
- Modify: `src/components/tools/cookie-consent-builder/CookieConsentBuilder.tsx`

**Interfaces:**
- Consumes: Task 2 (`CcOutput`), Task 3 hook (`output`, `codeTab`, `setCodeTab`, `copiedSection`, `copy`, `downloadZip`).
- Produces: final right-column stack; no new interfaces.

- [ ] **Step 1: Create `CodeCard.tsx`**

```tsx
import type { CcOutput } from './templates';
import type { CodeTab } from './useCookieConsent';

interface CodeCardProps {
  output: CcOutput;
  activeTab: CodeTab;
  copiedSection: string | null;
  onTab: (tab: CodeTab) => void;
  onCopy: (section: string, text: string) => void;
  onDownloadZip: () => Promise<void>;
}

const TABS: { id: CodeTab; label: string }[] = [
  { id: 'setup', label: 'Setup' },
  { id: 'js', label: 'cookie-consent.js' },
  { id: 'css', label: 'CSS' },
  { id: 'react', label: 'React / Next' },
];

const TAB_CONTENT: Record<CodeTab, keyof CcOutput> = {
  setup: 'setup',
  js: 'js',
  css: 'css',
  react: 'react',
};

export function CodeCard({ output, activeTab, copiedSection, onTab, onCopy, onDownloadZip }: CodeCardProps) {
  return (
    <div className="ccb-card ccb-code-card">
      <div className="ccb-card__head">
        <div className="ccb-tabs" role="tablist" aria-label="Generated code">
          {TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`ccb-code-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`ccb-code-panel-${tab.id}`}
              className={`ccb-tab${activeTab === tab.id ? ' ccb-tab--active' : ''}`}
              onClick={() => onTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {TABS.map(tab => {
        const text = output[TAB_CONTENT[tab.id]];
        const copied = copiedSection === `code-${tab.id}`;
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={`ccb-code-panel-${tab.id}`}
            aria-labelledby={`ccb-code-tab-${tab.id}`}
            hidden={activeTab !== tab.id}
          >
            <div className="ccb-code-toolbar">
              <button
                type="button"
                className={`ccb-copy-btn${copied ? ' ccb-copy-btn--copied' : ''}`}
                onClick={() => void onCopy(`code-${tab.id}`, text)}
                aria-label={copied ? 'Copied!' : `Copy ${tab.label}`}
              >
                {copied ? (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Copied
                  </>
                ) : (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.75"/>
                    </svg>
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                className="ccb-zip-btn"
                onClick={() => void onDownloadZip()}
                aria-label="Download the complete package as a ZIP (js, css, README, example page)"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                  <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                </svg>
                Download ZIP
              </button>
            </div>
            <pre className="ccb-code-pre" aria-label={`${tab.label} output`}>
              <code>{text}</code>
            </pre>
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Wire into `CookieConsentBuilder.tsx`**

Add the import:

```tsx
import { CodeCard } from './CodeCard';
```

After `<PreviewPanel … />` (inside `.ccb-output-stack`), add:

```tsx
            <CodeCard
              output={cc.output}
              activeTab={cc.codeTab}
              copiedSection={cc.copiedSection}
              onTab={cc.setCodeTab}
              onCopy={cc.copy}
              onDownloadZip={cc.downloadZip}
            />
```

- [ ] **Step 3: Type-check**

Run: `npm run check`
Expected: 0 errors.

- [ ] **Step 4: Manual browser verification — including a real end-to-end integration test**

1. The code card shows below the preview. **Setup** tab: script include + GA4 blocked-script example listing your enabled category ids; **cookie-consent.js** tab: full runtime with your settings JSON visible at the top; **CSS** tab: your colors/radius/shadow; **React / Next** tab: component snippet.
2. Copy each tab → clipboard contents match.
3. Toggle **Google Consent Mode v2** on → the JS tab now contains `gtag('consent', 'default'` — instant regeneration.
4. Click **Download ZIP** → `cookie-consent.zip` lands with 4 files.
5. **End-to-end:** extract the ZIP to an empty folder, open `example.html` directly in the browser (double-click, `file://` is fine). Verify: banner appears → Accept all → the demo chip flips to "executed ✓" → reload → banner does NOT reappear (consent persisted) → floating button opens preferences → footer "Reset consent" → banner returns. This proves the exported package works standalone, outside the builder.

- [ ] **Step 5: Commit**

```bash
git add src/components/tools/cookie-consent-builder
git commit -m "feat(cookie-consent): add export code card with setup guide, copy, and ZIP download"
```

---

### Task 9: Feature cards, registry flip to live, final polish & build

**Files:**
- Modify: `src/components/tools/cookie-consent-builder/CookieConsentBuilder.tsx` (feature cards)
- Modify: `src/data/tools.ts` (status + copy)

**Interfaces:**
- Consumes: everything shipped in Tasks 1–8.
- Produces: the tool live on the landing grid, sitemap, and search.

- [ ] **Step 1: Add feature cards to the island**

In `CookieConsentBuilder.tsx`, between the closing `</div>` of `.ccb-layout` and the `.ccb-about-related` block, add:

```tsx
      {/* ── Feature cards ────────────────────────────────────────────── */}
      <div className="ccb-features" aria-label="Tool features">
        {[
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Complete consent layer',
            desc: 'Persistence, expiry, versioning, script blocking, Consent Mode v2 and a JS API — not just HTML.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'True WYSIWYG preview',
            desc: 'The preview runs the exact generated file in a sandbox — what you see is what you ship.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75"/>
                <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
            title: 'Compliance checks',
            desc: 'Seven live GDPR-style checks with click-to-fix, from equal buttons to consent expiry.',
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21.5 12.5a9.5 9.5 0 1 1-10-9.95 3.5 3.5 0 0 0 4 3.95 3.5 3.5 0 0 0 3.5 3.5c.9 0 1.75-.34 2.4-.9.07.46.1.93.1 1.4Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
                <circle cx="9" cy="9" r="1" fill="currentColor"/>
                <circle cx="13" cy="13" r="1" fill="currentColor"/>
              </svg>
            ),
            title: '100% private',
            desc: 'Everything is generated in your browser. Your config never leaves this tab.',
          },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="ccb-feature">
            <div className="ccb-feature__icon" aria-hidden="true">{icon}</div>
            <div className="ccb-feature__body">
              <p className="ccb-feature__title">{title}</p>
              <p className="ccb-feature__desc">{desc}</p>
            </div>
          </div>
        ))}
      </div>
```

- [ ] **Step 2: Flip the registry entry to live and refresh its copy**

In `src/data/tools.ts`, update the `cookie-consent-builder` entry — replace:

```ts
    shortDescription: "Build a GDPR-compliant cookie consent banner and export the code.",
    description:
      "Configure and preview a cookie consent component. Customize colors, text, and behavior. Export clean HTML/CSS/JS ready to drop into any project.",
    category: "legal",
    status: "coming-soon",
```

with:

```ts
    shortDescription: "Design a branded cookie banner and export a complete consent solution.",
    description:
      "Customize a cookie banner, preferences modal, and floating settings button. Live preview runs the real generated code. Export a dependency-free script with consent persistence, script blocking, and Google Consent Mode v2.",
    category: "legal",
    status: "live",
```

And update its SEO description — replace:

```ts
      description:
        "Build a GDPR-compliant cookie consent banner. Customize and export clean HTML/CSS/JS code for any website.",
```

with:

```ts
      description:
        "Free cookie consent banner builder with preferences modal, script blocking, consent persistence, and Google Consent Mode v2. Customize and export production-ready code.",
```

- [ ] **Step 3: Type-check and production build**

Run: `npm run check`
Expected: 0 errors.

Run: `npm run build`
Expected: build completes; `dist/cookie-consent-builder/index.html` exists.

- [ ] **Step 4: Final manual pass**

1. Homepage `http://localhost:4321/` → the Cookie Consent Builder card shows **Live** and links to the tool; global search finds it.
2. Full walkthrough at 1280px: presets, layout switch, FAB customization, compliance 100%, copy, ZIP.
3. Narrow to 375px: form stacks above preview, mobile sticky bar shows, preview mobile viewport fills the card, everything reachable — no horizontal scroll.
4. Keyboard-only pass: tab through section headers, segmented controls (arrow keys switch radios), switches, preview tabs, code tabs, copy/ZIP buttons — visible focus everywhere. In the preview: tab to banner buttons, open preferences, Esc closes.
5. Reload → settings persist; Reset → defaults return.

- [ ] **Step 5: Commit**

```bash
git add src/components/tools/cookie-consent-builder src/data/tools.ts
git commit -m "feat(cookie-consent): ship Cookie Consent Builder as live tool

Adds feature cards, flips registry status to live, and refreshes the
tool copy to match the shipped scope: banner + preferences modal +
floating settings button, live sandboxed preview of the actual
generated code, compliance checks, script blocking, consent
persistence with expiry/versioning, and Google Consent Mode v2."
```

---

## Self-Review Notes

- **Spec coverage:** consent management/persistence → runtime storage w/ expiry+version (Task 2); preferences modal → native `<dialog>` w/ switches (Task 2); script blocking → `type="text/plain" data-cc` + iframes (Task 2); full customization (colors, typography, radius, shadows, spacing, layout, banner type, position, button styles/order) → Tasks 5; FAB with cookie icon, position/style/colors/visibility, reopens modal → Tasks 2 + 6; instant live preview → Task 3 (250ms debounce); accessible/responsive/framework-friendly output → Task 2 runtime + docs; premium extras → compliance card (Task 7), true-WYSIWYG sandboxed preview, GCM v2, GPC, ZIP with README/example.
- **Type consistency spots to watch during execution:** `PreviewState` lives in `templates/index.ts` (not the hook); `CodeTab`/`PreviewViewport` live in the hook; compliance `fieldId`s must match the literal ids in Section components (`ccb-show-reject`, `ccb-equal-buttons`, `ccb-show-preferences`, `ccb-policy-url`, `ccb-fab-enabled`, `ccb-expiry-days`).
- **Token names:** the CSS uses this project's token vocabulary; if a token referenced in Task 3's stylesheet doesn't exist in `tokens.css`, substitute the project's real equivalent rather than inventing a new token (inline fallbacks are provided where uncertain).
- **Known simplifications (intentional, YAGNI):** no per-cookie tables inside categories, no multi-language switcher (all strings are editable, so any single language works), no URL-hash sharing (settings persist locally), fixed category ids (keeps script-blocking attributes stable and documented).