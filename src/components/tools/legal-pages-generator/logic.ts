// logic.ts — types, validation, presets, jurisdictions, and completeness for Legal Pages Generator
// Input: LegalFields. Output: validation state + completeness score.

export type ProjectType = 'saas' | 'portfolio' | 'agency' | 'blog' | 'ecommerce' | 'devtool' | 'booking' | '';
export type EntityType = 'individual' | 'company' | 'nonprofit';
export type PaymentProcessor = 'none' | 'stripe' | 'paypal' | 'paddle' | 'other';
export type AnalyticsProvider = 'none' | 'google' | 'plausible' | 'fathom' | 'other';

export interface LegalFields {
  // Preset
  projectType: ProjectType;

  // Business details
  businessName: string;
  legalEntityType: EntityType;
  websiteUrl: string;
  contactEmail: string;
  businessAddress: string;
  jurisdiction: string;
  effectiveDate: string;

  // Data & privacy
  collectsPersonalData: boolean;
  hasUserAccounts: boolean;
  paymentProcessor: PaymentProcessor;
  analytics: AnalyticsProvider;
  emailMarketing: boolean;
  thirdPartyEmbeds: boolean;
  userGeneratedContent: boolean;
  targetsChildren: boolean;

  // Compliance
  gdprEnabled: boolean;
  ccpaEnabled: boolean;
  dataRetentionPeriod: string;

  // Terms specifics
  paidProduct: boolean;
  refundWindow: string;
  accountTermination: boolean;
  acceptableUseClause: boolean;

  // Disclaimer types
  disclaimerGeneral: boolean;
  disclaimerProfessional: boolean;
  disclaimerAffiliate: boolean;
  disclaimerExternalLinks: boolean;
  disclaimerTestimonials: boolean;
}

export const DEFAULT_FIELDS: Omit<LegalFields, 'effectiveDate'> & { effectiveDate: string } = {
  projectType: '',
  businessName: '',
  legalEntityType: 'company',
  websiteUrl: '',
  contactEmail: '',
  businessAddress: '',
  jurisdiction: '',
  effectiveDate: '', // set dynamically in hook init
  collectsPersonalData: false,
  hasUserAccounts: false,
  paymentProcessor: 'none',
  analytics: 'none',
  emailMarketing: false,
  thirdPartyEmbeds: false,
  userGeneratedContent: false,
  targetsChildren: false,
  gdprEnabled: false,
  ccpaEnabled: false,
  dataRetentionPeriod: '',
  paidProduct: false,
  refundWindow: '',
  accountTermination: false,
  acceptableUseClause: true,
  disclaimerGeneral: true,
  disclaimerProfessional: false,
  disclaimerAffiliate: false,
  disclaimerExternalLinks: false,
  disclaimerTestimonials: false,
};

// Project presets — smart defaults only; never lock the user in
export const PRESETS: Record<string, Partial<LegalFields>> = {
  saas: {
    collectsPersonalData: true,
    hasUserAccounts: true,
    paymentProcessor: 'stripe',
    analytics: 'google',
    emailMarketing: true,
    thirdPartyEmbeds: false,
    userGeneratedContent: false,
    targetsChildren: false,
    paidProduct: true,
    refundWindow: '14 days',
    accountTermination: true,
    acceptableUseClause: true,
    disclaimerGeneral: true,
    disclaimerProfessional: false,
    disclaimerAffiliate: false,
    disclaimerExternalLinks: false,
    disclaimerTestimonials: false,
  },
  portfolio: {
    collectsPersonalData: true,
    hasUserAccounts: false,
    paymentProcessor: 'none',
    analytics: 'google',
    emailMarketing: false,
    thirdPartyEmbeds: true,
    userGeneratedContent: false,
    targetsChildren: false,
    paidProduct: false,
    refundWindow: '',
    accountTermination: false,
    acceptableUseClause: false,
    disclaimerGeneral: true,
    disclaimerProfessional: false,
    disclaimerAffiliate: false,
    disclaimerExternalLinks: true,
    disclaimerTestimonials: true,
  },
  agency: {
    collectsPersonalData: true,
    hasUserAccounts: false,
    paymentProcessor: 'stripe',
    analytics: 'google',
    emailMarketing: true,
    thirdPartyEmbeds: true,
    userGeneratedContent: false,
    targetsChildren: false,
    paidProduct: true,
    refundWindow: 'No refunds after project commencement',
    accountTermination: false,
    acceptableUseClause: true,
    disclaimerGeneral: true,
    disclaimerProfessional: false,
    disclaimerAffiliate: false,
    disclaimerExternalLinks: false,
    disclaimerTestimonials: true,
  },
  blog: {
    collectsPersonalData: true,
    hasUserAccounts: false,
    paymentProcessor: 'none',
    analytics: 'google',
    emailMarketing: true,
    thirdPartyEmbeds: true,
    userGeneratedContent: true,
    targetsChildren: false,
    paidProduct: false,
    refundWindow: '',
    accountTermination: false,
    acceptableUseClause: true,
    disclaimerGeneral: true,
    disclaimerProfessional: false,
    disclaimerAffiliate: true,
    disclaimerExternalLinks: true,
    disclaimerTestimonials: false,
  },
  ecommerce: {
    collectsPersonalData: true,
    hasUserAccounts: true,
    paymentProcessor: 'stripe',
    analytics: 'google',
    emailMarketing: true,
    thirdPartyEmbeds: false,
    userGeneratedContent: true,
    targetsChildren: false,
    paidProduct: true,
    refundWindow: '30 days',
    accountTermination: true,
    acceptableUseClause: true,
    disclaimerGeneral: true,
    disclaimerProfessional: false,
    disclaimerAffiliate: false,
    disclaimerExternalLinks: false,
    disclaimerTestimonials: true,
  },
  devtool: {
    collectsPersonalData: false,
    hasUserAccounts: false,
    paymentProcessor: 'none',
    analytics: 'plausible',
    emailMarketing: false,
    thirdPartyEmbeds: false,
    userGeneratedContent: false,
    targetsChildren: false,
    paidProduct: false,
    refundWindow: '',
    accountTermination: false,
    acceptableUseClause: true,
    disclaimerGeneral: true,
    disclaimerProfessional: false,
    disclaimerAffiliate: false,
    disclaimerExternalLinks: true,
    disclaimerTestimonials: false,
  },
  booking: {
    collectsPersonalData: true,
    hasUserAccounts: true,
    paymentProcessor: 'stripe',
    analytics: 'google',
    emailMarketing: true,
    thirdPartyEmbeds: false,
    userGeneratedContent: false,
    targetsChildren: false,
    paidProduct: true,
    refundWindow: '48 hours before the booking date',
    accountTermination: true,
    acceptableUseClause: true,
    disclaimerGeneral: true,
    disclaimerProfessional: false,
    disclaimerAffiliate: false,
    disclaimerExternalLinks: false,
    disclaimerTestimonials: false,
  },
};

// Jurisdiction registry
export interface JurisdictionOption {
  value: string;
  label: string;
  gdpr: boolean;
  ccpa: boolean;
}

export const JURISDICTIONS: JurisdictionOption[] = [
  { value: '', label: 'Select your jurisdiction…', gdpr: false, ccpa: false },
  { value: 'EU', label: 'European Union (GDPR)', gdpr: true, ccpa: false },
  { value: 'UK', label: 'United Kingdom (UK GDPR)', gdpr: true, ccpa: false },
  { value: 'AT', label: 'Austria', gdpr: true, ccpa: false },
  { value: 'BE', label: 'Belgium', gdpr: true, ccpa: false },
  { value: 'BG', label: 'Bulgaria', gdpr: true, ccpa: false },
  { value: 'HR', label: 'Croatia', gdpr: true, ccpa: false },
  { value: 'CY', label: 'Cyprus', gdpr: true, ccpa: false },
  { value: 'CZ', label: 'Czech Republic', gdpr: true, ccpa: false },
  { value: 'DK', label: 'Denmark', gdpr: true, ccpa: false },
  { value: 'EE', label: 'Estonia', gdpr: true, ccpa: false },
  { value: 'FI', label: 'Finland', gdpr: true, ccpa: false },
  { value: 'FR', label: 'France', gdpr: true, ccpa: false },
  { value: 'DE', label: 'Germany', gdpr: true, ccpa: false },
  { value: 'GR', label: 'Greece', gdpr: true, ccpa: false },
  { value: 'HU', label: 'Hungary', gdpr: true, ccpa: false },
  { value: 'IE', label: 'Ireland', gdpr: true, ccpa: false },
  { value: 'IT', label: 'Italy', gdpr: true, ccpa: false },
  { value: 'LV', label: 'Latvia', gdpr: true, ccpa: false },
  { value: 'LT', label: 'Lithuania', gdpr: true, ccpa: false },
  { value: 'LU', label: 'Luxembourg', gdpr: true, ccpa: false },
  { value: 'MT', label: 'Malta', gdpr: true, ccpa: false },
  { value: 'NL', label: 'Netherlands', gdpr: true, ccpa: false },
  { value: 'PL', label: 'Poland', gdpr: true, ccpa: false },
  { value: 'PT', label: 'Portugal', gdpr: true, ccpa: false },
  { value: 'RO', label: 'Romania', gdpr: true, ccpa: false },
  { value: 'SK', label: 'Slovakia', gdpr: true, ccpa: false },
  { value: 'SI', label: 'Slovenia', gdpr: true, ccpa: false },
  { value: 'ES', label: 'Spain', gdpr: true, ccpa: false },
  { value: 'SE', label: 'Sweden', gdpr: true, ccpa: false },
  { value: 'NO', label: 'Norway (EEA)', gdpr: true, ccpa: false },
  { value: 'IS', label: 'Iceland (EEA)', gdpr: true, ccpa: false },
  { value: 'LI', label: 'Liechtenstein (EEA)', gdpr: true, ccpa: false },
  { value: 'CH', label: 'Switzerland (nDSG)', gdpr: false, ccpa: false },
  { value: 'US', label: 'United States', gdpr: false, ccpa: false },
  { value: 'US-CA', label: 'United States — California (CCPA/CPRA)', gdpr: false, ccpa: true },
  { value: 'CA', label: 'Canada (PIPEDA)', gdpr: false, ccpa: false },
  { value: 'AU', label: 'Australia (Privacy Act)', gdpr: false, ccpa: false },
  { value: 'NZ', label: 'New Zealand', gdpr: false, ccpa: false },
  { value: 'BR', label: 'Brazil (LGPD)', gdpr: false, ccpa: false },
  { value: 'IN', label: 'India', gdpr: false, ccpa: false },
  { value: 'SG', label: 'Singapore (PDPA)', gdpr: false, ccpa: false },
  { value: 'JP', label: 'Japan (APPI)', gdpr: false, ccpa: false },
  { value: 'OTHER', label: 'Other', gdpr: false, ccpa: false },
];

export function getJurisdiction(value: string): JurisdictionOption | undefined {
  return JURISDICTIONS.find(j => j.value === value);
}

export function isGdprJurisdiction(jurisdiction: string): boolean {
  return getJurisdiction(jurisdiction)?.gdpr === true;
}

export function isCcpaJurisdiction(jurisdiction: string): boolean {
  return getJurisdiction(jurisdiction)?.ccpa === true;
}

// Validation helpers
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isAbsoluteUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

// Completeness score
export interface CompletenessCheck {
  id: string;
  label: string;
  hint: string;
  status: 'pass' | 'warn' | 'fail';
  /** Form field id to focus when the user clicks this check, if actionable */
  fieldId?: string;
  /** Number of the collapsible InputForm section that owns fieldId */
  sectionNum?: number;
}

export interface CompletenessScore {
  score: number;
  total: number;
  percentage: number;
  checks: CompletenessCheck[];
}

export function completenessLabel(percentage: number): string {
  if (percentage >= 85) return 'Excellent';
  if (percentage >= 60) return 'Good';
  return 'Needs work';
}

export function computeCompleteness(f: LegalFields): CompletenessScore {
  // Matches the templates' own gating (see e.g. templates/terms.ts), which treat
  // GDPR content as required whenever the jurisdiction implies it OR the manual
  // "GDPR" toggle is on — the score would otherwise miss GDPR-required fields
  // whenever a non-EU jurisdiction has the toggle manually enabled.
  const gdprJurisdiction = isGdprJurisdiction(f.jurisdiction) || f.gdprEnabled;
  const ccpaJurisdiction = isCcpaJurisdiction(f.jurisdiction);
  const dataReviewed =
    f.collectsPersonalData ||
    f.hasUserAccounts ||
    f.emailMarketing ||
    f.analytics !== 'none';

  const checks: CompletenessCheck[] = [
    {
      id: 'business-name',
      label: 'Business / site name added',
      hint: 'Required to identify you in all generated documents',
      status: f.businessName.trim() ? 'pass' : 'fail',
      fieldId: 'lp-business-name',
      sectionNum: 1,
    },
    {
      id: 'website-url',
      label: 'Website URL added',
      hint: f.websiteUrl && !isAbsoluteUrl(f.websiteUrl)
        ? 'Use a full https:// URL'
        : 'Required for document references',
      status: isAbsoluteUrl(f.websiteUrl) ? 'pass' : f.websiteUrl ? 'warn' : 'fail',
      fieldId: 'lp-website-url',
      sectionNum: 1,
    },
    {
      id: 'contact-email',
      label: 'Contact email added',
      hint: f.contactEmail && !isValidEmail(f.contactEmail)
        ? 'Enter a valid email address'
        : 'Required for the "Contact us" sections',
      status: isValidEmail(f.contactEmail) ? 'pass' : f.contactEmail ? 'warn' : 'fail',
      fieldId: 'lp-contact-email',
      sectionNum: 1,
    },
    {
      id: 'jurisdiction',
      label: 'Jurisdiction selected',
      hint: 'Sets the governing law clause and enables compliance recommendations',
      status: f.jurisdiction ? 'pass' : 'fail',
      fieldId: 'lp-jurisdiction',
      sectionNum: 1,
    },
    {
      id: 'effective-date',
      label: 'Effective date set',
      hint: 'When these policies take effect — defaults to today',
      status: f.effectiveDate ? 'pass' : 'warn',
      fieldId: 'lp-effective-date',
      sectionNum: 1,
    },
    {
      id: 'data-reviewed',
      label: 'Data collection reviewed',
      hint: 'Open the "Data & Features" section and confirm your data practices',
      status: dataReviewed ? 'pass' : 'warn',
      fieldId: 'lp-collects-data',
      sectionNum: 2,
    },
    {
      id: 'analytics-reviewed',
      label: 'Cookies & analytics reviewed',
      hint: 'Set your analytics provider in the "Data & Features" section',
      status: f.analytics !== 'none' ? 'pass' : 'warn',
      fieldId: 'lp-analytics-field',
      sectionNum: 2,
    },
    {
      id: 'third-party-reviewed',
      label: 'Third-party services reviewed',
      hint: 'Check payment processor and third-party embeds settings',
      status: f.paymentProcessor !== 'none' || f.thirdPartyEmbeds ? 'pass' : 'warn',
      fieldId: 'lp-payment-field',
      sectionNum: 2,
    },
    ...(gdprJurisdiction
      ? [
          {
            id: 'gdpr-address',
            label: 'Business address added (GDPR)',
            hint: 'GDPR requires a controller address in the Privacy Policy',
            status: (f.businessAddress.trim() ? 'pass' : 'warn') as 'pass' | 'warn' | 'fail',
            fieldId: 'lp-address',
            sectionNum: 1,
          },
          {
            id: 'gdpr-retention',
            label: 'Data retention period set (GDPR)',
            hint: 'GDPR requires specifying how long you keep personal data',
            status: (f.dataRetentionPeriod.trim() ? 'pass' : 'warn') as 'pass' | 'warn' | 'fail',
            fieldId: 'lp-retention',
            sectionNum: 3,
          },
        ]
      : []),
    ...(ccpaJurisdiction && !f.ccpaEnabled
      ? [
          {
            id: 'ccpa-enabled',
            label: 'CCPA/CPRA section enabled',
            hint: 'California detected — enable CCPA in the Compliance section',
            status: 'warn' as const,
            fieldId: 'lp-ccpa',
            sectionNum: 3,
          },
        ]
      : []),
  ];

  const score = checks.filter(c => c.status === 'pass').length;
  return {
    score,
    total: checks.length,
    percentage: Math.round((score / checks.length) * 100),
    checks,
  };
}

// File naming helpers
export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'my-website'
  );
}

export function downloadFilename(
  businessName: string,
  docSlug: string,
  ext: 'md' | 'html',
): string {
  return `${slugify(businessName)}-${docSlug}.${ext}`;
}
