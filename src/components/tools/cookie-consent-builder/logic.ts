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
