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
  sampleText: string;
}

export const DEFAULT_FIELDS: ContrastFields = {
  foreground: '#1A1A1A',
  background: '#FFFFFF',
  sampleText: 'The quick brown fox jumps over the lazy dog',
};

// Same pair, swapped — used as the starting state when the site loads in
// dark mode, so the preview doesn't open on a jarring white card.
export const DEFAULT_FIELDS_DARK: ContrastFields = {
  foreground: DEFAULT_FIELDS.background,
  background: DEFAULT_FIELDS.foreground,
  sampleText: DEFAULT_FIELDS.sampleText,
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
