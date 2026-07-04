# Color Contrast Checker Implementation Plan (v1, simplified)

> **For agentic workers:** Execute task-by-task inline in the current session with checkpoints. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-only WCAG color contrast checker: foreground/background color input (hex + picker), live contrast ratio, AA/AAA pass/fail for normal text, large text, and UI components, a simple preview, and copy-to-clipboard.

**Architecture:** A single React island (`ColorContrastChecker`) rendered by a thin `.astro` page via `ToolLayout hideHeader`. State lives in one `use…` hook: a flat `ContrastFields = { foreground, background }` persisted to the URL hash (base64 JSON), matching every other tool in this repo. A pure `evaluate(fields)` in `logic.ts` returns the ratio + 5 checks. Layout is the established left-form / right-output workspace. **No AI, no backend, no network, no new dependencies, no suggestion algorithm, no sticky bar.**

**Tech Stack:** Astro 5 (static), React 19 island (`client:load`), TypeScript strict, plain CSS with `@layer`/tokens, native `<input type="color">` + hex text input, Clipboard API.

## Global Constraints

- **No new dependencies.** Native browser APIs only (Clipboard, `<input type="color">`).
- **No AI / no network / no backend.** All computation is local, synchronous math.
- **TypeScript strict.** No `any`. Path alias `@/` → `src/`.
- **Tokens only** in CSS (except the user-chosen contrast colors themselves, which are inline-styled data, not design tokens).
- **CSS layering.** All tool CSS in `src/styles/tools/color-contrast-checker.css`, imported under `layer(components)`. Prefix every class `ccc-`.
- **`<head>` only via `SEO.astro`.** Registry entry already exists (`id: "color-contrast-checker"`, accent `fuchsia`, icon `contrast`, currently `status: "coming-soon"`).
- **Isolation.** All bespoke code under `src/components/tools/color-contrast-checker/`.
- **Zero-JS shell; island only on this page.**
- **Accessibility.** One `<h1>`. Labels for every input; `:focus-visible` rings; pass/fail conveyed with text, never color alone; `aria-live` on copy confirmation.
- **Verification.** No test runner in this repo — verify with `npm run check` + `npm run build`, plus a throwaway `node` snippet for the math (deleted after) and a manual test pass.
- **Scope cuts from the original plan (explicitly approved):** no suggestion/HSL-scanning algorithm, no mobile sticky bar, no editable preview text field (fixed sample text is enough for v1), minimal edge-case handling (valid vs. invalid hex only).
- **Commit cadence.** One commit per task on `master` (this repo's existing workflow — no worktree/branch), present-tense messages, Co-Authored-By trailer.

---

## File structure

| File | Responsibility |
|---|---|
| `src/pages/color-contrast-checker.astro` | Replace coming-soon placeholder with the island. |
| `src/components/tools/color-contrast-checker/logic.ts` | Pure: hex parsing, luminance, contrast ratio, `evaluate()`, `buildSummary()`. |
| `src/components/tools/color-contrast-checker/useColorContrast.ts` | Hash-state hook: `fields`, `setField`, `swap`, `resetFields`, `copy`. |
| `src/components/tools/color-contrast-checker/ColorContrastChecker.tsx` | Island entry: hero, two-column layout, features, about+related. |
| `src/components/tools/color-contrast-checker/InputForm.tsx` | Two color fields (hex + swatch) + swap + reset. |
| `src/components/tools/color-contrast-checker/ResultCard.tsx` | Ratio + 5-row checklist + copy button. |
| `src/components/tools/color-contrast-checker/PreviewCard.tsx` | Fixed sample text/heading/button rendered in the chosen colors. |
| `src/styles/tools/color-contrast-checker.css` | All `ccc-` styles. |

Modified: `src/styles/global.css` (+1 import), `src/styles/components.css` (+fuchsia chrome block), `src/data/tools.ts` (status → live).

---

# Tasks

### Task 1: Pure logic — hex parsing, contrast ratio, evaluate

**Files:**
- Create: `src/components/tools/color-contrast-checker/logic.ts`

- [ ] Write `logic.ts`:

```typescript
// logic.ts — pure WCAG contrast math for Color Contrast Checker
// Input: hex color strings. Output: parsed RGB, ratio, pass/fail checks.

export interface Rgb { r: number; g: number; b: number; }

export function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    const [r, g, b] = raw.split('');
    return `#${(r + r + g + g + b + b).toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    return `#${raw.toUpperCase()}`;
  }
  return null;
}

export function parseHex(input: string): Rgb | null {
  const hex = normalizeHex(input);
  if (!hex) return null;
  const int = parseInt(hex.slice(1), 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  const chan = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

export function formatRatio(ratio: number): string {
  return (Math.floor(ratio * 100) / 100).toFixed(2);
}

export interface ContrastFields {
  foreground: string;
  background: string;
}

export const DEFAULT_FIELDS: ContrastFields = {
  foreground: '#1A1A1A',
  background: '#FFFFFF',
};

export type CheckStatus = 'pass' | 'fail';

export interface ContrastCheck {
  id: string;
  label: string;
  threshold: number;
  status: CheckStatus;
}

export interface ContrastResult {
  ratio: number | null;
  checks: ContrastCheck[];
  summary: 'pass' | 'warn' | 'fail' | 'none';
}

const CHECK_DEFS: { id: string; label: string; threshold: number }[] = [
  { id: 'aa-normal',  label: 'Normal text — AA',  threshold: 4.5 },
  { id: 'aaa-normal', label: 'Normal text — AAA', threshold: 7   },
  { id: 'aa-large',   label: 'Large text — AA',   threshold: 3   },
  { id: 'aaa-large',  label: 'Large text — AAA',  threshold: 4.5 },
  { id: 'aa-ui',      label: 'UI components — AA', threshold: 3   },
];

export function evaluate(fields: ContrastFields): ContrastResult {
  const fg = parseHex(fields.foreground);
  const bg = parseHex(fields.background);
  if (!fg || !bg) {
    return { ratio: null, checks: [], summary: 'none' };
  }
  const ratio = contrastRatio(fg, bg);
  const checks: ContrastCheck[] = CHECK_DEFS.map(def => ({
    ...def,
    status: ratio >= def.threshold ? 'pass' : 'fail',
  }));
  const summary: ContrastResult['summary'] =
    ratio >= 4.5 ? 'pass' : ratio >= 3 ? 'warn' : 'fail';
  return { ratio, checks, summary };
}

export function buildSummary(fields: ContrastFields, result: ContrastResult): string {
  if (result.ratio === null) return '';
  const lines = [
    `Foreground: ${normalizeHex(fields.foreground)}`,
    `Background: ${normalizeHex(fields.background)}`,
    `Contrast ratio: ${formatRatio(result.ratio)} : 1`,
    '',
    ...result.checks.map(c => `${c.label}: ${c.status === 'pass' ? 'Pass' : 'Fail'}`),
  ];
  return lines.join('\n');
}
```

- [ ] Verify the math with a throwaway `node` snippet, then delete it:

```javascript
// scratch-contrast.mjs — paste normalizeHex, parseHex, relativeLuminance, contrastRatio from above
const approx = (a, b) => Math.abs(a - b) < 0.01;
console.assert(normalizeHex('#abc') === '#AABBCC', 'expand 3-digit');
console.assert(normalizeHex('aabbcc') === '#AABBCC', 'no-hash 6-digit');
console.assert(normalizeHex('xyz') === null, 'reject bad');
console.assert(approx(contrastRatio(parseHex('#000'), parseHex('#FFF')), 21), 'black/white = 21');
console.assert(approx(contrastRatio(parseHex('#FFF'), parseHex('#FFF')), 1), 'same = 1');
console.assert(approx(contrastRatio(parseHex('#777'), parseHex('#FFF')), 4.48), '#777/#FFF ≈ 4.48');
console.log('all contrast assertions passed');
```

Run: `node scratch-contrast.mjs` → expect `all contrast assertions passed`. Then `rm scratch-contrast.mjs`.

- [ ] `npm run check` clean. Commit: `feat: add WCAG contrast math and evaluation`

---

### Task 2: State hook

**Files:**
- Create: `src/components/tools/color-contrast-checker/useColorContrast.ts`

- [ ] Write the hook (hash state mirrors every other tool's `use…` hook):

```typescript
import { useState, useCallback, useMemo } from 'react';
import { DEFAULT_FIELDS, evaluate, buildSummary, type ContrastFields } from './logic';

function encodeState(fields: ContrastFields): string {
  try { return btoa(encodeURIComponent(JSON.stringify(fields))); } catch { return ''; }
}

function decodeState(hash: string): ContrastFields | null {
  try {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const parsed: unknown = JSON.parse(decodeURIComponent(atob(raw)));
    if (typeof parsed === 'object' && parsed !== null && 'foreground' in parsed) {
      return { ...DEFAULT_FIELDS, ...(parsed as Partial<ContrastFields>) };
    }
    return null;
  } catch { return null; }
}

export function useColorContrast() {
  const [fields, setFields] = useState<ContrastFields>(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const decoded = decodeState(window.location.hash);
      if (decoded) return decoded;
    }
    return DEFAULT_FIELDS;
  });

  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const syncHash = (next: ContrastFields) => {
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${encodeState(next)}`);
    }
  };

  const setField = useCallback(<K extends keyof ContrastFields>(key: K, value: ContrastFields[K]) => {
    setFields(prev => { const next = { ...prev, [key]: value }; syncHash(next); return next; });
  }, []);

  const swap = useCallback(() => {
    setFields(prev => {
      const next = { foreground: prev.background, background: prev.foreground };
      syncHash(next);
      return next;
    });
  }, []);

  const resetFields = useCallback(() => {
    setFields(DEFAULT_FIELDS);
    if (typeof window !== 'undefined') window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const result = useMemo(() => evaluate(fields), [fields]);

  const copy = useCallback(async (section: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 1800);
    } catch { /* clipboard denied — ignore */ }
  }, []);

  const copyResult = useCallback(() => {
    copy('result', buildSummary(fields, result));
  }, [copy, fields, result]);

  return { fields, setField, swap, resetFields, copiedSection, result, copyResult };
}
```

- [ ] `npm run check` clean. Commit: `feat: add state hook for color contrast checker`

---

### Task 3: Input form

**Files:**
- Create: `src/components/tools/color-contrast-checker/InputForm.tsx`

- [ ] Write the form — two `ColorField`s (hex text + native swatch) + swap + reset:

```tsx
import { normalizeHex, type ContrastFields } from './logic';

interface Props {
  fields: ContrastFields;
  onField: <K extends keyof ContrastFields>(key: K, value: ContrastFields[K]) => void;
  onSwap: () => void;
  onReset: () => void;
}

function ColorField({
  id, label, value, onChange,
}: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const normalized = normalizeHex(value);
  const invalid = value.trim() !== '' && normalized === null;
  return (
    <div className="ccc-field">
      <label className="ccc-label" htmlFor={id}>{label}</label>
      <div className="ccc-color-row">
        <input
          type="color"
          className="ccc-swatch"
          aria-label={`${label} color picker`}
          value={normalized ?? '#000000'}
          onChange={e => onChange(e.target.value.toUpperCase())}
        />
        <input
          id={id}
          type="text"
          className={`ccc-input${invalid ? ' ccc-input--invalid' : ''}`}
          placeholder="#000000"
          spellCheck={false}
          value={value}
          onChange={e => onChange(e.target.value)}
          aria-invalid={invalid}
        />
      </div>
      {invalid && <p className="ccc-hint ccc-hint--warn">Enter a 3- or 6-digit hex color.</p>}
    </div>
  );
}

export function InputForm({ fields, onField, onSwap, onReset }: Props) {
  return (
    <div className="ccc-card ccc-form">
      <div className="ccc-form__body">
        <ColorField id="ccc-fg" label="Foreground (text)" value={fields.foreground} onChange={v => onField('foreground', v)} />

        <div className="ccc-swap-row">
          <button type="button" className="ccc-swap-btn" onClick={onSwap}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 4v13M7 4 4 7M7 4l3 3M17 20V7M17 20l3-3M17 20l-3-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Swap colors
          </button>
        </div>

        <ColorField id="ccc-bg" label="Background" value={fields.background} onChange={v => onField('background', v)} />
      </div>

      <div className="ccc-form-footer">
        <button type="button" className="ccc-reset-btn" onClick={onReset}>Clear all fields</button>
      </div>
    </div>
  );
}
```

- [ ] `npm run check` clean. Commit: `feat: add input form for color contrast checker`

---

### Task 4: Result card

**Files:**
- Create: `src/components/tools/color-contrast-checker/ResultCard.tsx`

- [ ] Write the result card — ratio + checklist + copy (no suggestions):

```tsx
import { formatRatio, type ContrastResult } from './logic';

interface Props {
  result: ContrastResult;
  copiedSection: string | null;
  onCopy: () => void;
}

const SUMMARY_LABEL: Record<'pass' | 'warn' | 'fail', string> = {
  pass: 'Good contrast',
  warn: 'Large text only',
  fail: 'Fails contrast',
};

export function ResultCard({ result, copiedSection, onCopy }: Props) {
  const copied = copiedSection === 'result';

  if (result.ratio === null) {
    return (
      <div className="ccc-card ccc-result">
        <div className="ccc-result__empty">
          <p>Enter a valid foreground and background color to see the contrast ratio.</p>
        </div>
      </div>
    );
  }

  const summary = result.summary === 'none' ? 'fail' : result.summary;

  return (
    <div className="ccc-card ccc-result">
      <div className="ccc-result__head">
        <div className={`ccc-result__ratio ccc-result__ratio--${summary}`}>
          <span className="ccc-result__ratio-num">{formatRatio(result.ratio)}</span>
          <span className="ccc-result__ratio-unit">: 1</span>
        </div>
        <span className={`ccc-result__badge ccc-result__badge--${summary}`}>{SUMMARY_LABEL[summary]}</span>
      </div>

      <ul className="ccc-checklist" aria-label="WCAG contrast checks">
        {result.checks.map(check => (
          <li key={check.id} className={`ccc-checklist__item ccc-checklist__item--${check.status}`}>
            <span className="ccc-checklist__label">{check.label}</span>
            <span className={`ccc-pill ccc-pill--${check.status}`}>
              {check.status === 'pass' ? 'Pass' : 'Fail'}
            </span>
          </li>
        ))}
      </ul>

      <div className="ccc-result__foot">
        <button
          type="button"
          className={`ccc-copy-btn${copied ? ' ccc-copy-btn--copied' : ''}`}
          onClick={onCopy}
        >
          {copied ? 'Copied!' : 'Copy result'}
        </button>
      </div>
      <span className="visually-hidden" aria-live="polite">
        {copied ? 'Result copied to clipboard' : `Contrast ratio ${formatRatio(result.ratio)} to 1`}
      </span>
    </div>
  );
}
```

- [ ] `npm run check` clean. Commit: `feat: add result card for color contrast checker`

---

### Task 5: Preview card

**Files:**
- Create: `src/components/tools/color-contrast-checker/PreviewCard.tsx`

- [ ] Write the preview card — fixed sample text, no editable field:

```tsx
import { normalizeHex, type ContrastFields } from './logic';

interface Props {
  fields: ContrastFields;
}

const SAMPLE_TEXT = 'The quick brown fox jumps over the lazy dog';

export function PreviewCard({ fields }: Props) {
  const fg = normalizeHex(fields.foreground);
  const bg = normalizeHex(fields.background);
  const valid = fg !== null && bg !== null;

  return (
    <div className="ccc-card ccc-preview">
      <div className="ccc-card__head">
        <div className="ccc-preview__head-title">Live preview</div>
      </div>
      {valid ? (
        <div className="ccc-preview__stage" style={{ backgroundColor: bg, color: fg }}>
          <p className="ccc-preview__large">{SAMPLE_TEXT}</p>
          <p className="ccc-preview__normal">{SAMPLE_TEXT}</p>
          <button type="button" className="ccc-preview__btn" style={{ borderColor: fg, color: fg }}>
            Sample button
          </button>
        </div>
      ) : (
        <div className="ccc-preview__empty">
          <p>Enter valid colors to preview them.</p>
        </div>
      )}
    </div>
  );
}
```

- [ ] `npm run check` clean. Commit: `feat: add preview card for color contrast checker`

---

### Task 6: Island composition

**Files:**
- Create: `src/components/tools/color-contrast-checker/ColorContrastChecker.tsx`

- [ ] Compose hero + two-column workspace + features + about/related, mirroring `ComponentPromptGenerator.tsx` with `ccc-` classes and the fuchsia accent. Related tools: `component-prompt-generator`, `legal-pages-generator`, `seo-package-generator`. No sticky bar — the responsive column stack (form above result/preview) is enough on mobile, and the Copy button is already visible without scrolling past the fold on most phones since the Result card sits directly under the form.

```tsx
import { tools } from '@/data/tools';
import { useColorContrast } from './useColorContrast';
import { InputForm } from './InputForm';
import { ResultCard } from './ResultCard';
import { PreviewCard } from './PreviewCard';

const RELATED_SLUGS = ['component-prompt-generator', 'legal-pages-generator', 'seo-package-generator'];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  'component-prompt-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  ),
  'legal-pages-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 2h9l5 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
      <path d="M15 2v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
    </svg>
  ),
  'seo-package-generator': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.75"/>
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  ),
};

export function ColorContrastChecker() {
  const { fields, setField, swap, resetFields, copiedSection, result, copyResult } = useColorContrast();

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  return (
    <div className="ccc-root">

      <div className="ccc-hero">
        <span className="ccc-hero__live" aria-label="Status: Live">Live</span>
        <div className="ccc-hero__inner">
          <div className="ccc-hero__icon-wrap">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75"/>
              <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>
            </svg>
          </div>
          <div className="ccc-hero__content">
            <div className="ccc-hero__top-row"><span className="ccc-hero__category">Audit</span></div>
            <h1 className="ccc-hero__title">Color Contrast Checker</h1>
            <p className="ccc-hero__desc">
              Enter a foreground and background color to see the WCAG contrast ratio,
              with pass/fail for normal text, large text, and UI components.
            </p>
            <p className="ccc-hero__privacy">
              <span className="ccc-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Everything runs in your browser. Nothing is uploaded.
            </p>
          </div>
        </div>
      </div>

      <div className="ccc-layout">
        <div className="ccc-left">
          <InputForm fields={fields} onField={setField} onSwap={swap} onReset={resetFields} />
        </div>
        <div className="ccc-right">
          <ResultCard result={result} copiedSection={copiedSection} onCopy={copyResult} />
          <PreviewCard fields={fields} />
        </div>
      </div>

      <div className="ccc-features" aria-label="Tool features">
        {[
          { title: '100% private', desc: 'All calculation happens in your browser. Nothing leaves your device.' },
          { title: 'WCAG 2 checks', desc: 'AA and AAA for normal text, large text, and UI components.' },
          { title: 'Live preview', desc: 'See your colors on sample text and a UI element as you type.' },
          { title: 'Shareable link', desc: 'Your colors are saved in the URL so you can bookmark or share them.' },
        ].map(({ title, desc }) => (
          <div key={title} className="ccc-feature">
            <div className="ccc-feature__body">
              <p className="ccc-feature__title">{title}</p>
              <p className="ccc-feature__desc">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="ccc-about-related">
        <div className="ccc-about">
          <h2 className="ccc-section-title">About this tool</h2>
          <p className="ccc-about__body">
            Pick two colors and check them against the WCAG 2 contrast ratio thresholds:
            4.5:1 for normal text, 3:1 for large text and UI components, and the stricter
            AAA levels. Everything is computed locally in your browser.
          </p>
          <div className="ccc-about__perfect-for">
            <p className="ccc-about__perfect-label">Perfect for</p>
            <div className="ccc-about__tags">
              {['Design systems', 'Landing pages', 'Dashboards', 'Accessibility audits'].map(tag => (
                <span key={tag} className="ccc-about__tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="ccc-related">
          <h2 className="ccc-section-title">Related tools</h2>
          <div className="ccc-related-list">
            {relatedTools.map(tool => (
              <a key={tool.slug} href={`/${tool.slug}`} className="ccc-related-item">
                <span className="ccc-related-icon" style={{ backgroundColor: tool.accent.subtle, color: tool.accent.color }} aria-hidden="true">
                  {RELATED_ICONS[tool.slug] ?? null}
                </span>
                <div className="ccc-related-content">
                  <span className="ccc-related-name">{tool.title}</span>
                  <span className="ccc-related-desc">{tool.shortDescription}</span>
                </div>
                <svg className="ccc-related-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

- [ ] `npm run check` clean. Commit: `feat: assemble color contrast checker island`

---

### Task 7: Styles

**Files:**
- Create: `src/styles/tools/color-contrast-checker.css`
- Modify: `src/styles/global.css`

- [ ] Port the hero / `*-layout` / card / form-field / features / about-related / responsive rules from `component-prompt-generator.css` under `ccc-` names (tokens + `--tool-color*` only, no sticky-stack needed since there's no sticky bar and only 2 cards in the right column). Add the new pieces:
  - `.ccc-color-row` — flex row: `.ccc-swatch` (native color input styled ~2.25rem square swatch) + `.ccc-input` (flex:1, monospace, uppercase).
  - `.ccc-input--invalid` / `.ccc-hint--warn`.
  - `.ccc-swap-row` / `.ccc-swap-btn` — centered ghost button.
  - `.ccc-result__ratio` (large tabular number, `--pass/--warn/--fail` modifiers) + `.ccc-result__badge` pill.
  - `.ccc-checklist` rows — label left, `.ccc-pill--pass`/`--fail` right.
  - `.ccc-preview__stage` (`min-height` reserved), `.ccc-preview__large`, `.ccc-preview__normal`, `.ccc-preview__btn`.
  - Reuse features/about-related/responsive breakpoints verbatim (renamed) — this still gives the mobile column-stack for free since it's shared layout CSS.

- [ ] Register in `src/styles/global.css` after the `component-prompt-generator` import:

```css
@import "./tools/color-contrast-checker.css" layer(components);
```

- [ ] `npm run check` clean. Commit: `feat: add styles for color contrast checker`

---

### Task 8: Wire the page + registry + chrome accent + verify

**Files:**
- Modify: `src/pages/color-contrast-checker.astro`
- Modify: `src/data/tools.ts`
- Modify: `src/styles/components.css`

- [ ] Replace the page placeholder:

```astro
---
import ToolLayout from "@/layouts/ToolLayout.astro";
import { getTool } from "@/data/tools";
import { ColorContrastChecker as ColorContrastCheckerIsland } from "@/components/tools/color-contrast-checker/ColorContrastChecker";

const tool = getTool("color-contrast-checker");
---

<ToolLayout tool={tool} hideHeader={true}>
  <ColorContrastCheckerIsland client:load />
</ToolLayout>
```

- [ ] Flip `status: "coming-soon"` → `"live"` for `color-contrast-checker` in `src/data/tools.ts`.

- [ ] Add the fuchsia chrome accent block to `src/styles/components.css` (after the `component-prompt-generator` block), plus the mobile variant in the existing `@media (max-width: 768px)` block — same pattern as every prior tool:

```css
body[data-tool="color-contrast-checker"] .site-header__logo-mark,
body[data-tool="color-contrast-checker"] .site-header__cta,
body[data-tool="color-contrast-checker"] .site-footer__cta {
  background-color: #A21CAF;
}

body[data-tool="color-contrast-checker"] .site-header__cta:hover,
body[data-tool="color-contrast-checker"] .site-footer__cta:hover {
  background-color: #86198F;
}

body[data-tool="color-contrast-checker"] .site-footer__privacy-icon {
  color: #A21CAF;
}
```

```css
  body[data-tool="color-contrast-checker"] .site-header__cta {
    color: #A21CAF;
    border-color: #A21CAF;
  }
  body[data-tool="color-contrast-checker"] .site-header__cta:hover {
    background-color: #FDF4FF;
    border-color: #A21CAF;
  }
```

- [ ] `npm run check` clean, `npm run build` succeeds.
- [ ] Manual pass: default colors show 16.1:1 all-pass; typing invalid hex shows the invalid hint without crashing; swap works; copy works; responsive columns stack under 768px; header/footer show fuchsia on this page.
- [ ] `rm -rf dist`. Commit: `feat: launch color contrast checker tool`
