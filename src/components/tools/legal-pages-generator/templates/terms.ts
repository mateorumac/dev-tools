// templates/terms.ts — Terms & Conditions generator
// Input: LegalFields. Output: GeneratedDoc with full markdown + section list.

import type { LegalFields } from '../logic';
import { isGdprJurisdiction, getJurisdiction } from '../logic';
import type { DocSection, GeneratedDoc } from './shared';
import { buildMarkdown, computeStats, ph, mdEsc } from './shared';

function processorName(processor: string): string {
  switch (processor) {
    case 'stripe': return 'Stripe';
    case 'paypal': return 'PayPal';
    case 'paddle': return 'Paddle (Merchant of Record)';
    default: return 'our third-party payment processor';
  }
}

// Resolves a jurisdiction code (e.g. "DE") to prose-friendly text (e.g. "Germany")
// for use in "governed by the laws of ..." clauses. The dropdown label is used as
// the source of truth, with its parenthetical framework annotation (e.g. "(GDPR)")
// stripped since it reads awkwardly inline in a legal sentence.
function jurisdictionProseName(value: string): string {
  if (value === 'US-CA') return 'the State of California, USA';
  const label = getJurisdiction(value)?.label;
  if (!label) return value;
  return label.replace(/\s*\(.*?\)\s*$/, '').replace(/\s*—.*$/, '').trim();
}

export function generateTerms(f: LegalFields): GeneratedDoc {
  const gdpr = isGdprJurisdiction(f.jurisdiction) || f.gdprEnabled;
  const name = ph(f.businessName, '[Your Business Name]');
  const url = ph(f.websiteUrl, '[your-website.com]');
  const email = ph(f.contactEmail, '[contact@example.com]');
  const jurisdictionLabel = f.jurisdiction ? jurisdictionProseName(f.jurisdiction) : '[your jurisdiction]';

  const sections: DocSection[] = [];

  // ── 1. Acceptance of Terms ───────────────────────────────────────────────
  sections.push({
    id: 'acceptance',
    heading: 'Acceptance of Terms',
    body: `By accessing or using ${url} (the "Service"), you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms in their entirety, please do not use the Service.

These Terms apply to all visitors, users, and others who access or use the Service. We reserve the right to modify these Terms at any time. Where changes are material, we will notify you as described in the "Changes to These Terms" section. Your continued use of the Service after changes take effect constitutes acceptance of the updated Terms.`,
  });

  // ── 2. Description of Service ────────────────────────────────────────────
  sections.push({
    id: 'description',
    heading: 'Description of Service',
    body: `${name} provides the Service at ${url}. We reserve the right to modify, suspend, or discontinue the Service or any part of it at any time, with or without notice. We will not be liable to you or any third party for any such modification, suspension, or discontinuation.`,
  });

  // ── 3. User Accounts ─────────────────────────────────────────────────────
  if (f.hasUserAccounts) {
    sections.push({
      id: 'accounts',
      heading: 'User Accounts',
      body: `To access certain features, you may need to register for an account. When you do, you agree to:

- Provide accurate, current, and complete information during registration and keep it up to date
- Keep your password confidential and accept responsibility for all activity that occurs under your account
- Notify us immediately at ${email} if you suspect unauthorised access to your account
- Not create an account on behalf of another person without their explicit consent
- Not register more than one account, or create an account after a previous one has been terminated

We reserve the right to suspend or terminate your account if we suspect a breach of these Terms.`,
    });
  }

  // ── 4. Payments and Billing ──────────────────────────────────────────────
  if (f.paidProduct) {
    const refundText = f.refundWindow.trim()
      ? `**Refund policy:** ${mdEsc(f.refundWindow)}. To request a refund, please contact us at ${email} with your order details.`
      : 'All purchases are final unless otherwise stated at the time of purchase.';

    sections.push({
      id: 'payments',
      heading: 'Payments and Billing',
      body: `Certain features of the Service require payment. All prices are displayed on the Service and are subject to change with notice. By completing a purchase, you confirm that:

- You are authorised to use the payment method provided
- The billing information you supply is accurate and complete

Payments are processed securely by ${processorName(f.paymentProcessor)}. We do not store your full payment card details on our servers.

${refundText}`,
    });
  }

  // ── 5. Intellectual Property ─────────────────────────────────────────────
  sections.push({
    id: 'ip',
    heading: 'Intellectual Property',
    body: `The Service and all its original content, features, design, and functionality are and remain the exclusive property of ${name} and its licensors, protected by copyright, trademark, and other applicable laws.

You may not copy, reproduce, distribute, modify, create derivative works from, or publicly display any part of the Service without our express prior written permission. Unauthorised use may give rise to a claim for damages.`,
  });

  // ── 6. User-Generated Content ────────────────────────────────────────────
  if (f.userGeneratedContent) {
    sections.push({
      id: 'user-content',
      heading: 'User-Generated Content',
      body: `When you submit content to the Service — including comments, reviews, images, or other material ("User Content") — you grant ${name} a non-exclusive, worldwide, royalty-free, perpetual licence to use, reproduce, modify, adapt, publish, translate, and display that content in connection with operating and promoting the Service.

By submitting User Content, you represent and warrant that:

- You own the content or have the right to grant the licence above
- The content does not infringe any third party's intellectual property, privacy, or other rights
- The content does not contain unlawful, defamatory, obscene, or harmful material

We reserve the right, but not the obligation, to remove any User Content that we determine, in our sole discretion, violates these Terms or is otherwise objectionable.`,
    });
  }

  // ── 7. Acceptable Use ────────────────────────────────────────────────────
  if (f.acceptableUseClause) {
    sections.push({
      id: 'acceptable-use',
      heading: 'Acceptable Use',
      body: `You agree not to use the Service to:

- Violate any applicable local, national, or international law or regulation
- Infringe the intellectual property, privacy, or other rights of any third party
- Transmit unsolicited or unauthorised advertising ("spam")
- Introduce malware, viruses, or any other malicious or harmful code
- Attempt to gain unauthorised access to any part of the Service, other users' accounts, or connected systems
- Scrape, harvest, or automatically collect data from the Service without our prior written permission
- Impersonate any person or entity or misrepresent your affiliation with any person or entity
- Interfere with or disrupt the integrity, performance, or security of the Service
- Use the Service in any way that could bring ${name} into disrepute

Violations may result in immediate termination of your access without notice.`,
    });
  }

  // ── 8. Disclaimer of Warranties ─────────────────────────────────────────
  sections.push({
    id: 'disclaimers',
    heading: 'Disclaimer of Warranties',
    body: `THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE," WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT.

${name} does not warrant that:

- The Service will be available, uninterrupted, timely, secure, or error-free
- The results obtained from using the Service will be accurate or reliable
- Any errors in the Service will be corrected

Use of the Service is entirely at your own risk.`,
  });

  // ── 9. Limitation of Liability ───────────────────────────────────────────
  sections.push({
    id: 'liability',
    heading: 'Limitation of Liability',
    body: `To the fullest extent permitted by applicable law, ${name} and its affiliates, directors, officers, employees, agents, and licensors shall not be liable for any indirect, incidental, special, consequential, exemplary, or punitive damages, including but not limited to loss of profits, data, goodwill, or other intangible losses, arising from:

- Your use of or inability to use the Service
- Unauthorised access to or alteration of your content or account
- Conduct or content of any third party on the Service
- Any other matter related to the Service

Our total cumulative liability for any claim arising under these Terms shall not exceed the greater of **USD $100** or the total amount you paid us in the **12 months preceding the claim**.${gdpr ? '\n\nNothing in this section limits liability for death or personal injury caused by our negligence, or for fraud or fraudulent misrepresentation, or for any other liability that cannot be excluded or limited by applicable law.' : ''}`,
  });

  // ── 10. Indemnification ──────────────────────────────────────────────────
  sections.push({
    id: 'indemnification',
    heading: 'Indemnification',
    body: `You agree to defend, indemnify, and hold harmless ${name} and its affiliates, officers, directors, employees, and agents from and against any claims, liabilities, damages, losses, and expenses (including reasonable legal fees) arising out of or in any way connected with:

- Your access to or use of the Service
- Your violation of these Terms
- Your violation of any third-party rights, including intellectual property or privacy rights
- Any User Content you submit`,
  });

  // ── 11. Account Termination ──────────────────────────────────────────────
  if (f.accountTermination) {
    sections.push({
      id: 'termination',
      heading: 'Termination',
      body: `We may suspend or terminate your access to the Service immediately and without prior notice if you breach these Terms or if we determine, in our sole discretion, that termination is appropriate.

Upon termination:
- Your right to use the Service ceases immediately
- We may delete your account and associated data, subject to our data retention practices
- Provisions of these Terms that by their nature should survive termination shall survive, including intellectual property rights, disclaimers, indemnity, and limitations of liability

You may close your account at any time by contacting us at ${email}.`,
    });
  }

  // ── 12. Governing Law ────────────────────────────────────────────────────
  sections.push({
    id: 'governing-law',
    heading: 'Governing Law and Disputes',
    body: `These Terms shall be governed by and construed in accordance with the laws of **${jurisdictionLabel}**, without regard to its conflict-of-law provisions.

Any dispute arising out of or in connection with these Terms or the Service shall be subject to the exclusive jurisdiction of the courts of ${jurisdictionLabel}, unless mandatory local law requires otherwise.${gdpr ? '\n\nIf you are resident in the EU or UK, you retain the benefit of any mandatory consumer protection laws in your country of residence that cannot be waived by contract.' : ''}

We encourage you to contact us at ${email} before initiating formal proceedings, as we are often able to resolve issues quickly.`,
  });

  // ── 13. Changes to These Terms ───────────────────────────────────────────
  sections.push({
    id: 'changes',
    heading: 'Changes to These Terms',
    body: `We reserve the right to modify these Terms at any time. We will notify you of material changes by updating the "Last updated" date above and, where appropriate, by sending you an email or displaying a notice on the Service. Your continued use of the Service after the revised Terms take effect constitutes your acceptance of the changes.`,
  });

  // ── 14. Contact ──────────────────────────────────────────────────────────
  sections.push({
    id: 'contact',
    heading: 'Contact Us',
    body: `If you have any questions about these Terms, please contact us:

**${name}**
Email: ${email}
Website: ${url}`,
  });

  const markdown = buildMarkdown('Terms and Conditions', f.effectiveDate, sections);
  return { title: 'Terms & Conditions', markdown, sections, stats: computeStats(markdown, sections) };
}
