// logic.ts — pure, framework-free transforms for AI Component Prompt Generator
// Input: PromptFields. Output: a Markdown prompt string + quality state.

export interface PromptFields {
  componentName: string;
  componentType: string;
  framework: string;
  styling: string;
  visualStyle: string;
  designNotes: string;
  layoutNotes: string;
  responsive: string;
  states: string[];
  interactions: string;
  a11y: string[];
  avoid: string;
  extraContext: string;
}

export const DEFAULT_FIELDS: PromptFields = {
  componentName: '',
  componentType: '',
  framework: '',
  styling: '',
  visualStyle: '',
  designNotes: '',
  layoutNotes: '',
  responsive: '',
  states: [],
  interactions: '',
  a11y: [],
  avoid: '',
  extraContext: '',
};

export const COMPONENT_TYPES = [
  { value: 'button', label: 'Button' },
  { value: 'card', label: 'Card' },
  { value: 'navbar', label: 'Navbar' },
  { value: 'modal', label: 'Modal / Dialog' },
  { value: 'form', label: 'Form' },
  { value: 'dashboard-widget', label: 'Dashboard widget' },
  { value: 'pricing', label: 'Pricing section' },
  { value: 'hero', label: 'Hero section' },
  { value: 'table', label: 'Table' },
  { value: 'sidebar', label: 'Sidebar' },
  { value: 'dropdown', label: 'Dropdown / Menu' },
  { value: 'tabs', label: 'Tabs' },
  { value: 'other', label: 'Other' },
] as const;

export const FRAMEWORKS = [
  { value: 'react', label: 'React' },
  { value: 'nextjs', label: 'Next.js' },
  { value: 'astro', label: 'Astro' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'html-css', label: 'Plain HTML/CSS' },
] as const;

export const STYLING_APPROACHES = [
  { value: 'plain-css', label: 'Plain CSS' },
  { value: 'css-modules', label: 'CSS Modules' },
  { value: 'tailwind', label: 'Tailwind' },
  { value: 'styled-components', label: 'styled-components' },
  { value: 'design-system', label: 'Existing design system' },
] as const;

export const VISUAL_STYLES = [
  { value: 'minimal', label: 'Minimal' },
  { value: 'saas', label: 'SaaS' },
  { value: 'glassmorphism', label: 'Glassmorphism' },
  { value: 'brutalist', label: 'Brutalist' },
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'landing', label: 'Landing page' },
  { value: 'playful', label: 'Playful' },
  { value: 'corporate', label: 'Corporate' },
] as const;

export const RESPONSIVE_MODES = [
  { value: 'mobile-first', label: 'Mobile-first' },
  { value: 'desktop-first', label: 'Desktop-first' },
  { value: 'fluid', label: 'Fully fluid' },
  { value: 'fixed', label: 'Fixed width' },
] as const;

export const STATE_OPTIONS = [
  'hover', 'active', 'focus', 'loading', 'disabled', 'error', 'empty', 'success',
] as const;

export const A11Y_OPTIONS = [
  'Keyboard navigation',
  'ARIA roles/attributes',
  'Focus management',
  'Screen-reader labels',
  'Reduced motion',
  'WCAG AA contrast',
] as const;

export function hasContent(f: PromptFields): boolean {
  return Boolean(f.componentName || f.componentType || f.framework || f.extraContext);
}

function labelFor(list: readonly { value: string; label: string }[], value: string): string {
  return list.find(o => o.value === value)?.label ?? value;
}

function bullets(lines: (string | false | undefined)[]): string {
  return lines.filter(Boolean).map(l => `- ${l}`).join('\n');
}

function goalSection(f: PromptFields): string {
  const name = f.componentName || 'a UI component';
  const type = f.componentType ? ` (${labelFor(COMPONENT_TYPES, f.componentType)})` : '';
  const fw = f.framework ? ` in ${labelFor(FRAMEWORKS, f.framework)}` : '';
  return `# Goal\n\nBuild ${name}${type}${fw}.`;
}

function contextSection(f: PromptFields): string | null {
  const lines = [
    f.styling && `Styling approach: ${labelFor(STYLING_APPROACHES, f.styling)}.`,
    f.extraContext && f.extraContext,
  ];
  const body = bullets(lines);
  return body ? `## Context\n\n${body}` : null;
}

function requirementsSection(f: PromptFields): string | null {
  const lines = [
    f.componentType && `Component type: ${labelFor(COMPONENT_TYPES, f.componentType)}.`,
    f.framework && `Framework: ${labelFor(FRAMEWORKS, f.framework)}.`,
  ];
  const body = bullets(lines);
  return body ? `## Requirements\n\n${body}` : null;
}

function designSection(f: PromptFields): string | null {
  const lines = [
    f.visualStyle && `Visual style: ${labelFor(VISUAL_STYLES, f.visualStyle)}.`,
    f.designNotes && f.designNotes,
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
  return f.responsive ? `## Responsive behavior\n\n${labelFor(RESPONSIVE_MODES, f.responsive)} approach.` : null;
}

function a11ySection(f: PromptFields): string | null {
  return f.a11y.length ? `## Accessibility\n\n${bullets(f.a11y)}` : null;
}

function deliverablesSection(f: PromptFields): string {
  return `## Deliverables\n\n${bullets([
    `The complete ${f.framework ? labelFor(FRAMEWORKS, f.framework) : 'component'} code.`,
    f.styling && `Styles using ${labelFor(STYLING_APPROACHES, f.styling)}.`,
    'Production-ready, accessible, responsive markup.',
  ])}`;
}

function avoidSection(f: PromptFields): string | null {
  return f.avoid ? `## Things to avoid\n\n${f.avoid}` : null;
}

export function generatePrompt(f: PromptFields): string {
  if (!hasContent(f)) return 'Fill in the fields to generate your prompt.';

  return [
    goalSection(f),
    contextSection(f),
    requirementsSection(f),
    designSection(f),
    behaviorSection(f),
    statesSection(f),
    responsiveSection(f),
    a11ySection(f),
    deliverablesSection(f),
    avoidSection(f),
  ].filter(Boolean).join('\n\n');
}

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
    { id: 'states', label: 'Interactive states', hint: 'Select the states to handle', status: f.states.length ? 'pass' : 'warn', fieldId: 'cpg-states', sectionNum: 3 },
    { id: 'responsive', label: 'Responsive behavior', hint: 'Specify responsive behavior', status: f.responsive ? 'pass' : 'warn', fieldId: 'cpg-responsive', sectionNum: 2 },
    { id: 'a11y', label: 'Accessibility', hint: 'Add accessibility requirements', status: f.a11y.length ? 'pass' : 'warn', fieldId: 'cpg-a11y', sectionNum: 3 },
    { id: 'avoid', label: 'Things to avoid', hint: 'List pitfalls the AI should avoid', status: f.avoid ? 'pass' : 'warn', fieldId: 'cpg-avoid', sectionNum: 4 },
  ];
  const score = checks.filter(c => c.status === 'pass').length;
  const total = checks.length;
  return { score, total, percentage: Math.round((score / total) * 100), checks };
}
