# Website Launch Checklist — Design

## Purpose

A new tool page (`website-launch-checklist`) that lets developers work through a
pre-launch checklist entirely in the browser: check off items across 12
categories, track progress, mark launch-blocking items as Critical, pin
frequently-referenced items, and export the checklist state. All state is
local (localStorage) — nothing is sent anywhere.

The registry entry and stub page for this tool already exist
(`src/data/tools.ts`, `src/pages/website-launch-checklist.astro`, both marked
`status: "coming-soon"`). This work replaces the stub with a real
implementation and flips the status to `"live"`.

## Files

Following the existing `seo-package-generator` / `legal-pages-generator`
pattern (island root + hook + pure logic + panel components):

```
src/data/tools.ts                                    # flip status → "live"
src/pages/website-launch-checklist.astro              # ToolLayout + island
src/components/tools/website-launch-checklist/
  WebsiteLaunchChecklist.tsx    # island root, composes everything
  useLaunchChecklist.ts         # state, derived stats, persistence, actions
  checklistData.ts              # static category/item definitions (pure data)
  logic.ts                      # pure: filtering, stats, export builders
  ProgressRing.tsx               # circular SVG progress indicator
  CategoryCard.tsx                # one collapsible category section
  ChecklistItem.tsx               # one checkbox row
  Toolbar.tsx                    # search / filter / show-incomplete / actions
```

Shared helpers reused as-is (no new dependencies):
- `src/lib/storage.ts` — `storageGet`/`storageSet` for localStorage
- `src/lib/download.ts` — `downloadText` for MD/TXT/JSON export

## Data model

```ts
type ChecklistItemDef = {
  id: string;            // stable slug, e.g. "general-ssl-certificate"
  label: string;
  critical?: boolean;
  helper?: string;        // optional short explanatory text
};

type ChecklistCategoryDef = {
  id: string;             // e.g. "general"
  title: string;
  description: string;
  icon: string;           // ToolIcon id
  items: ChecklistItemDef[];
};
```

`checklistData.ts` exports a `const CHECKLIST_CATEGORIES: ChecklistCategoryDef[]`
with the 12 categories and full item list supplied by the user (General, UI/UX,
SEO, Performance, Accessibility, Security, Analytics, Forms, Content,
Ecommerce (optional), Technical, Final Launch). Ecommerce is tagged so it can
visually read as optional but is not functionally different (no conditional
hiding — YAGNI, user didn't ask for conditional category visibility).

### Critical items (launch blockers)

Per user direction ("I would not confidently launch without checking this"),
these items are flagged `critical: true`. Where the user's shorthand mapped to
two concrete items in the source list, both are marked:

- **General:** SSL certificate active; WWW/non-WWW redirect configured;
  HTTP → HTTPS redirect; robots.txt exists; sitemap.xml generated
- **SEO:** Title on every page; Meta descriptions added; H1 on every page;
  Image alt attributes
- **Performance:** No console errors
- **Security:** Secrets removed from frontend; API keys not exposed
- **Analytics:** Google Search Console verified
- **Forms:** Contact form submits; Emails received; Required fields validated
- **Content:** No Lorem Ipsum; No placeholder images; No broken links;
  Contact info correct
- **Technical:** Environment variables configured; Production build passes;
  Backups configured
- **Final Launch:** DNS propagated; Production deployment successful; Cache
  cleared; CDN working; Cross-browser tested; Mobile tested on real device;
  Final client approval

All other items are plain (non-critical).

## State & persistence

`useLaunchChecklist.ts` owns a single state object, persisted as one JSON blob
under one `storage.ts` key (`"website-launch-checklist"`):

```ts
type PersistedState = {
  checked: Record<string, boolean>;     // itemId → done
  pinned: Record<string, boolean>;      // itemId → pinned
  collapsed: Record<string, boolean>;   // categoryId → collapsed (default true = collapsed)
};
```

Ephemeral (not persisted, resets on reload): search query, category filter,
"show incomplete only" toggle. These are cheap to reconstruct and don't carry
meaningful state across visits.

Categories default to **collapsed** on first visit (no stored state yet).

Derived (via `useMemo` in the hook, not persisted):
- per-category `{ completed, total, percent }`
- overall `{ completed, total, percent }`
- filtered/visible item set (after search + category filter + incomplete-only)
- pinned items list (flattened across categories, in category order)

## Actions (exposed by the hook)

- `toggleItem(id)` — flip checked state, instant recompute
- `togglePin(id)`
- `toggleCategoryCollapsed(id)`
- `expandAll()` / `collapseAll()`
- `setSearch(query)` / `setCategoryFilter(id | "all")` / `setShowIncompleteOnly(bool)`
- `markAllComplete()` — sets every item's checked = true
- `reset()` — clears all checked/pinned state (collapsed state also resets); browser `confirm()` before destructive reset, consistent with this being a locally-scoped, easily-undone-by-recheck action (no custom modal needed — YAGNI)
- `exportAs("md" | "txt" | "json")` — builds file via `logic.ts` builders + `downloadText`

## Components

**`WebsiteLaunchChecklist.tsx`** — island root. Renders progress card, toolbar,
pinned strip (if any pinned items and not filtered empty), category cards,
completion state card. Wires everything to `useLaunchChecklist`.

**`ProgressRing.tsx`** — pure presentational SVG circular progress (percent,
size, stroke). New CSS-driven component; no existing primitive to reuse per
the explore findings. Respects `prefers-reduced-motion` for the fill
transition.

**`CategoryCard.tsx`** — header (icon, title, description, `completed/total`,
percent badge, collapse toggle) + animated collapsible body listing
`ChecklistItem`s. Height animation via CSS grid-rows trick or
max-height transition, respecting `prefers-reduced-motion` (instant toggle
when reduced motion requested).

**`ChecklistItem.tsx`** — checkbox row: native `<input type="checkbox">`
(never a fake div, for accessibility/keyboard support) + label, optional
Critical `.badge--danger`-style badge, optional helper text, pin button.
Checked state applies a subtle strike-through + muted color via a CSS class,
transitioned.

**`Toolbar.tsx`** — search input, category `<select>` (reusing
`CustomSelect` if it fits, otherwise a native `<select>` — decide at
implementation time based on fit), "Show incomplete only" toggle, Export
dropdown/menu (MD/TXT/JSON), Reset button, Mark all complete button.

## Export formats

- **Markdown:** `## Category` headings, `- [x]` / `- [ ]` items, `**Critical**`
  suffix on critical items, overall percent as a header line.
- **Plain text:** indented category headers, `[x]`/`[ ]` prefixes.
- **JSON:** `{ generatedAt, overallPercent, categories: [{ id, title, percent, items: [{ id, label, critical, checked }] }] }`.

All three preserve current checked state at export time. Built as pure
functions in `logic.ts` (`toMarkdown(state)`, `toPlainText(state)`,
`toJson(state)`) so they're independently testable.

## Completion state

When overall percent reaches 100%: a small one-shot, dependency-free confetti
burst (plain DOM+CSS, a handful of absolutely-positioned divs animated via CSS
keyframes, removed from the DOM after the animation) fires once per session
per completion transition (not on every re-render while already at 100%), and
is skipped entirely under `prefers-reduced-motion`. Below/alongside it, a
success card reading "Your website is ready for launch." replaces the normal
CTA row. Dropping back under 100% (unchecking an item) simply hides the
success card again — no re-trigger of confetti until 100% is reached again
from a lower state.

## Styling

New rules added to `src/styles/components.css` (existing tokens only, no new
values in `tokens.css`): `.progress-ring`, `.checklist-toolbar`,
`.checklist-category` (+ header/body/collapsed states),
`.checklist-item` (+ `--checked`, `--critical` modifiers), `.checklist-pinned`.
Layout uses existing `.stack`/`.cluster`/`.grid` helpers from `layout.css`.
Responsive: single column below 768px per existing tool conventions, no new
breakpoints needed.

## Out of scope (explicitly deferred, per YAGNI)

- PDF export (MD/TXT/JSON only, confirmed with user)
- Conditional hide/show of the "optional" Ecommerce category
- Multi-checklist / multi-project support (single checklist instance only)
- Any server sync — purely localStorage, matches project's client-only philosophy
