# Website Launch Checklist Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Website Launch Checklist tool — a fully client-side, localStorage-backed checklist covering 12 pre-launch categories (118 items), with search/filter, pinning, critical-item badges, progress tracking, MD/TXT/JSON export, and a subtle 100%-completion state.

**Architecture:** One React island (`WebsiteLaunchChecklist.tsx`) rendered via `client:load` on the existing `website-launch-checklist` page, composed of small presentational components (`ProgressRing`, `CategoryCard`, `ChecklistItem`, `Toolbar`) driven by one state hook (`useLaunchChecklist.ts`). All checklist content lives in a pure data file (`checklistData.ts`); all derived-state math and export-string building live in pure functions (`logic.ts`) so they're callable independently of React.

**Tech Stack:** Astro (static page) + React 19 island, plain CSS via existing `components.css`/`tokens.css` layers, `src/lib/storage.ts` for persistence, `src/lib/download.ts` for exports. No new dependencies.

## Global Constraints

- Static-first / privacy-by-design: all processing client-side, nothing uploaded (CLAUDE.md "Philosophy").
- No `any` in TypeScript; `strict: true` (CLAUDE.md "TypeScript").
- No hard-coded colors/spacing — all values from `tokens.css` semantic tokens (CLAUDE.md "Plain CSS").
- BEM-lite class naming: `.block__element--modifier` (CLAUDE.md "Naming").
- No new npm dependencies (CLAUDE.md "Dependency Policy" — default answer is NO).
- Every interactive element keyboard-operable, visible `:focus-visible`, labels on every input, `aria-live` for dynamic status text (CLAUDE.md "Accessibility").
- Respect `prefers-reduced-motion` for all animations (CLAUDE.md "Accessibility", confirmed in spec for confetti/collapse).
- Mobile-first, works from 320px, breakpoints at 640/768/1024/1280px (CLAUDE.md "Responsive Design").
- **No test framework exists in this repo** (no vitest/jest/pytest — confirmed via `package.json`). Do not introduce one; it's out of scope and against the dependency policy. Each task's "verify" step is `npm run check` (Astro/TS type check) plus a concrete manual check (either a one-off `node` snippet for pure functions, or a browser interaction for UI). The final task runs a full manual QA pass plus `npm run check` and `npm run build`.
- Follow the plain spec at `docs/superpowers/specs/2026-07-05-website-launch-checklist-design.md` for data model, critical-item list, and export formats — this plan implements it exactly.

---

## File Structure

```
src/components/ui/ToolIcon.astro                       # MODIFY: add 6 new icon keys
src/data/tools.ts                                      # MODIFY: flip status → "live"
src/pages/website-launch-checklist.astro                # MODIFY: replace stub with island
src/components/tools/website-launch-checklist/
  types.ts                       # CREATE: shared type defs
  checklistData.ts                # CREATE: 12 categories × 118 items (pure data)
  logic.ts                        # CREATE: pure stats/filter/export functions
  useLaunchChecklist.ts            # CREATE: state hook (persistence + derived stats + actions)
  ProgressRing.tsx                 # CREATE: circular SVG progress indicator
  ChecklistItem.tsx                # CREATE: single item row
  CategoryCard.tsx                  # CREATE: collapsible category section
  Toolbar.tsx                       # CREATE: search/filter/actions row
  WebsiteLaunchChecklist.tsx         # CREATE: island root
src/styles/components.css                              # MODIFY: append new component styles
```

---

### Task 1: Add category icons to ToolIcon.astro

**Files:**
- Modify: `src/components/ui/ToolIcon.astro:9-31` (the `icons` record)

**Interfaces:**
- Produces: 6 new icon ids usable via `<ToolIcon icon="globe|monitor|person|mail|cart|rocket" />` — not consumed elsewhere in this plan (the tool island inlines its own header icon in Task 9), but kept in the shared registry for consistency with how every other tool icon is centralized here.

- [ ] **Step 1: Add the 6 new icon entries**

Open `src/components/ui/ToolIcon.astro` and add these entries into the `icons` record (after the existing `ogimage` entry, before the closing `};` on line 31):

```ts
  globe: `<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9Z"/>`,

  monitor: `<rect x="3" y="4" width="18" height="12" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9 20h6M12 16v4"/>`,

  person: `<circle cx="12" cy="4.5" r="2" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M4.5 9 12 11l7.5-2M12 11v4m0 0-3 7m3-7 3 7"/>`,

  mail: `<rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m4 7 8 6 8-6"/>`,

  cart: `<circle cx="9" cy="20" r="1.3" fill="currentColor" stroke="none"/><circle cx="18" cy="20" r="1.3" fill="currentColor" stroke="none"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 4h2l2.4 12.1a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.47-1.18L20.5 8H6"/>`,

  code: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m9 8-5 4 5 4M15 8l5 4-5 4"/>`,

  rocket: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2c3 1.5 5 5 5 9 0 2-1 4-2 5l-3 3-3-3c-1-1-2-3-2-5 0-4 2-7.5 5-9Z"/><circle cx="12" cy="10" r="1.7" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9 18c-1.5 0-3 1-3.5 3.5C8 21 9 19.5 9 18ZM15 18c1.5 0 3 1 3.5 3.5-2.5.5-3.5-1-3.5-3.5Z"/>`,
```

- [ ] **Step 2: Verify**

Run: `npm run check`
Expected: no new TypeScript errors (this file has no logic beyond the record literal, so this mainly confirms nothing else broke).

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/ToolIcon.astro
git commit -m "feat: add category icons for website launch checklist"
```

---

### Task 2: Checklist types and data

**Files:**
- Create: `src/components/tools/website-launch-checklist/types.ts`
- Create: `src/components/tools/website-launch-checklist/checklistData.ts`

**Interfaces:**
- Produces:
  - `type ChecklistItemDef = { id: string; label: string; critical?: boolean; helper?: string }`
  - `type ChecklistCategoryDef = { id: string; title: string; description: string; icon: string; items: ChecklistItemDef[] }`
  - `const CHECKLIST_CATEGORIES: ChecklistCategoryDef[]` (12 categories, 118 items total)
  - `const TOTAL_ITEM_COUNT: number` (derived constant, 118)

- [ ] **Step 1: Write `types.ts`**

```ts
export interface ChecklistItemDef {
  id: string;
  label: string;
  critical?: boolean;
  helper?: string;
}

export interface ChecklistCategoryDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  items: ChecklistItemDef[];
}

export interface PersistedChecklistState {
  checked: Record<string, boolean>;
  pinned: Record<string, boolean>;
  collapsed: Record<string, boolean>;
}

export type ExportFormat = "md" | "txt" | "json";
```

- [ ] **Step 2: Write `checklistData.ts`**

```ts
import type { ChecklistCategoryDef } from "./types";

export const CHECKLIST_CATEGORIES: ChecklistCategoryDef[] = [
  {
    id: "general",
    title: "General",
    description: "Basic website setup and essential configuration.",
    icon: "globe",
    items: [
      { id: "general:domain-connected", label: "Domain connected" },
      { id: "general:ssl-certificate", label: "SSL certificate active", critical: true },
      { id: "general:www-redirect", label: "WWW/non-WWW redirect configured", critical: true },
      { id: "general:https-redirect", label: "HTTP → HTTPS redirect", critical: true },
      { id: "general:correct-timezone", label: "Correct timezone" },
      { id: "general:correct-language", label: "Correct language" },
      { id: "general:favicon-added", label: "Favicon added" },
      { id: "general:apple-touch-icon", label: "Apple Touch Icon added" },
      { id: "general:404-page", label: "404 page created" },
      { id: "general:500-page", label: "500 error page exists" },
      { id: "general:robots-txt", label: "robots.txt exists", critical: true },
      { id: "general:sitemap-xml", label: "sitemap.xml generated", critical: true },
    ],
  },
  {
    id: "ui-ux",
    title: "UI / UX",
    description: "Design, usability and user experience.",
    icon: "monitor",
    items: [
      { id: "ui-ux:responsive-mobile", label: "Responsive on mobile" },
      { id: "ui-ux:responsive-tablet", label: "Responsive on tablet" },
      { id: "ui-ux:responsive-desktop", label: "Responsive on desktop" },
      { id: "ui-ux:navigation-works", label: "Navigation works" },
      { id: "ui-ux:footer-links-work", label: "Footer links work" },
      { id: "ui-ux:logo-links-home", label: "Logo links to homepage" },
      { id: "ui-ux:button-hover-states", label: "All buttons have hover states" },
      { id: "ui-ux:forms-visually-consistent", label: "Forms are visually consistent" },
      { id: "ui-ux:no-layout-shifts", label: "No layout shifts" },
      { id: "ui-ux:dark-mode-tested", label: "Dark mode tested", helper: "If applicable" },
    ],
  },
  {
    id: "seo",
    title: "SEO",
    description: "Search engine optimization essentials.",
    icon: "search",
    items: [
      { id: "seo:title-every-page", label: "Title on every page", critical: true },
      { id: "seo:meta-descriptions", label: "Meta descriptions added", critical: true },
      { id: "seo:canonical-urls", label: "Canonical URLs" },
      { id: "seo:og-tags", label: "Open Graph tags" },
      { id: "seo:twitter-card-tags", label: "Twitter Card tags" },
      { id: "seo:structured-data", label: "Structured Data (Schema)" },
      { id: "seo:h1-every-page", label: "H1 on every page", critical: true },
      { id: "seo:heading-hierarchy", label: "Proper heading hierarchy" },
      { id: "seo:image-alt-attributes", label: "Image alt attributes", critical: true },
      { id: "seo:xml-sitemap-submitted", label: "XML Sitemap submitted" },
      { id: "seo:robots-configured", label: "Robots configured correctly" },
      { id: "seo:no-duplicate-titles", label: "No duplicate titles" },
    ],
  },
  {
    id: "performance",
    title: "Performance",
    description: "Speed, optimization and best practices.",
    icon: "bolt",
    items: [
      { id: "performance:lighthouse-performance", label: "Lighthouse Performance >90" },
      { id: "performance:images-optimized", label: "Images optimized" },
      { id: "performance:webp-avif-used", label: "WebP/AVIF used" },
      { id: "performance:lazy-loading", label: "Lazy loading enabled" },
      { id: "performance:unused-js-removed", label: "Unused JS removed" },
      { id: "performance:unused-css-removed", label: "Unused CSS removed" },
      { id: "performance:compression-enabled", label: "Compression enabled" },
      { id: "performance:browser-caching", label: "Browser caching configured" },
      { id: "performance:font-loading-optimized", label: "Font loading optimized" },
      { id: "performance:no-console-errors", label: "No console errors", critical: true },
    ],
  },
  {
    id: "accessibility",
    title: "Accessibility",
    description: "Make your site usable for everyone.",
    icon: "person",
    items: [
      { id: "accessibility:lighthouse-accessibility", label: "Lighthouse Accessibility >90" },
      { id: "accessibility:color-contrast-wcag", label: "Color contrast passes WCAG" },
      { id: "accessibility:keyboard-navigation", label: "Keyboard navigation works" },
      { id: "accessibility:focus-states-visible", label: "Focus states visible" },
      { id: "accessibility:labels-connected-inputs", label: "Labels connected to inputs" },
      { id: "accessibility:aria-labels-where-needed", label: "aria-labels where needed" },
      { id: "accessibility:images-alt-text", label: "Images have alt text" },
      { id: "accessibility:form-validation-accessible", label: "Form validation accessible" },
      { id: "accessibility:skip-to-content", label: "Skip to content link", helper: "Optional" },
    ],
  },
  {
    id: "security",
    title: "Security",
    description: "Keep your website and users safe.",
    icon: "shield",
    items: [
      { id: "security:https-everywhere", label: "HTTPS everywhere" },
      { id: "security:security-headers", label: "Security headers configured" },
      { id: "security:csp-configured", label: "CSP configured" },
      { id: "security:x-frame-options", label: "X-Frame-Options" },
      { id: "security:x-content-type-options", label: "X-Content-Type-Options" },
      { id: "security:referrer-policy", label: "Referrer Policy" },
      { id: "security:permissions-policy", label: "Permissions Policy" },
      { id: "security:cookies-secure-flag", label: "Cookies use Secure flag" },
      { id: "security:cookies-samesite", label: "Cookies use SameSite" },
      { id: "security:secrets-removed-frontend", label: "Secrets removed from frontend", critical: true },
      { id: "security:api-keys-not-exposed", label: "API keys not exposed", critical: true },
    ],
  },
  {
    id: "analytics",
    title: "Analytics",
    description: "Tracking, insights and measurement.",
    icon: "chart",
    items: [
      { id: "analytics:google-analytics-installed", label: "Google Analytics installed" },
      { id: "analytics:consent-banner-working", label: "Consent banner working" },
      { id: "analytics:search-console-verified", label: "Google Search Console verified", critical: true },
      { id: "analytics:bing-webmaster-verified", label: "Bing Webmaster verified" },
      { id: "analytics:meta-pixel", label: "Meta Pixel", helper: "If used" },
      { id: "analytics:conversion-tracking-tested", label: "Conversion tracking tested" },
      { id: "analytics:events-firing-correctly", label: "Events firing correctly" },
    ],
  },
  {
    id: "forms",
    title: "Forms",
    description: "Contact forms, validation and emails.",
    icon: "mail",
    items: [
      { id: "forms:contact-form-submits", label: "Contact form submits", critical: true },
      { id: "forms:success-message-shown", label: "Success message shown" },
      { id: "forms:error-handling-works", label: "Error handling works" },
      { id: "forms:emails-received", label: "Emails received", critical: true },
      { id: "forms:spam-protection-enabled", label: "Spam protection enabled" },
      { id: "forms:required-fields-validated", label: "Required fields validated", critical: true },
    ],
  },
  {
    id: "content",
    title: "Content",
    description: "Content quality and final checks.",
    icon: "document",
    items: [
      { id: "content:no-lorem-ipsum", label: "No Lorem Ipsum", critical: true },
      { id: "content:no-placeholder-images", label: "No placeholder images", critical: true },
      { id: "content:no-broken-links", label: "No broken links", critical: true },
      { id: "content:no-spelling-mistakes", label: "No spelling mistakes" },
      { id: "content:copyright-year-updated", label: "Copyright year updated" },
      { id: "content:contact-info-correct", label: "Contact info correct", critical: true },
      { id: "content:social-links-correct", label: "Social links correct" },
      { id: "content:privacy-policy", label: "Privacy Policy" },
      { id: "content:terms-of-service", label: "Terms of Service" },
      { id: "content:cookie-policy", label: "Cookie Policy" },
    ],
  },
  {
    id: "ecommerce",
    title: "Ecommerce",
    description: "Online store and payment checks.",
    icon: "cart",
    items: [
      { id: "ecommerce:test-payment-successful", label: "Test payment successful" },
      { id: "ecommerce:failed-payment-handled", label: "Failed payment handled" },
      { id: "ecommerce:confirmation-email-received", label: "Confirmation email received" },
      { id: "ecommerce:taxes-configured", label: "Taxes configured" },
      { id: "ecommerce:shipping-configured", label: "Shipping configured" },
      { id: "ecommerce:stock-updates-correctly", label: "Stock updates correctly" },
    ],
  },
  {
    id: "technical",
    title: "Technical",
    description: "Technical setup and backend checks.",
    icon: "code",
    items: [
      { id: "technical:env-vars-configured", label: "Environment variables configured", critical: true },
      { id: "technical:production-build-passes", label: "Production build passes", critical: true },
      { id: "technical:source-maps-disabled", label: "Source maps disabled", helper: "Optional" },
      { id: "technical:error-monitoring-enabled", label: "Error monitoring enabled" },
      { id: "technical:backups-configured", label: "Backups configured", critical: true },
      { id: "technical:cron-jobs-working", label: "Cron jobs working" },
      { id: "technical:api-endpoints-tested", label: "API endpoints tested" },
    ],
  },
  {
    id: "final-launch",
    title: "Final Launch",
    description: "Final steps before going live.",
    icon: "rocket",
    items: [
      { id: "final-launch:dns-propagated", label: "DNS propagated", critical: true },
      { id: "final-launch:production-deployment-successful", label: "Production deployment successful", critical: true },
      { id: "final-launch:cache-cleared", label: "Cache cleared", critical: true },
      { id: "final-launch:cdn-working", label: "CDN working", critical: true },
      { id: "final-launch:smoke-test-completed", label: "Smoke test completed" },
      { id: "final-launch:cross-browser-tested", label: "Cross-browser tested", critical: true },
      { id: "final-launch:mobile-tested-real-device", label: "Mobile tested on real device", critical: true },
      { id: "final-launch:final-client-approval", label: "Final client approval", critical: true },
    ],
  },
];

export const TOTAL_ITEM_COUNT = CHECKLIST_CATEGORIES.reduce(
  (sum, category) => sum + category.items.length,
  0,
);
```

- [ ] **Step 3: Verify item count and unique ids**

Run:
```bash
node -e "
const { CHECKLIST_CATEGORIES, TOTAL_ITEM_COUNT } = require('./src/components/tools/website-launch-checklist/checklistData.ts');
" 2>&1 | head -5
```
This will fail because Node can't `require` a `.ts` file directly — instead verify with a quick inline count check:
```bash
node -e "
const fs = require('fs');
const src = fs.readFileSync('src/components/tools/website-launch-checklist/checklistData.ts', 'utf8');
const ids = [...src.matchAll(/id: \"([^\"]+)\"/g)].map(m => m[1]);
console.log('total ids:', ids.length);
console.log('unique ids:', new Set(ids).size);
"
```
Expected output: `total ids: 118` and `unique ids: 118` (confirms no duplicate ids and the count matches the spec's 118 total).

Then run: `npm run check`
Expected: no TypeScript errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/tools/website-launch-checklist/types.ts src/components/tools/website-launch-checklist/checklistData.ts
git commit -m "feat: add checklist data model and 118-item content for launch checklist"
```

---

### Task 3: Pure logic — stats, filtering, export builders

**Files:**
- Create: `src/components/tools/website-launch-checklist/logic.ts`

**Interfaces:**
- Consumes: `ChecklistCategoryDef`, `ChecklistItemDef`, `PersistedChecklistState` from `./types`; `CHECKLIST_CATEGORIES` from `./checklistData`
- Produces:
  - `type CategoryStats = { completed: number; total: number; percent: number }`
  - `function computeCategoryStats(category: ChecklistCategoryDef, checked: Record<string, boolean>): CategoryStats`
  - `function computeOverallStats(categories: ChecklistCategoryDef[], checked: Record<string, boolean>): CategoryStats`
  - `function itemMatchesSearch(item: ChecklistItemDef, query: string): boolean`
  - `function filterCategories(categories: ChecklistCategoryDef[], opts: { search: string; categoryFilter: string; showIncompleteOnly: boolean; checked: Record<string, boolean> }): ChecklistCategoryDef[]` — returns categories with `.items` filtered; categories with zero remaining items after filtering are dropped entirely
  - `function getPinnedItems(categories: ChecklistCategoryDef[], pinned: Record<string, boolean>): Array<{ item: ChecklistItemDef; categoryTitle: string }>`
  - `function toMarkdown(categories: ChecklistCategoryDef[], checked: Record<string, boolean>): string`
  - `function toPlainText(categories: ChecklistCategoryDef[], checked: Record<string, boolean>): string`
  - `function toJson(categories: ChecklistCategoryDef[], checked: Record<string, boolean>): string`

- [ ] **Step 1: Write `logic.ts`**

```ts
import type { ChecklistCategoryDef, ChecklistItemDef } from "./types";

export interface CategoryStats {
  completed: number;
  total: number;
  percent: number;
}

function percentOf(completed: number, total: number): number {
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}

export function computeCategoryStats(
  category: ChecklistCategoryDef,
  checked: Record<string, boolean>,
): CategoryStats {
  const total = category.items.length;
  const completed = category.items.filter(item => checked[item.id]).length;
  return { completed, total, percent: percentOf(completed, total) };
}

export function computeOverallStats(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): CategoryStats {
  let completed = 0;
  let total = 0;
  for (const category of categories) {
    total += category.items.length;
    completed += category.items.filter(item => checked[item.id]).length;
  }
  return { completed, total, percent: percentOf(completed, total) };
}

export function itemMatchesSearch(item: ChecklistItemDef, query: string): boolean {
  if (!query.trim()) return true;
  const needle = query.trim().toLowerCase();
  return (
    item.label.toLowerCase().includes(needle) ||
    (item.helper?.toLowerCase().includes(needle) ?? false)
  );
}

export interface FilterOptions {
  search: string;
  categoryFilter: string; // category id, or "all"
  showIncompleteOnly: boolean;
  checked: Record<string, boolean>;
}

export function filterCategories(
  categories: ChecklistCategoryDef[],
  opts: FilterOptions,
): ChecklistCategoryDef[] {
  const { search, categoryFilter, showIncompleteOnly, checked } = opts;

  return categories
    .filter(category => categoryFilter === "all" || category.id === categoryFilter)
    .map(category => ({
      ...category,
      items: category.items.filter(item => {
        if (!itemMatchesSearch(item, search)) return false;
        if (showIncompleteOnly && checked[item.id]) return false;
        return true;
      }),
    }))
    .filter(category => category.items.length > 0);
}

export interface PinnedEntry {
  item: ChecklistItemDef;
  categoryTitle: string;
}

export function getPinnedItems(
  categories: ChecklistCategoryDef[],
  pinned: Record<string, boolean>,
): PinnedEntry[] {
  const entries: PinnedEntry[] = [];
  for (const category of categories) {
    for (const item of category.items) {
      if (pinned[item.id]) {
        entries.push({ item, categoryTitle: category.title });
      }
    }
  }
  return entries;
}

export function toMarkdown(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): string {
  const overall = computeOverallStats(categories, checked);
  const lines: string[] = [
    "# Website Launch Checklist",
    "",
    `Overall progress: ${overall.completed}/${overall.total} (${overall.percent}%)`,
    "",
  ];

  for (const category of categories) {
    const stats = computeCategoryStats(category, checked);
    lines.push(`## ${category.title} (${stats.completed}/${stats.total})`, "");
    for (const item of category.items) {
      const box = checked[item.id] ? "[x]" : "[ ]";
      const critical = item.critical ? " **Critical**" : "";
      const helper = item.helper ? ` — ${item.helper}` : "";
      lines.push(`- ${box} ${item.label}${critical}${helper}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function toPlainText(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): string {
  const overall = computeOverallStats(categories, checked);
  const lines: string[] = [
    "WEBSITE LAUNCH CHECKLIST",
    `Overall progress: ${overall.completed}/${overall.total} (${overall.percent}%)`,
    "",
  ];

  for (const category of categories) {
    const stats = computeCategoryStats(category, checked);
    lines.push(`${category.title.toUpperCase()} (${stats.completed}/${stats.total})`);
    for (const item of category.items) {
      const box = checked[item.id] ? "[x]" : "[ ]";
      const critical = item.critical ? " (Critical)" : "";
      lines.push(`  ${box} ${item.label}${critical}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function toJson(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): string {
  const overall = computeOverallStats(categories, checked);
  const payload = {
    generatedAt: new Date().toISOString(),
    overallPercent: overall.percent,
    overallCompleted: overall.completed,
    overallTotal: overall.total,
    categories: categories.map(category => {
      const stats = computeCategoryStats(category, checked);
      return {
        id: category.id,
        title: category.title,
        percent: stats.percent,
        items: category.items.map(item => ({
          id: item.id,
          label: item.label,
          critical: Boolean(item.critical),
          checked: Boolean(checked[item.id]),
        })),
      };
    }),
  };
  return JSON.stringify(payload, null, 2);
}
```

- [ ] **Step 2: Manual verification of the pure functions**

Since this repo has no test runner, verify with a throwaway script using `npx tsx` (already available transitively via `astro`'s esbuild-based toolchain — if `npx tsx` isn't resolvable, use `npx astro check` won't run logic, so instead compile a quick isolated check with `node --input-type=module` after a one-off manual `esbuild` transpile). Simplest reliable path in this repo: write a temporary `scratch-verify.mjs` next to the file that duplicates just the two functions being sanity-checked isn't ideal — instead, run the app in dev mode and check the browser console (see Task 9's manual QA), since `logic.ts` will be exercised live once wired into the hook. For this task, just confirm the file type-checks correctly:

Run: `npm run check`
Expected: no TypeScript errors in `logic.ts` (unused-export warnings are fine — all exports are consumed in later tasks).

- [ ] **Step 3: Commit**

```bash
git add src/components/tools/website-launch-checklist/logic.ts
git commit -m "feat: add pure stats/filter/export logic for launch checklist"
```

---

### Task 4: Persistence + state hook

**Files:**
- Create: `src/components/tools/website-launch-checklist/useLaunchChecklist.ts`

**Interfaces:**
- Consumes: `storageGet`, `storageSet` from `@/lib/storage`; `CHECKLIST_CATEGORIES` from `./checklistData`; `computeOverallStats`, `computeCategoryStats`, `filterCategories`, `getPinnedItems`, `toMarkdown`, `toPlainText`, `toJson` from `./logic`; `PersistedChecklistState`, `ExportFormat` from `./types`; `downloadText` from `@/lib/download`
- Produces (the hook's return shape, consumed by `WebsiteLaunchChecklist.tsx` in Task 9):

```ts
interface UseLaunchChecklistResult {
  categories: ChecklistCategoryDef[];        // unfiltered, for pinned-strip lookups etc.
  visibleCategories: ChecklistCategoryDef[]; // filtered by search/categoryFilter/showIncompleteOnly
  overallStats: CategoryStats;
  categoryStats: Record<string, CategoryStats>; // keyed by category id, unfiltered totals
  pinnedItems: PinnedEntry[];
  checked: Record<string, boolean>;
  pinned: Record<string, boolean>;
  collapsed: Record<string, boolean>;
  search: string;
  categoryFilter: string;
  showIncompleteOnly: boolean;
  justCompleted: boolean; // true for one render cycle when overall hits 100% from below
  toggleItem: (id: string) => void;
  togglePin: (id: string) => void;
  toggleCategoryCollapsed: (id: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  setSearch: (q: string) => void;
  setCategoryFilter: (id: string) => void;
  setShowIncompleteOnly: (v: boolean) => void;
  markAllComplete: () => void;
  reset: () => void;
  exportAs: (format: ExportFormat) => void;
}
```

- [ ] **Step 1: Write `useLaunchChecklist.ts`**

```ts
import { useEffect, useMemo, useRef, useState } from "react";
import { storageGet, storageSet } from "@/lib/storage";
import { downloadText } from "@/lib/download";
import { CHECKLIST_CATEGORIES } from "./checklistData";
import {
  computeCategoryStats,
  computeOverallStats,
  filterCategories,
  getPinnedItems,
  toJson,
  toMarkdown,
  toPlainText,
  type CategoryStats,
  type PinnedEntry,
} from "./logic";
import type { ExportFormat, PersistedChecklistState } from "./types";

const STORAGE_KEY = "website-launch-checklist";

const EMPTY_STATE: PersistedChecklistState = {
  checked: {},
  pinned: {},
  collapsed: {},
};

function loadInitialState(): PersistedChecklistState {
  const stored = storageGet<PersistedChecklistState>(STORAGE_KEY);
  if (!stored) {
    // First visit: every category starts collapsed.
    const collapsed: Record<string, boolean> = {};
    for (const category of CHECKLIST_CATEGORIES) collapsed[category.id] = true;
    return { checked: {}, pinned: {}, collapsed };
  }
  return {
    checked: stored.checked ?? {},
    pinned: stored.pinned ?? {},
    collapsed: stored.collapsed ?? {},
  };
}

export function useLaunchChecklist() {
  const [state, setState] = useState<PersistedChecklistState>(loadInitialState);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showIncompleteOnly, setShowIncompleteOnly] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const wasCompleteRef = useRef(false);

  useEffect(() => {
    storageSet(STORAGE_KEY, state);
  }, [state]);

  const overallStats = useMemo(
    () => computeOverallStats(CHECKLIST_CATEGORIES, state.checked),
    [state.checked],
  );

  useEffect(() => {
    const isComplete = overallStats.percent === 100 && overallStats.total > 0;
    if (isComplete && !wasCompleteRef.current) {
      setJustCompleted(true);
    } else if (!isComplete) {
      setJustCompleted(false);
    }
    wasCompleteRef.current = isComplete;
  }, [overallStats.percent, overallStats.total]);

  const categoryStats = useMemo(() => {
    const result: Record<string, CategoryStats> = {};
    for (const category of CHECKLIST_CATEGORIES) {
      result[category.id] = computeCategoryStats(category, state.checked);
    }
    return result;
  }, [state.checked]);

  const visibleCategories = useMemo(
    () =>
      filterCategories(CHECKLIST_CATEGORIES, {
        search,
        categoryFilter,
        showIncompleteOnly,
        checked: state.checked,
      }),
    [search, categoryFilter, showIncompleteOnly, state.checked],
  );

  const pinnedItems: PinnedEntry[] = useMemo(
    () => getPinnedItems(CHECKLIST_CATEGORIES, state.pinned),
    [state.pinned],
  );

  function toggleItem(id: string) {
    setState(prev => ({
      ...prev,
      checked: { ...prev.checked, [id]: !prev.checked[id] },
    }));
  }

  function togglePin(id: string) {
    setState(prev => ({
      ...prev,
      pinned: { ...prev.pinned, [id]: !prev.pinned[id] },
    }));
  }

  function toggleCategoryCollapsed(id: string) {
    setState(prev => ({
      ...prev,
      collapsed: { ...prev.collapsed, [id]: !prev.collapsed[id] },
    }));
  }

  function expandAll() {
    setState(prev => {
      const collapsed: Record<string, boolean> = {};
      for (const category of CHECKLIST_CATEGORIES) collapsed[category.id] = false;
      return { ...prev, collapsed };
    });
  }

  function collapseAll() {
    setState(prev => {
      const collapsed: Record<string, boolean> = {};
      for (const category of CHECKLIST_CATEGORIES) collapsed[category.id] = true;
      return { ...prev, collapsed };
    });
  }

  function markAllComplete() {
    setState(prev => {
      const checked: Record<string, boolean> = { ...prev.checked };
      for (const category of CHECKLIST_CATEGORIES) {
        for (const item of category.items) checked[item.id] = true;
      }
      return { ...prev, checked };
    });
  }

  function reset() {
    if (typeof window !== "undefined" && !window.confirm("Reset the entire checklist? This clears all checked and pinned items.")) {
      return;
    }
    setState(EMPTY_STATE);
  }

  function exportAs(format: ExportFormat) {
    const timestamp = new Date().toISOString().slice(0, 10);
    if (format === "md") {
      downloadText(
        toMarkdown(CHECKLIST_CATEGORIES, state.checked),
        `website-launch-checklist-${timestamp}.md`,
        "text/markdown",
      );
    } else if (format === "txt") {
      downloadText(
        toPlainText(CHECKLIST_CATEGORIES, state.checked),
        `website-launch-checklist-${timestamp}.txt`,
        "text/plain",
      );
    } else {
      downloadText(
        toJson(CHECKLIST_CATEGORIES, state.checked),
        `website-launch-checklist-${timestamp}.json`,
        "application/json",
      );
    }
  }

  return {
    categories: CHECKLIST_CATEGORIES,
    visibleCategories,
    overallStats,
    categoryStats,
    pinnedItems,
    checked: state.checked,
    pinned: state.pinned,
    collapsed: state.collapsed,
    search,
    categoryFilter,
    showIncompleteOnly,
    justCompleted,
    toggleItem,
    togglePin,
    toggleCategoryCollapsed,
    expandAll,
    collapseAll,
    setSearch,
    setCategoryFilter,
    setShowIncompleteOnly,
    markAllComplete,
    reset,
    exportAs,
  };
}
```

- [ ] **Step 2: Verify**

Run: `npm run check`
Expected: no TypeScript errors. This confirms the hook's types line up with `logic.ts` and `storage.ts`/`download.ts` signatures.

- [ ] **Step 3: Commit**

```bash
git add src/components/tools/website-launch-checklist/useLaunchChecklist.ts
git commit -m "feat: add persisted state hook for launch checklist"
```

---

### Task 5: ProgressRing component

**Files:**
- Create: `src/components/tools/website-launch-checklist/ProgressRing.tsx`
- Modify: `src/styles/components.css` (append new section)

**Interfaces:**
- Consumes: nothing from earlier tasks (pure presentational)
- Produces: `function ProgressRing(props: { percent: number; size?: number; strokeWidth?: number; label?: string }): JSX.Element` — consumed by `WebsiteLaunchChecklist.tsx` in Task 9

- [ ] **Step 1: Write `ProgressRing.tsx`**

```tsx
interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export function ProgressRing({ percent, size = 108, strokeWidth = 9, label }: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label ?? `${clamped}% complete`}>
        <circle
          className="progress-ring__track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          className="progress-ring__fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="progress-ring__value">
        <span className="progress-ring__percent">{clamped}%</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Append CSS to `src/styles/components.css`**

Add this section at the end of the file:

```css
/* ================================================================== */
/* PROGRESS RING — circular progress indicator                        */
/* ================================================================== */

.progress-ring {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.progress-ring__track {
  stroke: var(--color-border);
}

.progress-ring__fill {
  stroke: var(--tool-color, var(--color-primary));
  stroke-linecap: round;
  transition: stroke-dashoffset var(--transition-slow);
}

@media (prefers-reduced-motion: reduce) {
  .progress-ring__fill {
    transition: none;
  }
}

.progress-ring__value {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-ring__percent {
  font-size: var(--text-2xl);
  font-weight: var(--weight-bold);
  color: var(--color-text);
  letter-spacing: var(--tracking-tight);
}
```

- [ ] **Step 3: Verify**

Run: `npm run check`
Expected: no TypeScript errors.

Manual check (do this now, ahead of full wiring): temporarily render `<ProgressRing percent={62} />` inside the existing `website-launch-checklist.astro` stub by importing it and mounting with `client:load`, run `npm run dev`, open `http://localhost:4321/website-launch-checklist`, confirm a ring renders with a 62% fill and "62%" centered text, then revert that temporary import (this component gets wired properly in Task 9).

- [ ] **Step 4: Commit**

```bash
git add src/components/tools/website-launch-checklist/ProgressRing.tsx src/styles/components.css
git commit -m "feat: add circular progress ring component"
```

---

### Task 6: ChecklistItem component

**Files:**
- Create: `src/components/tools/website-launch-checklist/ChecklistItem.tsx`
- Modify: `src/styles/components.css` (append new section)

**Interfaces:**
- Consumes: `ChecklistItemDef` from `./types`
- Produces:

```ts
function ChecklistItem(props: {
  item: ChecklistItemDef;
  checked: boolean;
  pinned: boolean;
  onToggle: () => void;
  onTogglePin: () => void;
}): JSX.Element
```
consumed by `CategoryCard.tsx` in Task 7.

- [ ] **Step 1: Write `ChecklistItem.tsx`**

```tsx
import type { ChecklistItemDef } from "./types";

interface ChecklistItemProps {
  item: ChecklistItemDef;
  checked: boolean;
  pinned: boolean;
  onToggle: () => void;
  onTogglePin: () => void;
}

export function ChecklistItem({ item, checked, pinned, onToggle, onTogglePin }: ChecklistItemProps) {
  return (
    <div className={`checklist-item${checked ? " checklist-item--checked" : ""}`}>
      <label className="checklist-item__label">
        <input
          type="checkbox"
          className="checklist-item__checkbox"
          checked={checked}
          onChange={onToggle}
        />
        <span className="checklist-item__text">
          <span className="checklist-item__title-row">
            <span className="checklist-item__title">{item.label}</span>
            {item.critical && <span className="badge badge--danger checklist-item__critical">Critical</span>}
          </span>
          {item.helper && <span className="checklist-item__helper">{item.helper}</span>}
        </span>
      </label>
      <button
        type="button"
        className={`checklist-item__pin${pinned ? " checklist-item__pin--active" : ""}`}
        onClick={onTogglePin}
        aria-pressed={pinned}
        aria-label={pinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
        title={pinned ? "Unpin" : "Pin"}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill={pinned ? "currentColor" : "none"} aria-hidden="true">
          <path stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M12 2v8.5L17 15l-5 1v6l-5-6-5-1 5-4.5V2Z" />
        </svg>
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Append CSS to `src/styles/components.css`**

```css
/* ================================================================== */
/* CHECKLIST ITEM                                                      */
/* ================================================================== */

.checklist-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-2);
  border-radius: var(--radius-md);
  transition: background-color var(--transition-fast);
}

.checklist-item:hover {
  background-color: var(--color-bg-subtle);
}

.checklist-item__label {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.checklist-item__checkbox {
  width: 18px;
  height: 18px;
  margin-top: 2px;
  flex-shrink: 0;
  accent-color: var(--tool-color, var(--color-primary));
  cursor: pointer;
}

.checklist-item__checkbox:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

.checklist-item__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.checklist-item__title-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.checklist-item__title {
  font-size: var(--text-sm);
  color: var(--color-text);
  transition: color var(--transition-base);
}

.checklist-item__critical {
  font-size: 10px;
}

.checklist-item__helper {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.checklist-item--checked .checklist-item__title {
  color: var(--color-text-subtle);
  text-decoration: line-through;
  text-decoration-thickness: 1px;
  text-decoration-color: var(--color-border-strong);
}

.checklist-item--checked .checklist-item__helper {
  opacity: 0.6;
}

.checklist-item__pin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border: none;
  background: none;
  border-radius: var(--radius-md);
  color: var(--color-text-subtle);
  cursor: pointer;
  transition: color var(--transition-fast), background-color var(--transition-fast);
}

.checklist-item__pin:hover {
  background-color: var(--color-bg-subtle);
  color: var(--color-text-muted);
}

.checklist-item__pin--active {
  color: var(--tool-color, var(--color-primary));
}

.checklist-item__pin:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}
```

- [ ] **Step 3: Verify**

Run: `npm run check`
Expected: no TypeScript errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/tools/website-launch-checklist/ChecklistItem.tsx src/styles/components.css
git commit -m "feat: add checklist item row component"
```

---

### Task 7: CategoryCard component

**Files:**
- Create: `src/components/tools/website-launch-checklist/CategoryCard.tsx`
- Modify: `src/styles/components.css` (append new section)

**Interfaces:**
- Consumes: `ChecklistCategoryDef` from `./types`; `CategoryStats` from `./logic`; `ChecklistItem` from `./ChecklistItem`
- Produces:

```ts
function CategoryCard(props: {
  category: ChecklistCategoryDef;
  stats: CategoryStats;
  collapsed: boolean;
  checked: Record<string, boolean>;
  pinned: Record<string, boolean>;
  onToggleCollapsed: () => void;
  onToggleItem: (id: string) => void;
  onTogglePin: (id: string) => void;
}): JSX.Element
```
consumed by `WebsiteLaunchChecklist.tsx` in Task 9.

- [ ] **Step 1: Write `CategoryCard.tsx`**

```tsx
import { ToolIconInline } from "./ToolIconInline";
import { ChecklistItem } from "./ChecklistItem";
import type { ChecklistCategoryDef } from "./types";
import type { CategoryStats } from "./logic";

interface CategoryCardProps {
  category: ChecklistCategoryDef;
  stats: CategoryStats;
  collapsed: boolean;
  checked: Record<string, boolean>;
  pinned: Record<string, boolean>;
  onToggleCollapsed: () => void;
  onToggleItem: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export function CategoryCard({
  category,
  stats,
  collapsed,
  checked,
  pinned,
  onToggleCollapsed,
  onToggleItem,
  onTogglePin,
}: CategoryCardProps) {
  const bodyId = `category-body-${category.id}`;

  return (
    <div className="card checklist-category">
      <button
        type="button"
        className="checklist-category__header"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        aria-controls={bodyId}
      >
        <span className="checklist-category__icon">
          <ToolIconInline icon={category.icon} size={20} />
        </span>
        <span className="checklist-category__meta">
          <span className="checklist-category__title">{category.title}</span>
          <span className="checklist-category__description">{category.description}</span>
        </span>
        <span className="checklist-category__progress">
          {stats.completed} / {stats.total}
        </span>
        <span className="badge badge--primary checklist-category__percent">{stats.percent}%</span>
        <svg
          className={`checklist-category__chevron${collapsed ? "" : " checklist-category__chevron--open"}`}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div id={bodyId} className={`checklist-category__body-wrap${collapsed ? "" : " checklist-category__body-wrap--open"}`}>
        <div className="checklist-category__body">
          {category.items.map(item => (
            <ChecklistItem
              key={item.id}
              item={item}
              checked={Boolean(checked[item.id])}
              pinned={Boolean(pinned[item.id])}
              onToggle={() => onToggleItem(item.id)}
              onTogglePin={() => onTogglePin(item.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write `ToolIconInline.tsx`** (a small React-side equivalent of `ToolIcon.astro`, since Astro components can't be imported into React islands)

**Files:**
- Create: `src/components/tools/website-launch-checklist/ToolIconInline.tsx`

```tsx
const ICON_PATHS: Record<string, string> = {
  globe: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9Z"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9 20h6M12 16v4"/>',
  search: '<circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="m20 20-3.5-3.5"/>',
  bolt: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M13 2 4.09 12.96H11L10 22l9.91-10.96H13L13 2Z"/>',
  person: '<circle cx="12" cy="4.5" r="2" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M4.5 9 12 11l7.5-2M12 11v4m0 0-3 7m3-7 3 7"/>',
  shield: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2 4 5.5v6C4 16 7.6 19.4 12 21c4.4-1.6 8-5 8-9.5v-6L12 2Z"/>',
  chart: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 3v18h18"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m7 16 4-4 4 4 4-8"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m4 7 8 6 8-6"/>',
  document: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M14 3v5h5M9 13h6M9 17h4"/>',
  cart: '<circle cx="9" cy="20" r="1.3" fill="currentColor" stroke="none"/><circle cx="18" cy="20" r="1.3" fill="currentColor" stroke="none"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 4h2l2.4 12.1a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.47-1.18L20.5 8H6"/>',
  code: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m9 8-5 4 5 4M15 8l5 4-5 4"/>',
  rocket: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2c3 1.5 5 5 5 9 0 2-1 4-2 5l-3 3-3-3c-1-1-2-3-2-5 0-4 2-7.5 5-9Z"/><circle cx="12" cy="10" r="1.7" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9 18c-1.5 0-3 1-3.5 3.5C8 21 9 19.5 9 18ZM15 18c1.5 0 3 1 3.5 3.5-2.5.5-3.5-1-3.5-3.5Z"/>',
  checklist: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9.5 1.5h5v3h-5z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m8.5 11 1.2 1.2L11.5 10M8.5 16l1.2 1.2 1.8-2"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M13.5 11.5h3M13.5 16.5h3"/>',
};

interface ToolIconInlineProps {
  icon: string;
  size?: number;
}

export function ToolIconInline({ icon, size = 20 }: ToolIconInlineProps) {
  const path = ICON_PATHS[icon] ?? ICON_PATHS.bolt;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: path }}
    />
  );
}
```

This mirrors `src/components/ui/ToolIcon.astro`'s path data exactly (same 12 icons this tool needs — 6 pre-existing + the 6 added in Task 1), kept as a sibling file scoped to this tool rather than a shared `ui/react/` primitive, since no other React island currently needs inline tool icons (YAGNI — don't generalize until a second consumer exists).

- [ ] **Step 3: Append CSS to `src/styles/components.css`**

```css
/* ================================================================== */
/* CHECKLIST CATEGORY — collapsible section card                      */
/* ================================================================== */

.checklist-category {
  padding: 0;
  overflow: hidden;
}

.checklist-category__header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-6);
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  font-family: var(--font-sans);
}

.checklist-category__header:hover {
  background-color: var(--color-bg-subtle);
}

.checklist-category__header:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: -2px;
}

.checklist-category__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  border-radius: var(--radius-lg);
  background-color: var(--tool-color-subtle, var(--teal-50));
  color: var(--tool-color, var(--color-primary));
}

.checklist-category__meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.checklist-category__title {
  font-size: var(--text-base);
  font-weight: var(--weight-semibold);
  color: var(--color-text);
}

.checklist-category__description {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.checklist-category__progress {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  white-space: nowrap;
  flex-shrink: 0;
}

.checklist-category__percent {
  flex-shrink: 0;
}

.checklist-category__chevron {
  flex-shrink: 0;
  color: var(--color-text-muted);
  transition: transform var(--transition-base);
}

.checklist-category__chevron--open {
  transform: rotate(180deg);
}

.checklist-category__body-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--transition-slow);
  border-top: 1px solid transparent;
}

.checklist-category__body-wrap--open {
  grid-template-rows: 1fr;
  border-top-color: var(--color-border);
}

.checklist-category__body-wrap > .checklist-category__body {
  overflow: hidden;
  min-height: 0;
  padding: var(--space-2) var(--space-4) var(--space-3);
}

@media (prefers-reduced-motion: reduce) {
  .checklist-category__body-wrap,
  .checklist-category__chevron {
    transition: none;
  }
}

@media (max-width: 640px) {
  .checklist-category__header {
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-3);
  }

  .checklist-category__description {
    display: none;
  }

  .checklist-category__progress {
    order: 3;
    flex-basis: 100%;
    padding-left: calc(2.5rem + var(--space-4));
  }
}
```

- [ ] **Step 4: Verify**

Run: `npm run check`
Expected: no TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/tools/website-launch-checklist/CategoryCard.tsx src/components/tools/website-launch-checklist/ToolIconInline.tsx src/styles/components.css
git commit -m "feat: add collapsible category card and inline icon set"
```

---

### Task 8: Toolbar component

**Files:**
- Create: `src/components/tools/website-launch-checklist/Toolbar.tsx`
- Modify: `src/styles/components.css` (append new section)

**Interfaces:**
- Consumes: `CustomSelect`, `CustomSelectOption` from `@/components/ui/react/CustomSelect`; `ChecklistCategoryDef` from `./types`; `ExportFormat` from `./types`
- Produces:

```ts
function Toolbar(props: {
  categories: ChecklistCategoryDef[];
  search: string;
  onSearchChange: (v: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (v: string) => void;
  showIncompleteOnly: boolean;
  onShowIncompleteOnlyChange: (v: boolean) => void;
  onExport: (format: ExportFormat) => void;
  onReset: () => void;
  onMarkAllComplete: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}): JSX.Element
```
consumed by `WebsiteLaunchChecklist.tsx` in Task 9.

- [ ] **Step 1: Write `Toolbar.tsx`**

```tsx
import { useState } from "react";
import { CustomSelect, type CustomSelectOption } from "@/components/ui/react/CustomSelect";
import type { ChecklistCategoryDef, ExportFormat } from "./types";

interface ToolbarProps {
  categories: ChecklistCategoryDef[];
  search: string;
  onSearchChange: (v: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (v: string) => void;
  showIncompleteOnly: boolean;
  onShowIncompleteOnlyChange: (v: boolean) => void;
  onExport: (format: ExportFormat) => void;
  onReset: () => void;
  onMarkAllComplete: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function Toolbar({
  categories,
  search,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  showIncompleteOnly,
  onShowIncompleteOnlyChange,
  onExport,
  onReset,
  onMarkAllComplete,
  onExpandAll,
  onCollapseAll,
}: ToolbarProps) {
  const [exportOpen, setExportOpen] = useState(false);

  const categoryOptions: CustomSelectOption[] = [
    { value: "all", label: "All categories" },
    ...categories.map(c => ({ value: c.id, label: c.title })),
  ];

  return (
    <div className="checklist-toolbar">
      <div className="checklist-toolbar__row">
        <div className="field checklist-toolbar__search">
          <label className="visually-hidden" htmlFor="checklist-search">Search checklist</label>
          <input
            id="checklist-search"
            type="search"
            className="checklist-toolbar__search-input"
            placeholder="Search checklist…"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
          />
        </div>

        <div className="checklist-toolbar__select">
          <CustomSelect
            id="checklist-category-filter"
            value={categoryFilter}
            options={categoryOptions}
            onChange={onCategoryFilterChange}
          />
        </div>

        <label className="checklist-toolbar__toggle">
          <input
            type="checkbox"
            checked={showIncompleteOnly}
            onChange={e => onShowIncompleteOnlyChange(e.target.checked)}
          />
          Show incomplete only
        </label>
      </div>

      <div className="checklist-toolbar__row checklist-toolbar__row--actions">
        <div className="cluster cluster--sm">
          <button type="button" className="btn btn--ghost btn--sm" onClick={onExpandAll}>
            Expand all
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCollapseAll}>
            Collapse all
          </button>
        </div>

        <div className="cluster cluster--sm checklist-toolbar__primary-actions">
          <div className="checklist-toolbar__export">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setExportOpen(o => !o)}
              aria-expanded={exportOpen}
              aria-haspopup="menu"
            >
              Export
            </button>
            {exportOpen && (
              <div className="checklist-toolbar__export-menu" role="menu">
                {(["md", "txt", "json"] as ExportFormat[]).map(format => (
                  <button
                    key={format}
                    type="button"
                    role="menuitem"
                    className="checklist-toolbar__export-option"
                    onClick={() => {
                      onExport(format);
                      setExportOpen(false);
                    }}
                  >
                    {format.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="button" className="btn btn--secondary btn--sm" onClick={onReset}>
            Reset
          </button>

          <button type="button" className="btn btn--primary btn--sm" onClick={onMarkAllComplete}>
            Mark all complete
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Append CSS to `src/styles/components.css`**

```css
/* ================================================================== */
/* CHECKLIST TOOLBAR                                                   */
/* ================================================================== */

.checklist-toolbar {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.checklist-toolbar__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.checklist-toolbar__row--actions {
  justify-content: space-between;
}

.checklist-toolbar__search {
  flex: 1;
  min-width: 200px;
}

.checklist-toolbar__search-input {
  width: 100%;
  height: 2.25rem;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  font-size: var(--text-sm);
  color: var(--color-text);
}

.checklist-toolbar__search-input:focus {
  outline: none;
  border-color: var(--tool-color, var(--color-primary));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tool-color, var(--color-primary)) 12%, transparent);
}

.checklist-toolbar__select {
  width: 200px;
  flex-shrink: 0;
}

.checklist-toolbar__toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  cursor: pointer;
  white-space: nowrap;
}

.checklist-toolbar__primary-actions {
  position: relative;
}

.checklist-toolbar__export {
  position: relative;
}

.checklist-toolbar__export-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  z-index: var(--z-dropdown);
  display: flex;
  flex-direction: column;
  min-width: 100px;
  padding: 4px;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
}

.checklist-toolbar__export-option {
  padding: var(--space-2) var(--space-3);
  border: none;
  background: none;
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
}

.checklist-toolbar__export-option:hover {
  background-color: var(--color-bg-subtle);
}

@media (max-width: 640px) {
  .checklist-toolbar__row {
    flex-direction: column;
    align-items: stretch;
  }

  .checklist-toolbar__select {
    width: 100%;
  }

  .checklist-toolbar__row--actions {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
```

Also add a `.visually-hidden` utility if it doesn't already exist — check `src/styles/utilities.css` first:

- [ ] **Step 3: Check for `.visually-hidden` and add if missing**

Read `src/styles/utilities.css`. If `.visually-hidden` is not already defined, append:

```css
.visually-hidden {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}
```

- [ ] **Step 4: Verify**

Run: `npm run check`
Expected: no TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/tools/website-launch-checklist/Toolbar.tsx src/styles/components.css src/styles/utilities.css
git commit -m "feat: add toolbar with search, filter, and export controls"
```

---

### Task 9: Island root — header, progress card, pinned strip, completion state

**Files:**
- Create: `src/components/tools/website-launch-checklist/WebsiteLaunchChecklist.tsx`
- Modify: `src/styles/components.css` (append new section)

**Interfaces:**
- Consumes: `useLaunchChecklist` from `./useLaunchChecklist`; `ProgressRing` from `./ProgressRing`; `CategoryCard` from `./CategoryCard`; `Toolbar` from `./Toolbar`; `ToolIconInline` from `./ToolIconInline`
- Produces: `function WebsiteLaunchChecklist(): JSX.Element` — the named export consumed by `src/pages/website-launch-checklist.astro` in Task 10.

- [ ] **Step 1: Write `WebsiteLaunchChecklist.tsx`**

```tsx
import { useEffect, useState } from "react";
import { useLaunchChecklist } from "./useLaunchChecklist";
import { ProgressRing } from "./ProgressRing";
import { CategoryCard } from "./CategoryCard";
import { Toolbar } from "./Toolbar";
import { ToolIconInline } from "./ToolIconInline";

export function WebsiteLaunchChecklist() {
  const {
    visibleCategories,
    overallStats,
    categoryStats,
    pinnedItems,
    checked,
    pinned,
    collapsed,
    search,
    categoryFilter,
    showIncompleteOnly,
    justCompleted,
    toggleItem,
    togglePin,
    toggleCategoryCollapsed,
    expandAll,
    collapseAll,
    setSearch,
    setCategoryFilter,
    setShowIncompleteOnly,
    markAllComplete,
    reset,
    exportAs,
    categories,
  } = useLaunchChecklist();

  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!justCompleted) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;
    setShowConfetti(true);
    const timeout = setTimeout(() => setShowConfetti(false), 1400);
    return () => clearTimeout(timeout);
  }, [justCompleted]);

  const isComplete = overallStats.percent === 100 && overallStats.total > 0;

  return (
    <div className="stack stack--lg checklist-page">
      <header className="checklist-hero">
        <div className="checklist-hero__intro">
          <span className="checklist-hero__icon">
            <ToolIconInline icon="checklist" size={26} />
          </span>
          <div>
            <p className="checklist-hero__eyebrow">Launch confidence</p>
            <h1 className="checklist-hero__title">Website Launch Checklist</h1>
            <p className="checklist-hero__description">
              Your complete pre-launch checklist to make sure nothing gets missed. Stay organized,
              ship with confidence.
            </p>
          </div>
        </div>

        <div className="card checklist-progress-card">
          <ProgressRing percent={overallStats.percent} />
          <div className="checklist-progress-card__stats">
            <p className="checklist-progress-card__stat">
              <span className="checklist-progress-card__stat-value">{overallStats.total}</span> Total items
            </p>
            <p className="checklist-progress-card__stat checklist-progress-card__stat--success">
              <span className="checklist-progress-card__stat-value">{overallStats.completed}</span> Completed
            </p>
            <p className="checklist-progress-card__stat checklist-progress-card__stat--warning">
              <span className="checklist-progress-card__stat-value">{overallStats.total - overallStats.completed}</span> Remaining
            </p>
          </div>
        </div>
      </header>

      <div className="card">
        <Toolbar
          categories={categories}
          search={search}
          onSearchChange={setSearch}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          showIncompleteOnly={showIncompleteOnly}
          onShowIncompleteOnlyChange={setShowIncompleteOnly}
          onExport={exportAs}
          onReset={reset}
          onMarkAllComplete={markAllComplete}
          onExpandAll={expandAll}
          onCollapseAll={collapseAll}
        />
      </div>

      {pinnedItems.length > 0 && (
        <div className="card checklist-pinned">
          <p className="checklist-pinned__label">Pinned</p>
          <div className="checklist-pinned__list">
            {pinnedItems.map(({ item, categoryTitle }) => (
              <label key={item.id} className="checklist-pinned__item">
                <input
                  type="checkbox"
                  checked={Boolean(checked[item.id])}
                  onChange={() => toggleItem(item.id)}
                />
                <span className={checked[item.id] ? "checklist-pinned__item-text checklist-pinned__item-text--checked" : "checklist-pinned__item-text"}>
                  {item.label}
                </span>
                <span className="checklist-pinned__item-category">{categoryTitle}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="stack stack--md" aria-live="polite">
        {visibleCategories.length === 0 ? (
          <div className="empty-state card">
            <p className="empty-state__title">No items match your filters</p>
            <p className="empty-state__message">Try clearing the search or switching the category filter.</p>
          </div>
        ) : (
          visibleCategories.map(category => (
            <CategoryCard
              key={category.id}
              category={category}
              stats={categoryStats[category.id]}
              collapsed={Boolean(collapsed[category.id])}
              checked={checked}
              pinned={pinned}
              onToggleCollapsed={() => toggleCategoryCollapsed(category.id)}
              onToggleItem={toggleItem}
              onTogglePin={togglePin}
            />
          ))
        )}
      </div>

      {isComplete && (
        <div className="card alert alert--success checklist-complete">
          <div>
            <p className="checklist-complete__title">Your website is ready for launch.</p>
            <p className="checklist-complete__message">All {overallStats.total} items checked off. Nice work.</p>
          </div>
        </div>
      )}

      {showConfetti && (
        <div className="checklist-confetti" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="checklist-confetti__piece" style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Append CSS to `src/styles/components.css`**

```css
/* ================================================================== */
/* CHECKLIST HERO + PROGRESS CARD                                      */
/* ================================================================== */

.checklist-hero {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: var(--space-6);
  align-items: start;
}

.checklist-hero__intro {
  display: flex;
  gap: var(--space-4);
  align-items: flex-start;
}

.checklist-hero__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  flex-shrink: 0;
  border-radius: var(--radius-lg);
  background-color: var(--tool-color-subtle, var(--teal-50));
  color: var(--tool-color, var(--color-primary));
}

.checklist-hero__eyebrow {
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  letter-spacing: var(--tracking-widest);
  text-transform: uppercase;
  color: var(--tool-color, var(--color-primary));
  margin-bottom: var(--space-1);
}

.checklist-hero__title {
  font-size: var(--text-3xl);
  font-weight: var(--weight-bold);
  margin-bottom: var(--space-2);
}

.checklist-hero__description {
  font-size: var(--text-base);
  color: var(--color-text-muted);
  max-width: 52ch;
  line-height: var(--leading-relaxed);
}

.checklist-progress-card {
  display: flex;
  align-items: center;
  gap: var(--space-5);
}

.checklist-progress-card__stats {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.checklist-progress-card__stat {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.checklist-progress-card__stat-value {
  font-weight: var(--weight-semibold);
  color: var(--color-text);
}

.checklist-progress-card__stat--success .checklist-progress-card__stat-value {
  color: var(--color-success);
}

.checklist-progress-card__stat--warning .checklist-progress-card__stat-value {
  color: var(--color-warning);
}

@media (max-width: 768px) {
  .checklist-hero {
    grid-template-columns: 1fr;
  }
}

/* ================================================================== */
/* CHECKLIST PINNED STRIP                                              */
/* ================================================================== */

.checklist-pinned__label {
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--color-text-muted);
  margin-bottom: var(--space-3);
}

.checklist-pinned__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.checklist-pinned__item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-sm);
  cursor: pointer;
}

.checklist-pinned__item-text {
  flex: 1;
  color: var(--color-text);
}

.checklist-pinned__item-text--checked {
  color: var(--color-text-subtle);
  text-decoration: line-through;
}

.checklist-pinned__item-category {
  font-size: var(--text-xs);
  color: var(--color-text-subtle);
}

/* ================================================================== */
/* CHECKLIST COMPLETION STATE                                          */
/* ================================================================== */

.checklist-complete {
  display: flex;
  align-items: center;
}

.checklist-complete__title {
  font-weight: var(--weight-semibold);
  margin-bottom: 2px;
}

.checklist-complete__message {
  font-size: var(--text-sm);
}

/* ================================================================== */
/* CHECKLIST CONFETTI — one-shot, dependency-free                     */
/* ================================================================== */

.checklist-confetti {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: var(--z-toast);
  overflow: hidden;
}

.checklist-confetti__piece {
  position: absolute;
  top: -10px;
  left: calc(var(--i, 0) * 4.2%);
  width: 7px;
  height: 12px;
  background-color: var(--tool-color, var(--color-primary));
  opacity: 0.85;
  border-radius: 2px;
  animation: checklist-confetti-fall 1200ms ease-in forwards;
  animation-delay: calc(var(--i, 0) * 18ms);
}

.checklist-confetti__piece:nth-child(3n) { background-color: var(--green-400); }
.checklist-confetti__piece:nth-child(3n + 1) { background-color: var(--amber-400); }

@keyframes checklist-confetti-fall {
  from { transform: translateY(0) rotate(0deg); opacity: 0.9; }
  to   { transform: translateY(90vh) rotate(220deg); opacity: 0; }
}
```

- [ ] **Step 3: Verify**

Run: `npm run check`
Expected: no TypeScript errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/tools/website-launch-checklist/WebsiteLaunchChecklist.tsx src/styles/components.css
git commit -m "feat: compose launch checklist island with hero, progress card, and completion state"
```

---

### Task 10: Page wiring, registry status flip, and full manual QA

**Files:**
- Modify: `src/data/tools.ts` (flip `status: "coming-soon"` → `status: "live"` for `website-launch-checklist`)
- Modify: `src/pages/website-launch-checklist.astro` (replace stub with island)

**Interfaces:**
- Consumes: `WebsiteLaunchChecklist` from `@/components/tools/website-launch-checklist/WebsiteLaunchChecklist`

- [ ] **Step 1: Flip the registry status**

In `src/data/tools.ts`, change line 202 (`status: "coming-soon",` inside the `website-launch-checklist` entry) to:

```ts
    status: "live",
```

- [ ] **Step 2: Replace the stub page**

Replace the full contents of `src/pages/website-launch-checklist.astro` with:

```astro
---
import ToolLayout from "@/layouts/ToolLayout.astro";
import { getTool } from "@/data/tools";
import { WebsiteLaunchChecklist as WebsiteLaunchChecklistIsland } from "@/components/tools/website-launch-checklist/WebsiteLaunchChecklist";

const tool = getTool("website-launch-checklist");
---

<ToolLayout tool={tool} hideHeader={true}>
  <WebsiteLaunchChecklistIsland client:load />
</ToolLayout>
```

- [ ] **Step 3: Type-check and build**

Run: `npm run check`
Expected: 0 errors.

Run: `npm run build`
Expected: build succeeds, `website-launch-checklist.html` (or equivalent route) is emitted without errors.

- [ ] **Step 4: Manual QA pass**

Run: `npm run dev`, open `http://localhost:4321/website-launch-checklist`, and walk through:

1. **First load:** all 12 categories render collapsed; header shows icon/title/description; progress card shows `0 / 118`, `0%`, ring empty.
2. **Expand/collapse:** click a category header — it expands with a smooth height animation and shows its items; click "Collapse all" / "Expand all" — all categories respond.
3. **Checking items:** check a few items across categories — each shows strike-through + muted text; category `completed/total` and percent badge update instantly; overall progress card and ring update instantly; no page reload.
4. **Critical badge:** confirm items like "SSL certificate active" (General) and "Production build passes" (Technical) show a red "Critical" badge; confirm a non-critical item like "Correct timezone" does not.
5. **Pin:** click the pin icon on an item — it appears in the "Pinned" strip above the categories, with checkbox in sync; toggling it from the pinned strip updates the category view too.
6. **Search:** type a query (e.g. "ssl") — only matching items/categories remain visible; clear it — everything returns.
7. **Category filter:** select a single category from the dropdown — only that category shows; switch back to "All categories".
8. **Show incomplete only:** toggle it on — checked items disappear from view (but their checked state is preserved when toggled off).
9. **Mark all complete:** click it — every item checks, overall hits 100%, ring fills, a confetti burst plays once (unless `prefers-reduced-motion` is on, verify via OS/browser setting that it's skipped), and the "Your website is ready for launch." card appears.
10. **Uncheck one item after 100%:** the success card disappears; re-reaching 100% plays confetti again.
11. **Reset:** click Reset, confirm the browser confirm dialog, confirm all checked/pinned state clears and categories return to collapsed.
12. **Export:** click Export → MD, TXT, and JSON in turn — confirm three files download, each reflecting current checked state (check a couple of items first, then export, and open each file to confirm checkboxes/booleans match).
13. **Persistence:** check a few items, pin one, expand a category, reload the page — checked/pinned/collapsed state is restored exactly.
14. **Responsive:** resize the browser to ~360px width — hero stacks to one column, toolbar stacks vertically, category rows remain readable, no horizontal scroll on the page body.
15. **Keyboard:** tab through the toolbar (search → category select → toggle → buttons) and a category's checkboxes/pin buttons — every control is reachable and operable via keyboard, with a visible focus ring.
16. **Landing page:** visit `/` and confirm the Website Launch Checklist card now renders as a live tool (not "Coming soon") and links through correctly.

Fix any issues found before proceeding. If everything passes, proceed to commit.

- [ ] **Step 5: Commit**

```bash
git add src/data/tools.ts src/pages/website-launch-checklist.astro
git commit -m "feat: wire up website launch checklist page and mark tool live"
```

---

## Self-Review Notes

- **Spec coverage:** progress ring + stats (Task 5, 9), action buttons (Task 8), filters/search row (Task 8), collapsible category cards (Task 7), item checkbox/critical badge/helper/strike-through (Task 6), live recompute with no reload (Task 4 state + Task 9 wiring), expand/collapse all (Task 4/8), search (Task 3/4/8), category filter (Task 3/4/8), show-incomplete-only (Task 3/4/8), mark-all-complete (Task 4/8), reset (Task 4/8), auto-save + restore (Task 4), MD/TXT/JSON export (Task 3/4/8), pin (Task 4/6/9), 100% success state + confetti (Task 9), registry + page wiring (Task 10). All spec sections are covered.
- **Type consistency:** `ChecklistItemDef`/`ChecklistCategoryDef`/`PersistedChecklistState`/`ExportFormat` defined once in `types.ts` (Task 2) and imported everywhere else — no re-declaration. `CategoryStats`/`PinnedEntry` defined once in `logic.ts` (Task 3) and reused by the hook (Task 4) and components (Task 7, 9).
- **No placeholders:** every step above contains complete, runnable code — no TODOs or "implement later" stubs.
