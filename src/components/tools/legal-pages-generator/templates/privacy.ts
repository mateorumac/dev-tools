// templates/privacy.ts — Privacy Policy generator
// Input: LegalFields. Output: GeneratedDoc with full markdown + section list.

import type { LegalFields } from '../logic';
import { isGdprJurisdiction, isCcpaJurisdiction } from '../logic';
import type { DocSection, GeneratedDoc } from './shared';
import {
  buildMarkdown,
  computeStats,
  analyticsBlurb,
  paymentBlurb,
  ph,
  mdEsc,
} from './shared';

export function generatePrivacy(f: LegalFields): GeneratedDoc {
  const gdpr = isGdprJurisdiction(f.jurisdiction) || f.gdprEnabled;
  const ccpa = isCcpaJurisdiction(f.jurisdiction) || f.ccpaEnabled;
  const name = ph(f.businessName, '[Your Business Name]');
  const url = ph(f.websiteUrl, '[your-website.com]');
  const email = ph(f.contactEmail, '[contact@example.com]');
  const address = f.businessAddress.trim();
  const anyCollection =
    f.collectsPersonalData ||
    f.hasUserAccounts ||
    f.paymentProcessor !== 'none' ||
    f.analytics !== 'none' ||
    f.emailMarketing;

  const sections: DocSection[] = [];

  // ── 1. Introduction ──────────────────────────────────────────────────────
  sections.push({
    id: 'introduction',
    heading: 'Introduction',
    body: `${name} ("we," "us," or "our") operates the website at ${url} (the "Service"). This Privacy Policy explains what information we collect, how we use it, who we share it with, and what rights you have in relation to it.

Please read this policy carefully. By using the Service, you acknowledge that you have read and understood it. If you disagree with any part, please stop using the Service.`,
  });

  // ── 2. Information We Collect ────────────────────────────────────────────
  if (!anyCollection && !f.userGeneratedContent && !f.thirdPartyEmbeds) {
    sections.push({
      id: 'information-collected',
      heading: 'Information We Collect',
      body: `We do not intentionally collect personal information from visitors. You can use the Service without providing any personal data.

If you choose to contact us directly (for example via email), we will receive only the information you choose to share, and we use it solely to respond to your enquiry.`,
    });
  } else {
    const items: string[] = [];

    if (f.collectsPersonalData || f.hasUserAccounts) {
      items.push(
        '**Contact information** (such as your name and email address) when you fill in a form, contact us, or register an account',
      );
    }
    if (f.hasUserAccounts) {
      items.push(
        '**Account credentials** (username and a securely hashed password) when you create an account',
      );
      items.push('**Profile information** you voluntarily add to your account');
    }
    if (f.paymentProcessor !== 'none') {
      items.push(
        '**Billing details** (name, billing address) necessary to complete a transaction — card numbers are handled directly by our payment processor and are never stored on our servers',
      );
    }
    if (f.analytics !== 'none') {
      items.push(
        '**Usage data** automatically collected when you visit the Service, including IP address (anonymised where technically possible), browser type, referring URL, pages visited, and time on page',
      );
    }
    if (f.emailMarketing) {
      items.push(
        '**Email address** when you subscribe to our newsletter or opt into marketing communications',
      );
    }
    if (f.userGeneratedContent) {
      items.push(
        '**Content you submit** (such as comments, reviews, or uploads) when you interact with community features',
      );
    }
    if (f.thirdPartyEmbeds) {
      items.push(
        '**Interaction data** collected by third-party services embedded on our pages (such as video players, maps, or social media widgets) — subject to those providers\' own privacy policies',
      );
    }

    sections.push({
      id: 'information-collected',
      heading: 'Information We Collect',
      body: `We may collect the following types of information:

${items.map(i => `- ${i}`).join('\n')}

We collect only the information necessary to operate the Service and fulfil the purposes described in this policy.`,
    });
  }

  // ── 3. How We Use Your Information ──────────────────────────────────────
  const uses: string[] = ['Operate, maintain, and improve the Service'];
  if (f.collectsPersonalData || f.hasUserAccounts) {
    uses.push('Respond to your enquiries and provide customer support');
  }
  if (f.hasUserAccounts) {
    uses.push('Manage your account and verify your identity when you sign in');
  }
  if (f.paymentProcessor !== 'none') {
    uses.push('Process payments securely and prevent fraud');
  }
  if (f.emailMarketing) {
    uses.push(
      'Send you newsletters and promotional communications — you may unsubscribe at any time via the link in any email',
    );
  }
  if (f.analytics !== 'none') {
    uses.push(
      'Analyse how the Service is used so we can improve user experience and fix issues',
    );
  }
  if (f.userGeneratedContent) {
    uses.push('Display the content you choose to publish on the Service');
  }
  uses.push('Comply with applicable legal obligations and protect our legal rights');

  sections.push({
    id: 'how-we-use',
    heading: 'How We Use Your Information',
    body: `We use the information we collect to:

${uses.map(u => `- ${u}`).join('\n')}

We will not use your information for any purpose not described in this policy without your prior consent.`,
  });

  // ── 4. Legal Basis for Processing (GDPR) ────────────────────────────────
  if (gdpr) {
    sections.push({
      id: 'legal-basis',
      heading: 'Legal Basis for Processing (GDPR)',
      body: `If you are located in the European Economic Area (EEA), the United Kingdom, or another jurisdiction covered by the GDPR, we rely on the following legal bases to process your personal data:

- **Contractual necessity** — to perform a contract with you or to take steps at your request before entering into a contract (for example, to manage your account or process your order)
- **Legitimate interests** — to operate and improve the Service, where our interests are not overridden by your rights and interests
- **Consent** — where you have given clear, affirmative consent (for example, subscribing to marketing emails). You may withdraw consent at any time without affecting the lawfulness of earlier processing
- **Legal obligation** — where processing is necessary to comply with a legal requirement applicable to us

You may object to processing based on legitimate interests at any time. To do so, please contact us using the details in the "Contact Us" section below.`,
    });
  }

  // ── 5. Sharing Your Information ──────────────────────────────────────────
  const thirdParties: string[] = [];

  if (f.analytics !== 'none') {
    const blurb = analyticsBlurb(f.analytics);
    if (blurb) thirdParties.push(`**Analytics:** We use ${blurb}`);
  }
  if (f.paymentProcessor !== 'none') {
    const blurb = paymentBlurb(f.paymentProcessor);
    if (blurb) thirdParties.push(`**Payment processing:** We use ${blurb}`);
  }
  if (f.emailMarketing) {
    thirdParties.push(
      '**Email marketing:** We share your email address with a third-party email service provider to send newsletters. That provider is contractually prohibited from using your data for any other purpose.',
    );
  }
  if (f.thirdPartyEmbeds) {
    thirdParties.push(
      '**Embedded content:** Pages on the Service may include content or widgets from third parties (for example, video players or maps). These services may collect usage data and set cookies according to their own privacy policies.',
    );
  }

  sections.push({
    id: 'sharing',
    heading: 'How We Share Your Information',
    body:
      thirdParties.length > 0
        ? `We do not sell your personal data. We share it only with the following third parties, and only to the extent necessary:

${thirdParties.map(t => `- ${t}`).join('\n')}

We may also disclose your information where required by law, court order, or regulation, or to protect the rights, property, or safety of ${name}, our users, or the public.`
        : `We do not sell, rent, or trade your personal information to third parties. We may disclose it only where required by law or to protect our legal rights.`,
  });

  // ── 6. Data Retention ────────────────────────────────────────────────────
  sections.push({
    id: 'data-retention',
    heading: 'Data Retention',
    body: f.dataRetentionPeriod.trim()
      ? `We retain personal data for **${mdEsc(f.dataRetentionPeriod)}** after your last interaction with the Service, unless a longer retention period is required or permitted by law.${gdpr ? ' You may request deletion of your data at any time — see "Your Rights" below.' : ' You may contact us to request deletion of your data.'}`
      : `We retain personal data for as long as necessary to fulfil the purposes described in this policy, including any legal, accounting, or reporting obligations. When data is no longer required, we delete or anonymise it securely.${gdpr ? ' You may request earlier deletion of your data — see "Your Rights" below.' : ''}`,
  });

  // ── 7. Your Rights (GDPR) ────────────────────────────────────────────────
  if (gdpr) {
    sections.push({
      id: 'rights-gdpr',
      heading: 'Your Rights (GDPR)',
      body: `If you are located in the EEA or UK, you have the following rights under the General Data Protection Regulation:

- **Right of access** — request a copy of the personal data we hold about you
- **Right to rectification** — ask us to correct inaccurate or incomplete data
- **Right to erasure** — ask us to delete your data in certain circumstances ("right to be forgotten")
- **Right to restriction** — ask us to pause processing of your data while a dispute is resolved
- **Right to data portability** — receive a copy of data you provided to us in a structured, machine-readable format
- **Right to object** — object to processing based on legitimate interests or for direct marketing purposes
- **Right to withdraw consent** — where we rely on consent, withdraw it at any time without affecting the lawfulness of earlier processing

To exercise any of these rights, contact us at ${email}. We will respond within **30 days**. You also have the right to lodge a complaint with your national data protection authority at any time.${address ? `\n\nAs data controller, our contact details are:\n\n**${ph(f.businessName, '[Business Name]')}**\n${mdEsc(address)}\n${email}` : ''}`,
    });
  }

  // ── 8. Your Rights (CCPA) ────────────────────────────────────────────────
  if (ccpa) {
    sections.push({
      id: 'rights-ccpa',
      heading: 'Your Rights (CCPA/CPRA — California Residents)',
      body: `If you are a California resident, the California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA) give you the following rights:

- **Right to know** — request details about the personal information we collect, use, and disclose
- **Right to delete** — request deletion of personal information we have collected from you, subject to certain exceptions
- **Right to correct** — request correction of inaccurate personal information
- **Right to opt out of sale or sharing** — we do not sell or share personal information as defined by the CCPA
- **Right to limit use of sensitive personal information** — contact us if you have concerns
- **Right to non-discrimination** — we will not penalise you for exercising your rights

To exercise your rights, contact us at ${email}. We will respond within **45 days**, which may be extended by an additional 45 days where reasonably necessary.`,
    });
  }

  // ── 9. Cookies ───────────────────────────────────────────────────────────
  if (f.analytics !== 'none' || f.thirdPartyEmbeds || f.hasUserAccounts) {
    sections.push({
      id: 'cookies',
      heading: 'Cookies and Tracking Technologies',
      body: `We use cookies and similar technologies to keep you signed in, remember your preferences, and understand how the Service is used. You can manage or disable cookies in your browser settings, though doing so may affect Service functionality. For full details, see our Cookie Policy.`,
    });
  }

  // ── 10. Children's Privacy ───────────────────────────────────────────────
  if (f.targetsChildren) {
    sections.push({
      id: 'children',
      heading: "Children's Privacy",
      body: `Our Service may be accessed by or directed towards children. We take this responsibility seriously and comply with applicable children's privacy laws, including COPPA (for users under 13 in the US) and relevant GDPR provisions (for users under 16 in the EU).

We obtain verifiable parental consent before collecting personal information from children. Parents or guardians may review, update, or request deletion of their child's information by contacting us at ${email}.`,
    });
  } else {
    sections.push({
      id: 'children',
      heading: "Children's Privacy",
      body: `The Service is not directed at children under the age of 13 (or 16 in the EU). We do not knowingly collect personal information from children under these ages. If you believe we have inadvertently collected such information, please contact us at ${email} and we will delete it promptly.`,
    });
  }

  // ── 11. Security ─────────────────────────────────────────────────────────
  if (anyCollection) {
    sections.push({
      id: 'security',
      heading: 'Security',
      body: `We implement appropriate technical and organisational measures to protect your personal information against unauthorised access, loss, or disclosure. However, no transmission over the internet or electronic storage method is 100% secure. While we strive to use commercially acceptable means to protect your data, we cannot guarantee absolute security.`,
    });
  }

  // ── 12. Changes ──────────────────────────────────────────────────────────
  sections.push({
    id: 'changes',
    heading: 'Changes to This Privacy Policy',
    body: `We may update this Privacy Policy from time to time. When we do, we will update the "Last updated" date at the top of this page. Where changes are material, we will make reasonable efforts to notify you — for example, by email or a notice on the Service.

Your continued use of the Service after any changes constitutes acceptance of the updated policy.`,
  });

  // ── 13. Contact ──────────────────────────────────────────────────────────
  const contactLines = [
    `If you have any questions about this Privacy Policy or wish to exercise your rights, please contact us:`,
    ``,
    `**${name}**`,
    `Email: ${email}`,
  ];
  if (address) contactLines.push(`Address: ${mdEsc(address)}`);
  if (f.websiteUrl) contactLines.push(`Website: ${url}`);

  sections.push({
    id: 'contact',
    heading: 'Contact Us',
    body: contactLines.join('\n'),
  });

  const markdown = buildMarkdown('Privacy Policy', f.effectiveDate, sections);
  return { title: 'Privacy Policy', markdown, sections, stats: computeStats(markdown, sections) };
}
