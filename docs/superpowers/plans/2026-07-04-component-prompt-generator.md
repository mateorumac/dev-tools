# AI Component Prompt Generator — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-only tool that turns structured form input about a UI component into a polished, copy-ready prompt for AI coding assistants (Claude, ChatGPT, Cursor, Windsurf, etc.), matching the existing dev-tools design language and architecture.

**Architecture:** A single React island (`ComponentPromptGenerator`) rendered by a thin `.astro` page via `ToolLayout hideHeader`. State lives in one `use…` hook that mirrors the SEO/Legal generators: a flat `PromptFields` object persisted to the URL hash (base64 JSON), a memoised pure `generatePrompt(fields, mode)` transform in `logic.ts`, and a `computeQuality(fields)` completeness score. Layout is the established left-form / right-sticky-output workspace with a quality ring, an output-mode switcher, and copy/download actions. **No AI calls, no backend, no network, no new dependencies.**

**Tech Stack:** Astro 5 (static), React 19 island (`client:load`), TypeScript strict, plain CSS with `@layer`/tokens, `CustomSelect` primitive, Clipboard + Blob APIs.

## Global Constraints

_Copied from CLAUDE.md and observed codebase conventions. Every task implicitly includes these._

- **No new dependencies.** Native browser APIs only (Clipboard, Blob). Do not add a test runner, markdown lib, or UI library.
- **No AI / no network / no backend.** The tool only assembles text locally. Never imply it calls a model.
- **TypeScript strict.** No `any` (use `unknown` + narrowing). No non-null `!` without a justifying comment. Path alias `@/` → `src/`.
- **Tokens only.** No hard-coded colors/spacing/font-sizes in CSS — use `tokens.css` custom properties and the per-tool accent vars (`--tool-color`, `--tool-color-subtle`, `--tool-color-muted`, `--tool-color-dark`) that `ToolLayout` injects.
- **CSS layering.** All tool CSS goes in `src/styles/tools/component-prompt-generator.css`, imported into `global.css` under `layer(components)`. BEM-lite class names, prefix every class with `cpg-`. No `!important` outside the utilities layer.
- **`<head>` only via `SEO.astro`.** The tool never writes head tags. Registry entry already exists in `src/data/tools.ts` (`id: "component-prompt-generator"`, accent `indigo`, currently `status: "coming-soon"`).
- **Isolation.** All bespoke code under `src/components/tools/component-prompt-generator/`. Never import another tool's code; never let another tool import this.
- **Zero-JS shell; island only on this page.** Lazy nothing heavy (there is nothing heavy). Reserve space for async UI to avoid CLS.
- **Accessibility.** One `<h1>` (the hero title). Labels for every input; `:focus-visible` rings; checklist items that are actionable are real `<button>`s; `aria-live` on the copied confirmation.
- **Verification (no unit-test runner exists in this repo).** Each task is verified with `npm run check` (astro/tsc, must be clean) and, for the final integration, `npm run build`. Behavioral verification is the manual testing checklist in Task 9. Do **not** introduce vitest/jest.
- **Commit cadence.** One commit per task, present-tense `feat:`/`refactor:` messages, ending with the Co-Authored-By trailer.

---

## File Structure

All new files (mirrors `seo-package-generator/` layout):

| File | Responsibility |
|---|---|
| `src/pages/component-prompt-generator.astro` | **Replace** the coming-soon placeholder. Thin: import `ToolLayout` + island, render `client:load`. |
| `src/components/tools/component-prompt-generator/logic.ts` | Pure, framework-free: `PromptFields` type, option registries, `DEFAULT_FIELDS`, `generatePrompt`, per-mode section builders, `computeQuality`, helpers. Testable in isolation, no React/DOM. |
| `src/components/tools/component-prompt-generator/useComponentPrompt.ts` | React state + wiring: hash encode/decode, `setField`, list add/update/remove, output mode, `copy`, `download`, memoised `output`/`quality`. Calls only `logic.ts`. |
| `src/components/tools/component-prompt-generator/ComponentPromptGenerator.tsx` | Island entry: hero, two-column layout, quality card, output card, features, about + related. |
| `src/components/tools/component-prompt-generator/InputForm.tsx` | Left column: collapsible field groups, `CustomSelect`s, text inputs/areas, chip multi-selects, dynamic list rows. |
| `src/components/tools/component-prompt-generator/QualityCard.tsx` | Right column: circular ring + clickable completeness checklist (copy of the SEO/Legal health card, `cpg-` prefixed). |
| `src/components/tools/component-prompt-generator/OutputCard.tsx` | Right column: mode switcher tabs, monospace prompt preview, char/word count, copy + download + copy-as-markdown. |
| `src/components/tools/component-prompt-generator/StickyBar.tsx` | Mobile-only sticky bar: quality % + primary "Copy prompt" (mirrors other tools' `StickyBar`). |
| `src/styles/tools/component-prompt-generator.css` | All `cpg-` styles. Imported in `global.css`. |

Modified files:

| File | Change |
|---|---|
| `src/styles/global.css` | Add one `@import "./tools/component-prompt-generator.css" layer(components);` line. |
| `src/data/tools.ts` | Flip `status: "coming-soon"` → `"live"`; set `related: ["seo-package-generator", "legal-pages-generator"]`; optionally `featured: true`. |
| `src/components/shell/Footer.astro` | Add a footer link (match how existing live tools are listed). |

---

## Section 1 — Recommended form field groups

Six collapsible groups (groups 1–2 open by default; 3–6 collapsed), keyed `1..6` for the same `openSections`/`openSection` pattern the Legal tool uses so quality-check clicks can expand the owning group and focus the field.

1. **Basics** (open) — `componentName` (text), `componentType` (select), `framework` (select), `styling` (select).
2. **Design direction** (open) — `visualStyle` (select), `designSystemNotes` (textarea: existing tokens/brand), `referenceNotes` (textarea: "looks like X").
3. **Layout & responsive** — `layoutNotes` (textarea), `responsive` (select: mobile-first / desktop-first / fluid / fixed), `breakpointNotes` (text).
4. **Behavior & states** — `states` (chip multi-select: hover, active, focus, loading, disabled, error, empty, success), `interactions` (textarea), `props` (dynamic list of `{name, type, description}` rows).
5. **Accessibility & constraints** — `a11y` (chip multi-select: keyboard nav, ARIA roles, focus management, screen-reader labels, reduced-motion, color-contrast), `technical` (textarea: TS strict, no libs, SSR-safe…), `filesToTouch` (textarea), `avoid` (textarea: things the AI must not do).
6. **Extra context** — `extraContext` (textarea), `outputMode` (segmented control, but also surfaced on the output card).

A **preset** row at the top (like Legal's presets) offers quick starts: "SaaS dashboard widget", "Marketing hero section", "Pricing table", "Data table", "Auth form" — each fills sensible defaults across groups.

---

## Section 2 — Component/file structure

See the File Structure table above. The split mirrors `seo-package-generator/` exactly: `logic.ts` (pure) ← `useComponentPrompt.ts` (state) ← `ComponentPromptGenerator.tsx` (composition) → `InputForm` / `QualityCard` / `OutputCard` / `StickyBar` (presentational). This is the CLAUDE.md "Adding a New Tool" contract.

---

## Section 3 — State management approach

Identical to `useSeoPackage`/`useLegalPages`:

- One flat `PromptFields` object in `useState`, initialised from `window.location.hash` (base64-encoded `JSON`) or `DEFAULT_FIELDS`.
- `setField<K>(key, value)` does immutable update **and** `history.replaceState` hash sync (Legal's inline-in-setter variant, so preset/list mutations stay in sync too).
- List helpers for `props`: `addProp`, `updateProp(i, item)`, `removeProp(i)`.
- Chip multi-selects (`states`, `a11y`) stored as `string[]`; toggled via `setField`.
- UI-only state: `openSections: Record<number, boolean>`, `outputMode`, `copiedSection`.
- `output = useMemo(() => generatePrompt(fields, outputMode), [fields, outputMode])`.
- `quality = useMemo(() => computeQuality(fields), [fields])`.
- `copy(section, text)` → Clipboard API + 1.8s `copiedSection` reset (with `aria-live`). `download()` → Blob → `.md`.

---

## Section 4 — Prompt template generation approach

`generatePrompt(fields, mode)` is a pure function returning a single string. Internally it composes **section builders**, each returning `string | null` (null ⇒ omit, so empty fields never leave hollow headings). Sections, in order, for the **Full** mode:

`# Goal` · `## Context` · `## Requirements` · `## Design direction` · `## Functional behavior` · `## States` · `## Responsive behavior` · `## Accessibility` · `## Technical constraints` · `## Files to create/modify` · `## Deliverables` · `## Things to avoid`

The four **output modes** reuse the same builders with different section subsets/framing:

- **Full detailed prompt** — all sections, verbose framing.
- **Short focused prompt** — Goal + condensed Requirements + Design + key States + Avoid, tightened to a few sentences.
- **Implementation plan only** — reframes as "Produce a step-by-step implementation plan (do not write code yet)…" + Context/Requirements/Constraints.
- **Refactor existing component** — leads with "Refactor the existing component in `{filesToTouch}` …", emphasises Avoid/Constraints/States, drops greenfield scaffolding language.

Output is plain Markdown (headings + bullet lists) so it pastes cleanly into any assistant. A pure `esc`-free approach is fine (this is prose, not HTML) but each list item is trimmed and blank groups skipped. Section builders live in `logic.ts`; no template engine, no dependency.

---

## Section 5 — Copy actions

- **Copy prompt** (primary, on OutputCard + StickyBar) → full current-mode text.
- **Copy as Markdown** is the same content (already Markdown) — so instead the secondary action is **Download `.md`** (`component-prompt.md`).
- Each uses the shared `copy(section, text)` with the check-mark confirmation and `aria-live="polite"` announcement, exactly like the SEO tool.

---

## Section 6 — Quality/completeness checklist

`computeQuality(fields)` returns `{ score, total, percentage, checks: QualityCheck[] }` where each check is `{ id, label, hint, status: 'pass'|'warn'|'fail', fieldId?, sectionNum? }`. Rendered by `QualityCard` (ring + clickable list); clicking a failing check calls `onCheckClick(fieldId, sectionNum)` → `openSection(sectionNum)` then `requestAnimationFrame` scroll+focus. Proposed checks:

1. Component name provided (fail if empty).
2. Component type chosen.
3. Framework chosen.
4. Styling approach chosen.
5. Visual style chosen.
6. At least one state selected (warn if none).
7. Accessibility requirements described or at least one a11y chip (warn if none).
8. Responsive behavior specified (warn).
9. "Things to avoid" filled (warn — improves prompt precision).
10. Extra context/props present (warn — optional but boosts quality).

`percentage = round(score/total*100)`; label thresholds reuse `Excellent ≥85 / Good ≥50 / Needs work` and ring colors green/amber/red as in the existing cards.

---

## Section 7 — Responsive behavior

Reuse the SEO/Legal CSS structure (`cpg-layout` grid): two columns ≥1024px (form left, sticky output right), single column below. The `QualityCard` joins the sticky output stack when the form is expanded (same trick as `formExpanded` in the SEO tool). Below 768px the right column stops being sticky and the mobile `StickyBar` appears with quality % + Copy. Inputs/textewareas full-width from 320px; chip selects wrap. No horizontal body scroll; the prompt preview is inside an `overflow: auto` monospace block.

---

## Section 8 — Edge cases

- **All fields empty** → `generatePrompt` returns a short placeholder ("Fill in the fields to generate your prompt.") and `hasContent` is false; OutputCard shows an empty state, copy disabled.
- **Only name filled** → sections with no data are omitted; no empty headings.
- **Very long textareas** → preview scrolls; char/word counter reflects size; no layout shift.
- **Special characters / backticks / angle brackets** in inputs → passed through literally (Markdown prose, not HTML injection since it's rendered as text in a `<pre>`), but the preview must render via `textContent`/React text nodes (never `dangerouslySetInnerHTML`).
- **Corrupt/oversized hash** → `decodeState` try/catch returns null → falls back to defaults (same as SEO).
- **Mode switch** → output recomputes; copied state resets.
- **Preset applied over existing input** → preset merges known keys; leaves name/notes the user already typed where sensible (document which keys each preset overwrites).
- **Duplicate/empty prop rows** → filtered out of output (only rows with a `name` render).
- **Reset** → clears fields to defaults and strips the hash.

---

## Section 9 — Manual testing checklist

Run against `npm run dev` (localhost:4321/component-prompt-generator):

- [ ] Page loads with hero, breadcrumbs, empty-state output, no console errors.
- [ ] Filling name/type/framework updates the prompt live; empty groups produce no empty headings.
- [ ] All four output modes produce distinct, sensible prompts.
- [ ] Quality ring + checklist update live; clicking a failing check expands its group and focuses the field.
- [ ] Chip multi-selects (states, a11y) toggle and reflect in output.
- [ ] Add/edit/remove a prop row; empty rows excluded from output.
- [ ] Copy prompt shows confirmation and clipboard contains current mode's text; `aria-live` announces.
- [ ] Download produces `component-prompt.md` with correct content.
- [ ] Reload preserves state via hash; Reset clears fields and URL hash.
- [ ] Presets fill fields correctly.
- [ ] Keyboard-only: tab through all controls, `CustomSelect` operable, visible focus rings.
- [ ] Responsive at 320 / 768 / 1024 / 1280px: columns collapse, mobile StickyBar appears, no horizontal scroll.
- [ ] `prefers-reduced-motion` respected (ring transition, etc.).
- [ ] `npm run check` clean; `npm run build` succeeds; Lighthouse spot-check 100s.

---

## Section 10 — Exact files created or modified

**Create:** the 8 files in `src/components/tools/component-prompt-generator/` + `src/styles/tools/component-prompt-generator.css` (listed in File Structure).
**Modify:** `src/pages/component-prompt-generator.astro` (replace placeholder), `src/styles/global.css` (+1 import), `src/data/tools.ts` (status/related/featured), `src/components/shell/Footer.astro` (+1 link).

---

# Tasks

### Task 1: Pure logic core — types, options, defaults, prompt generator

**Files:**
- Create: `src/components/tools/component-prompt-generator/logic.ts`

**Interfaces:**
- Produces: `PromptFields` (flat object), `PropRow = { name: string; type: string; description: string }`, `OutputMode = 'full' | 'short' | 'plan' | 'refactor'`, `DEFAULT_FIELDS: PromptFields`, `generatePrompt(fields: PromptFields, mode: OutputMode): string`, option arrays `COMPONENT_TYPES`, `FRAMEWORKS`, `STYLING_APPROACHES`, `VISUAL_STYLES`, `RESPONSIVE_MODES`, `STATE_OPTIONS`, `A11Y_OPTIONS`, `OUTPUT_MODES`, and `hasContent(fields): boolean`.

- [ ] **Step 1: Write `logic.ts` with types, option registries, defaults**

Define the field shape and all `{ value, label }[]` option arrays. Follow the SEO `logic.ts` header-comment convention.

```typescript
// logic.ts — pure, framework-free transforms for AI Component Prompt Generator
// Input: PromptFields + OutputMode. Output: a Markdown prompt string + quality state.

export type OutputMode = 'full' | 'short' | 'plan' | 'refactor';

export interface PropRow { name: string; type: string; description: string; }

export interface PromptFields {
  componentName: string;
  componentType: string;
  framework: string;
  styling: string;
  visualStyle: string;
  designSystemNotes: string;
  referenceNotes: string;
  layoutNotes: string;
  responsive: string;
  breakpointNotes: string;
  states: string[];
  interactions: string;
  props: PropRow[];
  a11y: string[];
  technical: string;
  filesToTouch: string;
  avoid: string;
  extraContext: string;
  outputMode: OutputMode;
}

export const DEFAULT_FIELDS: PromptFields = {
  componentName: '', componentType: '', framework: '', styling: '',
  visualStyle: '', designSystemNotes: '', referenceNotes: '',
  layoutNotes: '', responsive: '', breakpointNotes: '',
  states: [], interactions: '', props: [],
  a11y: [], technical: '', filesToTouch: '', avoid: '', extraContext: '',
  outputMode: 'full',
};

export const COMPONENT_TYPES = [
  { value: 'button', label: 'Button' }, { value: 'card', label: 'Card' },
  { value: 'navbar', label: 'Navbar' }, { value: 'modal', label: 'Modal / Dialog' },
  { value: 'form', label: 'Form' }, { value: 'dashboard-widget', label: 'Dashboard widget' },
  { value: 'pricing', label: 'Pricing section' }, { value: 'hero', label: 'Hero section' },
  { value: 'table', label: 'Table' }, { value: 'sidebar', label: 'Sidebar' },
  { value: 'dropdown', label: 'Dropdown / Menu' }, { value: 'tabs', label: 'Tabs' },
  { value: 'other', label: 'Other' },
] as const;

export const FRAMEWORKS = [
  { value: 'react', label: 'React' }, { value: 'nextjs', label: 'Next.js' },
  { value: 'astro', label: 'Astro' }, { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' }, { value: 'html-css', label: 'Plain HTML/CSS' },
] as const;

export const STYLING_APPROACHES = [
  { value: 'plain-css', label: 'Plain CSS' }, { value: 'css-modules', label: 'CSS Modules' },
  { value: 'tailwind', label: 'Tailwind' }, { value: 'styled-components', label: 'styled-components' },
  { value: 'design-system', label: 'Existing design system' },
] as const;

export const VISUAL_STYLES = [
  { value: 'minimal', label: 'Minimal' }, { value: 'saas', label: 'SaaS' },
  { value: 'glassmorphism', label: 'Glassmorphism' }, { value: 'brutalist', label: 'Brutalist' },
  { value: 'dashboard', label: 'Dashboard' }, { value: 'landing', label: 'Landing page' },
  { value: 'playful', label: 'Playful' }, { value: 'corporate', label: 'Corporate' },
] as const;

export const RESPONSIVE_MODES = [
  { value: 'mobile-first', label: 'Mobile-first' }, { value: 'desktop-first', label: 'Desktop-first' },
  { value: 'fluid', label: 'Fully fluid' }, { value: 'fixed', label: 'Fixed width' },
] as const;

export const STATE_OPTIONS = ['hover', 'active', 'focus', 'loading', 'disabled', 'error', 'empty', 'success'] as const;

export const A11Y_OPTIONS = [
  'Keyboard navigation', 'ARIA roles/attributes', 'Focus management',
  'Screen-reader labels', 'Reduced motion', 'WCAG AA contrast',
] as const;

export const OUTPUT_MODES: { value: OutputMode; label: string }[] = [
  { value: 'full', label: 'Full prompt' }, { value: 'short', label: 'Short' },
  { value: 'plan', label: 'Plan only' }, { value: 'refactor', label: 'Refactor' },
];

export function hasContent(f: PromptFields): boolean {
  return Boolean(f.componentName || f.componentType || f.framework || f.extraContext);
}

function labelFor(list: readonly { value: string; label: string }[], value: string): string {
  return list.find(o => o.value === value)?.label ?? value;
}
```

- [ ] **Step 2: Add the section builders and `generatePrompt`**

Each builder returns `string | null`; `generatePrompt` joins non-null sections with blank lines and switches framing per mode.

```typescript
function bullets(lines: (string | false | undefined)[]): string {
  return lines.filter(Boolean).map(l => `- ${l}`).join('\n');
}

function goalSection(f: PromptFields, mode: OutputMode): string {
  const name = f.componentName || 'a UI component';
  const type = f.componentType ? ` (${labelFor(COMPONENT_TYPES, f.componentType)})` : '';
  const fw = f.framework ? ` in ${labelFor(FRAMEWORKS, f.framework)}` : '';
  const verb = mode === 'refactor' ? 'Refactor' : mode === 'plan' ? 'Plan the implementation of' : 'Build';
  return `# Goal\n\n${verb} ${name}${type}${fw}.`;
}

function contextSection(f: PromptFields): string | null {
  const lines = [
    f.styling && `Styling approach: ${labelFor(STYLING_APPROACHES, f.styling)}.`,
    f.designSystemNotes && `Design system / tokens: ${f.designSystemNotes}.`,
    f.referenceNotes && `Reference: ${f.referenceNotes}.`,
    f.extraContext && f.extraContext,
  ];
  const body = bullets(lines);
  return body ? `## Context\n\n${body}` : null;
}

function requirementsSection(f: PromptFields): string | null {
  const propLines = f.props.filter(p => p.name.trim()).map(
    p => `\`${p.name}\`${p.type ? `: ${p.type}` : ''}${p.description ? ` — ${p.description}` : ''}`,
  );
  const lines = [
    f.componentType && `Component type: ${labelFor(COMPONENT_TYPES, f.componentType)}.`,
    f.framework && `Framework: ${labelFor(FRAMEWORKS, f.framework)}.`,
    ...propLines.map(p => `Prop ${p}`),
  ];
  const body = bullets(lines);
  return body ? `## Requirements\n\n${body}` : null;
}

function designSection(f: PromptFields): string | null {
  const lines = [
    f.visualStyle && `Visual style: ${labelFor(VISUAL_STYLES, f.visualStyle)}.`,
    f.layoutNotes && `Layout: ${f.layoutNotes}.`,
  ];
  const body = bullets(lines);
  return body ? `## Design direction\n\n${body}` : null;
}

function behaviorSection(f: PromptFields): string | null {
  return f.interactions ? `## Functional behavior\n\n${f.interactions}` : null;
}

function statesSection(f: PromptFields): string | null {
  return f.states.length ? `## States\n\n${bullets(f.states.map(s => `${s} state`))}` : null;
}

function responsiveSection(f: PromptFields): string | null {
  const lines = [
    f.responsive && `${labelFor(RESPONSIVE_MODES, f.responsive)} approach.`,
    f.breakpointNotes && `Breakpoints: ${f.breakpointNotes}.`,
  ];
  const body = bullets(lines);
  return body ? `## Responsive behavior\n\n${body}` : null;
}

function a11ySection(f: PromptFields): string | null {
  return f.a11y.length ? `## Accessibility\n\n${bullets(f.a11y.map(a => a))}` : null;
}

function technicalSection(f: PromptFields): string | null {
  return f.technical ? `## Technical constraints\n\n${f.technical}` : null;
}

function filesSection(f: PromptFields): string | null {
  if (!f.filesToTouch) return null;
  const heading = '## Files to create or modify';
  return `${heading}\n\n${f.filesToTouch}`;
}

function deliverablesSection(f: PromptFields, mode: OutputMode): string | null {
  if (mode === 'plan') return `## Deliverables\n\n${bullets([
    'A numbered, step-by-step implementation plan.',
    'Call out files, component boundaries, and edge cases.',
    'Do not write final code yet — plan first.',
  ])}`;
  return `## Deliverables\n\n${bullets([
    `The complete ${f.framework ? labelFor(FRAMEWORKS, f.framework) : 'component'} code.`,
    f.styling && `Styles using ${labelFor(STYLING_APPROACHES, f.styling)}.`,
    'Production-ready, accessible, responsive markup.',
  ])}`;
}

function avoidSection(f: PromptFields): string | null {
  return f.avoid ? `## Things to avoid\n\n${f.avoid}` : null;
}

export function generatePrompt(f: PromptFields, mode: OutputMode): string {
  if (!hasContent(f)) return 'Fill in the fields to generate your prompt.';

  if (mode === 'short') {
    return [
      goalSection(f, mode),
      requirementsSection(f),
      designSection(f),
      statesSection(f),
      avoidSection(f),
    ].filter(Boolean).join('\n\n');
  }

  const refactorLead = mode === 'refactor' && f.filesToTouch
    ? `Refactor the existing component in ${f.filesToTouch}. Preserve its public API unless stated otherwise.`
    : null;

  return [
    goalSection(f, mode),
    refactorLead && `## What to change\n\n${refactorLead}`,
    contextSection(f),
    requirementsSection(f),
    designSection(f),
    behaviorSection(f),
    statesSection(f),
    responsiveSection(f),
    a11ySection(f),
    technicalSection(f),
    mode !== 'refactor' ? filesSection(f) : null,
    deliverablesSection(f, mode),
    avoidSection(f),
  ].filter(Boolean).join('\n\n');
}
```

- [ ] **Step 3: Verify types compile**

Run: `npm run check`
Expected: no errors referencing `logic.ts`.

- [ ] **Step 4: Commit**

```bash
git add src/components/tools/component-prompt-generator/logic.ts
git commit -m "feat: add pure prompt-generation logic for component prompt tool"
```

---

### Task 2: Quality scoring in logic

**Files:**
- Modify: `src/components/tools/component-prompt-generator/logic.ts`

**Interfaces:**
- Consumes: `PromptFields` from Task 1.
- Produces: `QualityCheck = { id: string; label: string; hint: string; status: 'pass'|'warn'|'fail'; fieldId?: string; sectionNum?: number }`, `QualityScore = { score: number; total: number; percentage: number; checks: QualityCheck[] }`, `computeQuality(f: PromptFields): QualityScore`, `qualityLabel(pct: number): string`.

- [ ] **Step 1: Add quality types + `computeQuality` + `qualityLabel`**

`score` counts `pass`; `warn`/`fail` both count as not-passed for the percentage (matches SEO tool where only `pass` increments). `fieldId` matches the DOM id the InputForm will assign (Task 5); `sectionNum` matches the collapsible group number.

```typescript
export interface QualityCheck {
  id: string;
  label: string;
  hint: string;
  status: 'pass' | 'warn' | 'fail';
  fieldId?: string;
  sectionNum?: number;
}

export interface QualityScore {
  score: number;
  total: number;
  percentage: number;
  checks: QualityCheck[];
}

export function qualityLabel(pct: number): string {
  if (pct >= 85) return 'Excellent';
  if (pct >= 50) return 'Good';
  return 'Needs work';
}

export function computeQuality(f: PromptFields): QualityScore {
  const checks: QualityCheck[] = [
    { id: 'name', label: 'Component name', hint: 'Name the component you want built', status: f.componentName ? 'pass' : 'fail', fieldId: 'cpg-name', sectionNum: 1 },
    { id: 'type', label: 'Component type', hint: 'Pick a component type', status: f.componentType ? 'pass' : 'fail', fieldId: 'cpg-type', sectionNum: 1 },
    { id: 'framework', label: 'Framework', hint: 'Pick a target framework', status: f.framework ? 'pass' : 'fail', fieldId: 'cpg-framework', sectionNum: 1 },
    { id: 'styling', label: 'Styling approach', hint: 'Pick a styling approach', status: f.styling ? 'pass' : 'warn', fieldId: 'cpg-styling', sectionNum: 1 },
    { id: 'visual', label: 'Visual style', hint: 'Choose a visual direction', status: f.visualStyle ? 'pass' : 'warn', fieldId: 'cpg-visual', sectionNum: 2 },
    { id: 'states', label: 'Interactive states', hint: 'Select the states to handle', status: f.states.length ? 'pass' : 'warn', fieldId: 'cpg-states', sectionNum: 4 },
    { id: 'responsive', label: 'Responsive behavior', hint: 'Specify responsive behavior', status: f.responsive ? 'pass' : 'warn', fieldId: 'cpg-responsive', sectionNum: 3 },
    { id: 'a11y', label: 'Accessibility', hint: 'Add accessibility requirements', status: f.a11y.length ? 'pass' : 'warn', fieldId: 'cpg-a11y', sectionNum: 5 },
    { id: 'avoid', label: 'Things to avoid', hint: 'List pitfalls the AI should avoid', status: f.avoid ? 'pass' : 'warn', fieldId: 'cpg-avoid', sectionNum: 5 },
    { id: 'context', label: 'Extra context', hint: 'Add context or props for precision', status: (f.extraContext || f.props.some(p => p.name.trim())) ? 'pass' : 'warn', fieldId: 'cpg-context', sectionNum: 6 },
  ];
  const score = checks.filter(c => c.status === 'pass').length;
  const total = checks.length;
  return { score, total, percentage: Math.round((score / total) * 100), checks };
}
```

- [ ] **Step 2: Verify**

Run: `npm run check`
Expected: clean.

- [ ] **Step 3: Commit**

```bash
git add src/components/tools/component-prompt-generator/logic.ts
git commit -m "feat: add completeness scoring for component prompt tool"
```

---

### Task 3: State hook (`useComponentPrompt`)

**Files:**
- Create: `src/components/tools/component-prompt-generator/useComponentPrompt.ts`

**Interfaces:**
- Consumes: everything from Tasks 1–2.
- Produces: hook returning `{ fields, setField, resetFields, applyPreset, addProp, updateProp, removeProp, toggleState, toggleA11y, outputMode, setOutputMode, openSections, toggleSection, openSection, copiedSection, output, quality, hasContent: boolean, copy, download }`.

- [ ] **Step 1: Write the hook (hash state mirrors `useLegalPages`)**

```typescript
import { useState, useCallback, useMemo } from 'react';
import {
  DEFAULT_FIELDS, generatePrompt, computeQuality, hasContent as hasContentFn,
  type PromptFields, type PropRow, type OutputMode,
} from './logic';
import { PRESETS } from './presets';

function encodeState(fields: PromptFields): string {
  try { return btoa(encodeURIComponent(JSON.stringify(fields))); } catch { return ''; }
}
function decodeState(hash: string): PromptFields | null {
  try {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const parsed: unknown = JSON.parse(decodeURIComponent(atob(raw)));
    if (typeof parsed === 'object' && parsed !== null && 'componentName' in parsed) {
      return { ...DEFAULT_FIELDS, ...(parsed as Partial<PromptFields>) };
    }
    return null;
  } catch { return null; }
}
function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function useComponentPrompt() {
  const [fields, setFields] = useState<PromptFields>(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const decoded = decodeState(window.location.hash);
      if (decoded) return decoded;
    }
    return DEFAULT_FIELDS;
  });

  const [outputMode, setOutputMode] = useState<OutputMode>(fields.outputMode ?? 'full');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({
    1: true, 2: true, 3: false, 4: false, 5: false, 6: false,
  });

  const syncHash = (next: PromptFields) => {
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${encodeState(next)}`);
    }
  };

  const setField = useCallback(<K extends keyof PromptFields>(key: K, value: PromptFields[K]) => {
    setFields(prev => { const next = { ...prev, [key]: value }; syncHash(next); return next; });
  }, []);

  const toggleState = useCallback((state: string) => {
    setFields(prev => {
      const states = prev.states.includes(state)
        ? prev.states.filter(s => s !== state) : [...prev.states, state];
      const next = { ...prev, states }; syncHash(next); return next;
    });
  }, []);

  const toggleA11y = useCallback((item: string) => {
    setFields(prev => {
      const a11y = prev.a11y.includes(item)
        ? prev.a11y.filter(a => a !== item) : [...prev.a11y, item];
      const next = { ...prev, a11y }; syncHash(next); return next;
    });
  }, []);

  const addProp = useCallback(() => {
    setFields(prev => { const next = { ...prev, props: [...prev.props, { name: '', type: '', description: '' }] }; syncHash(next); return next; });
  }, []);
  const updateProp = useCallback((index: number, item: PropRow) => {
    setFields(prev => { const next = { ...prev, props: prev.props.map((p, i) => i === index ? item : p) }; syncHash(next); return next; });
  }, []);
  const removeProp = useCallback((index: number) => {
    setFields(prev => { const next = { ...prev, props: prev.props.filter((_, i) => i !== index) }; syncHash(next); return next; });
  }, []);

  const applyPreset = useCallback((preset: string) => {
    const patch = PRESETS[preset];
    if (!patch) return;
    setFields(prev => { const next = { ...prev, ...patch }; syncHash(next); return next; });
  }, []);

  const resetFields = useCallback(() => {
    setFields(DEFAULT_FIELDS);
    if (typeof window !== 'undefined') window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const toggleSection = useCallback((num: number) => {
    setOpenSections(prev => ({ ...prev, [num]: !prev[num] }));
  }, []);
  const openSection = useCallback((num: number) => {
    setOpenSections(prev => (prev[num] ? prev : { ...prev, [num]: true }));
  }, []);

  const output = useMemo(() => generatePrompt(fields, outputMode), [fields, outputMode]);
  const quality = useMemo(() => computeQuality(fields), [fields]);
  const hasContent = hasContentFn(fields);

  const copy = useCallback(async (section: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1800);
    } catch { /* clipboard denied — ignore */ }
  }, []);

  const download = useCallback(() => {
    triggerDownload(new Blob([output], { type: 'text/markdown' }), 'component-prompt.md');
  }, [output]);

  return {
    fields, setField, resetFields, applyPreset,
    addProp, updateProp, removeProp, toggleState, toggleA11y,
    outputMode, setOutputMode, openSections, toggleSection, openSection,
    copiedSection, output, quality, hasContent, copy, download,
  };
}
```

- [ ] **Step 2: Create the presets module referenced above**

Create `src/components/tools/component-prompt-generator/presets.ts`:

```typescript
import type { PromptFields } from './logic';

// Each preset patches a subset of fields; unspecified keys keep the user's current values.
export const PRESETS: Record<string, Partial<PromptFields>> = {
  'saas-widget': {
    componentType: 'dashboard-widget', framework: 'react', styling: 'plain-css',
    visualStyle: 'saas', responsive: 'mobile-first',
    states: ['hover', 'loading', 'empty', 'error'],
    a11y: ['Keyboard navigation', 'ARIA roles/attributes', 'WCAG AA contrast'],
  },
  'marketing-hero': {
    componentType: 'hero', framework: 'astro', styling: 'plain-css',
    visualStyle: 'landing', responsive: 'mobile-first',
    states: ['hover', 'focus'],
    a11y: ['Screen-reader labels', 'WCAG AA contrast', 'Reduced motion'],
  },
  'pricing-table': {
    componentType: 'pricing', framework: 'react', styling: 'tailwind',
    visualStyle: 'saas', responsive: 'mobile-first',
    states: ['hover', 'active'],
    a11y: ['Keyboard navigation', 'WCAG AA contrast'],
  },
  'data-table': {
    componentType: 'table', framework: 'react', styling: 'css-modules',
    visualStyle: 'dashboard', responsive: 'fluid',
    states: ['hover', 'loading', 'empty', 'error'],
    a11y: ['Keyboard navigation', 'ARIA roles/attributes', 'Screen-reader labels'],
  },
  'auth-form': {
    componentType: 'form', framework: 'react', styling: 'plain-css',
    visualStyle: 'minimal', responsive: 'mobile-first',
    states: ['focus', 'disabled', 'loading', 'error', 'success'],
    a11y: ['Keyboard navigation', 'Screen-reader labels', 'Focus management'],
  },
};

export const PRESET_OPTIONS: { value: string; label: string }[] = [
  { value: 'saas-widget', label: 'SaaS dashboard widget' },
  { value: 'marketing-hero', label: 'Marketing hero section' },
  { value: 'pricing-table', label: 'Pricing table' },
  { value: 'data-table', label: 'Data table' },
  { value: 'auth-form', label: 'Auth form' },
];
```

- [ ] **Step 3: Verify**

Run: `npm run check`
Expected: clean (hook + presets typecheck).

- [ ] **Step 4: Commit**

```bash
git add src/components/tools/component-prompt-generator/useComponentPrompt.ts src/components/tools/component-prompt-generator/presets.ts
git commit -m "feat: add state hook and presets for component prompt tool"
```

---

### Task 4: Quality card component

**Files:**
- Create: `src/components/tools/component-prompt-generator/QualityCard.tsx`

**Interfaces:**
- Consumes: `QualityScore`, `qualityLabel` from `logic.ts`.
- Produces: `QualityCard` with props `{ score: QualityScore; onCheckClick: (fieldId: string, sectionNum?: number) => void }`.

- [ ] **Step 1: Copy the Legal `CompletenessCard` structure, re-prefixed `cpg-`**

Adapt `CompletenessCard.tsx` (ring + clickable checklist). Replace `lp-` classes with `cpg-`, import `qualityLabel` and `CompletenessScore`→`QualityScore`. Keep the SVG ring math (radius 53) and the actionable-`<button>` pattern, calling `onCheckClick(check.fieldId, check.sectionNum)`.

```tsx
import { qualityLabel, type QualityScore } from './logic';

interface Props {
  score: QualityScore;
  onCheckClick: (fieldId: string, sectionNum?: number) => void;
}

function CheckIcon() {
  return (
    <svg width="8" height="8" viewBox="0 0 15 15" fill="none">
      <path d="M2.5 7.5l3.5 3.5 6.5-6.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function QualityCard({ score, onCheckClick }: Props) {
  const { percentage } = score;
  const scoreClass = percentage === 100 ? 'good' : percentage >= 50 ? 'warn' : 'low';
  const hasIssues = score.checks.some(c => c.status !== 'pass');
  const radius = 53;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percentage / 100);
  const fillColor = scoreClass === 'good' ? '#10B981' : scoreClass === 'warn' ? '#F59E0B' : '#EF4444';

  return (
    <div className="cpg-card cpg-health">
      <div className="cpg-card__head">
        <div className="cpg-health__title"><span>Prompt quality</span></div>
      </div>
      <div className="cpg-health__body">
        <div className="cpg-health__ring" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label={`${percentage}% — ${qualityLabel(percentage)}`}>
          <svg viewBox="0 0 132 132" fill="none">
            <circle cx="66" cy="66" r={radius} stroke="#E5E7EB" strokeWidth="10" />
            <circle cx="66" cy="66" r={radius} stroke={fillColor} strokeWidth="10" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 66 66)" style={{ transition: 'stroke-dashoffset 0.4s ease' }} />
          </svg>
          <div className="cpg-health__ring-label" aria-hidden="true">
            <span className="cpg-health__pct">{percentage}%</span>
            <span className={`cpg-health__status cpg-health__status--${scoreClass}`}>{qualityLabel(percentage)}</span>
          </div>
        </div>
        <ul className="cpg-checklist" aria-label="Prompt quality checks">
          {score.checks.map(check => {
            const actionable = check.status !== 'pass' ? check.fieldId : undefined;
            return (
              <li key={check.id} className={`cpg-checklist__item cpg-checklist__item--${check.status}`}>
                {actionable ? (
                  <button type="button" className="cpg-checklist__btn" onClick={() => onCheckClick(actionable, check.sectionNum)} title={check.hint || `Fix: ${check.label}`}>
                    <span className="cpg-checklist__icon" aria-hidden="true"><CheckIcon /></span>
                    <span className="cpg-checklist__label">{check.label}</span>
                  </button>
                ) : (
                  <>
                    <span className="cpg-checklist__icon" aria-hidden="true"><CheckIcon /></span>
                    <span className="cpg-checklist__label">{check.label}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {hasIssues && <p className="cpg-health__footer">Fill the missing items to sharpen your prompt.</p>}
    </div>
  );
}
```

- [ ] **Step 2: Verify** — `npm run check` clean.
- [ ] **Step 3: Commit**

```bash
git add src/components/tools/component-prompt-generator/QualityCard.tsx
git commit -m "feat: add prompt quality card for component prompt tool"
```

---

### Task 5: Input form

**Files:**
- Create: `src/components/tools/component-prompt-generator/InputForm.tsx`

**Interfaces:**
- Consumes: `PromptFields`, `PropRow`, all option arrays from `logic.ts`; `PRESET_OPTIONS` from `presets.ts`; `CustomSelect` from `@/components/ui/react/CustomSelect`.
- Produces: `InputForm` with props `{ fields, openSections, onField, onToggleSection, onToggleState, onToggleA11y, onAddProp, onUpdateProp, onRemoveProp, onApplyPreset, onReset }` (types match the hook's exports).

- [ ] **Step 1: Build a local `CollapsibleSection` and the field controls**

Follow the Legal/SEO InputForm conventions: a `CollapsibleSection` wrapper keyed by number, `FieldLabel`, text inputs/textareas with `id` matching the `fieldId`s from `computeQuality` (`cpg-name`, `cpg-type`, `cpg-framework`, `cpg-styling`, `cpg-visual`, `cpg-states`, `cpg-responsive`, `cpg-a11y`, `cpg-avoid`, `cpg-context`), `CustomSelect` for every select, chip toggles for `states`/`a11y`, and dynamic prop rows. Include the preset row and a Reset button. (Full JSX is mechanical — mirror `seo-package-generator/InputForm.tsx`; each control calls `onField(key, value)`.) Key control snippets:

```tsx
// Chip multi-select for states
<div className="cpg-chips" id="cpg-states" role="group" aria-label="Interactive states">
  {STATE_OPTIONS.map(s => (
    <button key={s} type="button"
      className={`cpg-chip${fields.states.includes(s) ? ' cpg-chip--on' : ''}`}
      aria-pressed={fields.states.includes(s)}
      onClick={() => onToggleState(s)}>{s}</button>
  ))}
</div>

// Dynamic prop rows
{fields.props.map((p, i) => (
  <div className="cpg-prop-row" key={i}>
    <input className="cpg-input" placeholder="name" value={p.name}
      onChange={e => onUpdateProp(i, { ...p, name: e.target.value })} aria-label={`Prop ${i + 1} name`} />
    <input className="cpg-input" placeholder="type" value={p.type}
      onChange={e => onUpdateProp(i, { ...p, type: e.target.value })} aria-label={`Prop ${i + 1} type`} />
    <input className="cpg-input" placeholder="description" value={p.description}
      onChange={e => onUpdateProp(i, { ...p, description: e.target.value })} aria-label={`Prop ${i + 1} description`} />
    <button type="button" className="cpg-icon-btn" onClick={() => onRemoveProp(i)} aria-label={`Remove prop ${i + 1}`}>×</button>
  </div>
))}
<button type="button" className="cpg-add-btn" onClick={onAddProp}>+ Add prop</button>
```

- [ ] **Step 2: Verify** — `npm run check` clean; every quality `fieldId` exists as an `id` on a focusable element.
- [ ] **Step 3: Commit**

```bash
git add src/components/tools/component-prompt-generator/InputForm.tsx
git commit -m "feat: add input form for component prompt tool"
```

---

### Task 6: Output card + mobile sticky bar

**Files:**
- Create: `src/components/tools/component-prompt-generator/OutputCard.tsx`
- Create: `src/components/tools/component-prompt-generator/StickyBar.tsx`

**Interfaces:**
- Consumes: `OutputMode`, `OUTPUT_MODES` from `logic.ts`; `QualityScore` from `logic.ts`.
- Produces: `OutputCard` props `{ output: string; outputMode: OutputMode; onMode: (m: OutputMode) => void; copiedSection: string | null; hasContent: boolean; onCopy: (section: string, text: string) => void; onDownload: () => void }`; `StickyBar` props `{ percentage: number; copiedSection: string | null; output: string; hasContent: boolean; onCopy: (section: string, text: string) => void }`.

- [ ] **Step 1: OutputCard — mode tabs, monospace preview, counts, actions**

Preview must render `output` as a text node (never `dangerouslySetInnerHTML`). Word/char counts computed inline. Copy button uses `copiedSection === 'prompt'` for the check-mark swap; add `aria-live="polite"` region for "Copied".

```tsx
import { OUTPUT_MODES, type OutputMode } from './logic';

interface Props {
  output: string; outputMode: OutputMode; onMode: (m: OutputMode) => void;
  copiedSection: string | null; hasContent: boolean;
  onCopy: (section: string, text: string) => void; onDownload: () => void;
}

export function OutputCard({ output, outputMode, onMode, copiedSection, hasContent, onCopy, onDownload }: Props) {
  const copied = copiedSection === 'prompt';
  const words = hasContent ? output.trim().split(/\s+/).length : 0;
  return (
    <div className="cpg-card cpg-output">
      <div className="cpg-card__head">
        <div className="cpg-tabs" role="tablist" aria-label="Prompt style">
          {OUTPUT_MODES.map(m => (
            <button key={m.value} type="button" role="tab" aria-selected={outputMode === m.value}
              className={`cpg-tab${outputMode === m.value ? ' cpg-tab--active' : ''}`}
              onClick={() => onMode(m.value)}>{m.label}</button>
          ))}
        </div>
      </div>
      {hasContent ? (
        <>
          <pre className="cpg-output__pre" tabIndex={0}>{output}</pre>
          <div className="cpg-output__foot">
            <span className="cpg-output__count">{output.length} chars · {words} words</span>
            <div className="cpg-output__actions">
              <button type="button" className="btn btn--ghost" onClick={onDownload}>Download .md</button>
              <button type="button" className="btn btn--primary" onClick={() => onCopy('prompt', output)}>
                {copied ? 'Copied!' : 'Copy prompt'}
              </button>
            </div>
          </div>
          <span className="visually-hidden" aria-live="polite">{copied ? 'Prompt copied to clipboard' : ''}</span>
        </>
      ) : (
        <div className="cpg-output__empty">
          <p>Fill in the form to generate your AI prompt. It updates live as you type.</p>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: StickyBar — mobile-only quality % + Copy**

Mirror `seo-package-generator/StickyBar.tsx`. Hidden ≥768px via CSS.

```tsx
interface Props {
  percentage: number; copiedSection: string | null;
  output: string; hasContent: boolean;
  onCopy: (section: string, text: string) => void;
}
export function StickyBar({ percentage, copiedSection, output, hasContent, onCopy }: Props) {
  const copied = copiedSection === 'prompt';
  return (
    <div className="cpg-sticky-bar" role="region" aria-label="Prompt actions">
      <span className="cpg-sticky-bar__score">{percentage}% ready</span>
      <button type="button" className="btn btn--primary" disabled={!hasContent} onClick={() => onCopy('prompt', output)}>
        {copied ? 'Copied!' : 'Copy prompt'}
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Verify** — `npm run check` clean.
- [ ] **Step 4: Commit**

```bash
git add src/components/tools/component-prompt-generator/OutputCard.tsx src/components/tools/component-prompt-generator/StickyBar.tsx
git commit -m "feat: add output card and sticky bar for component prompt tool"
```

---

### Task 7: Island composition (`ComponentPromptGenerator`)

**Files:**
- Create: `src/components/tools/component-prompt-generator/ComponentPromptGenerator.tsx`

**Interfaces:**
- Consumes: `useComponentPrompt` and all four presentational components; `tools` from `@/data/tools` for related links.
- Produces: `ComponentPromptGenerator` (no props) — exported named, imported by the page.

- [ ] **Step 1: Compose hero + two-column workspace + features + about/related**

Mirror `SeoPackageGenerator.tsx` structure with `cpg-` classes: hero (indigo accent icon, "AI" category chip, privacy line), `cpg-layout` with left `InputForm` and right sticky stack (`QualityCard` + `OutputCard`), the `formExpanded` trick for where the QualityCard sits, `StickyBar`, feature cards ("100% private", "Live preview", "4 prompt styles", "Shareable link"), about + related (`seo-package-generator`, `legal-pages-generator`). Wire `onCheckClick` to `openSection` + `requestAnimationFrame` focus:

```tsx
const focusField = (fieldId: string, sectionNum?: number) => {
  if (sectionNum) openSection(sectionNum);
  requestAnimationFrame(() => {
    const el = document.getElementById(fieldId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    (el as HTMLElement | null)?.focus({ preventScroll: true });
  });
};
```

- [ ] **Step 2: Verify** — `npm run check` clean.
- [ ] **Step 3: Commit**

```bash
git add src/components/tools/component-prompt-generator/ComponentPromptGenerator.tsx
git commit -m "feat: assemble component prompt generator island"
```

---

### Task 8: Styles

**Files:**
- Create: `src/styles/tools/component-prompt-generator.css`
- Modify: `src/styles/global.css`

**Interfaces:** none (CSS only).

- [ ] **Step 1: Write `cpg-` styles by adapting the SEO/Legal tool CSS**

Read `src/styles/tools/seo-package-generator.css` for the hero / `sp-layout` / sticky-stack / health-card / checklist / feature / about-related / sticky-bar / responsive rules and port them under `cpg-` names. Use tokens and `--tool-color*` accent vars only. Add the new pieces: `.cpg-chips`/`.cpg-chip`(+`--on`), `.cpg-prop-row` grid, `.cpg-tabs`/`.cpg-tab`, `.cpg-output__pre` (monospace, `overflow: auto`, `white-space: pre-wrap`, `min-height` to avoid CLS), `.cpg-output__empty`, `.cpg-output__foot`. Sticky bar hidden ≥768px; two columns ≥1024px collapsing below.

- [ ] **Step 2: Register the stylesheet**

In `src/styles/global.css`, after the legal-pages import line:

```css
@import "./tools/component-prompt-generator.css" layer(components);
```

- [ ] **Step 3: Verify** — `npm run check` clean (CSS import resolves at build; confirm in Task 9 build).
- [ ] **Step 4: Commit**

```bash
git add src/styles/tools/component-prompt-generator.css src/styles/global.css
git commit -m "feat: add styles for component prompt tool"
```

---

### Task 9: Wire the page, registry, footer + full verification

**Files:**
- Modify: `src/pages/component-prompt-generator.astro`
- Modify: `src/data/tools.ts`
- Modify: `src/components/shell/Footer.astro`

**Interfaces:**
- Consumes: `ComponentPromptGenerator` island; `getTool("component-prompt-generator")`.

- [ ] **Step 1: Replace the page placeholder with the island**

```astro
---
import ToolLayout from "@/layouts/ToolLayout.astro";
import { getTool } from "@/data/tools";
import { ComponentPromptGenerator as ComponentPromptGeneratorIsland } from "@/components/tools/component-prompt-generator/ComponentPromptGenerator";

const tool = getTool("component-prompt-generator");
---

<ToolLayout tool={tool} hideHeader={true}>
  <ComponentPromptGeneratorIsland client:load />
</ToolLayout>
```

- [ ] **Step 2: Flip the registry entry to live**

In `src/data/tools.ts`, the `component-prompt-generator` object: set `status: "live"`, `related: ["seo-package-generator", "legal-pages-generator"]`, and (optional) `featured: true`.

- [ ] **Step 3: Add the footer link**

In `src/components/shell/Footer.astro`, add `{ href: "/component-prompt-generator", label: "AI Prompt Generator" }` to the tools list array (match existing entries' shape).

- [ ] **Step 4: Typecheck + build**

Run: `npm run check`
Expected: clean.
Run: `npm run build`
Expected: build succeeds, `component-prompt-generator` page emitted.

- [ ] **Step 5: Manual test pass**

Run `npm run dev` and complete the Section 9 manual testing checklist above. Fix any issues found (re-run `npm run check`/`build`).

- [ ] **Step 6: Commit**

```bash
git add src/pages/component-prompt-generator.astro src/data/tools.ts src/components/shell/Footer.astro
git commit -m "feat: launch AI component prompt generator tool"
```

---

## Self-Review

**Spec coverage:** All 10 requested planning areas are addressed (Sections 1–10) and every field the brief lists maps to a `PromptFields` key and an output section. Four output modes implemented in `generatePrompt`. No-AI/no-network/no-deps constraints are in Global Constraints and enforced by using only Clipboard/Blob.

**Placeholder scan:** InputForm JSX (Task 5) is described as "mirror the SEO InputForm" with the non-obvious control snippets (chips, prop rows, fieldId ids) given explicitly, since those are the parts that carry real decisions; the remaining label/input markup is mechanical repetition of an existing file. Styles (Task 8) reference the concrete source file to port and enumerate the genuinely new classes. These are deliberate "follow existing pattern" instructions, not vague TODOs.

**Type consistency:** `fieldId` strings in `computeQuality` (`cpg-name`, `cpg-type`, `cpg-framework`, `cpg-styling`, `cpg-visual`, `cpg-states`, `cpg-responsive`, `cpg-a11y`, `cpg-avoid`, `cpg-context`) match the ids Task 5 assigns. Hook return shape matches props consumed by QualityCard/OutputCard/StickyBar/InputForm. `copy(section, text)` uses `'prompt'` as the section key consistently across OutputCard and StickyBar. `OutputMode` union is identical everywhere.

**Note on TDD:** This repo has no test runner and the dependency policy forbids adding one, so tasks verify via `npm run check` + `npm run build` + the manual checklist rather than unit tests. The pure `logic.ts` is written first (Tasks 1–2) so it can be reasoned about and, if desired later, unit-tested without React.
