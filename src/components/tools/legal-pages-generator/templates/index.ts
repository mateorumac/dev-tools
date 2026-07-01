// templates/index.ts — document generator registry
// To add a new document type: create its generator file, then add one entry to DOCUMENT_GENERATORS.

import type { LegalFields } from '../logic';
import type { GeneratedDoc } from './shared';
import { generatePrivacy } from './privacy';
import { generateTerms } from './terms';
import { generateCookies } from './cookies';
import { generateDisclaimer } from './disclaimer';

export type { GeneratedDoc, DocSection, DocStats } from './shared';

export interface DocumentGenerator {
  key: string;
  label: string;
  /** Slug used in download filenames: {business-slug}-{downloadSlug}.{ext} */
  downloadSlug: string;
  generate: (fields: LegalFields) => GeneratedDoc;
}

export const DOCUMENT_GENERATORS: DocumentGenerator[] = [
  { key: 'privacy',    label: 'Privacy Policy',      downloadSlug: 'privacy-policy',        generate: generatePrivacy    },
  { key: 'terms',      label: 'Terms & Conditions',  downloadSlug: 'terms-and-conditions',   generate: generateTerms      },
  { key: 'cookies',    label: 'Cookie Policy',        downloadSlug: 'cookie-policy',          generate: generateCookies    },
  { key: 'disclaimer', label: 'Disclaimer',           downloadSlug: 'disclaimer',             generate: generateDisclaimer },
  // Add future documents here — the output card auto-discovers the registry:
  // { key: 'refund',    label: 'Refund Policy',        downloadSlug: 'refund-policy',     generate: generateRefund    },
  // { key: 'shipping',  label: 'Shipping Policy',      downloadSlug: 'shipping-policy',   generate: generateShipping  },
  // { key: 'dpa',       label: 'Data Processing Agreement', downloadSlug: 'dpa',          generate: generateDpa       },
  // { key: 'aup',       label: 'Acceptable Use Policy', downloadSlug: 'acceptable-use',  generate: generateAup       },
  // { key: 'a11y',      label: 'Accessibility Statement', downloadSlug: 'accessibility', generate: generateA11y      },
];

export function generateAll(fields: LegalFields): Record<string, GeneratedDoc> {
  return Object.fromEntries(
    DOCUMENT_GENERATORS.map(gen => [gen.key, gen.generate(fields)])
  );
}
