// templates/disclaimer.ts — Disclaimer generator
// Input: LegalFields. Output: GeneratedDoc with full markdown + section list.

import type { LegalFields } from '../logic';
import type { DocSection, GeneratedDoc } from './shared';
import { buildMarkdown, computeStats, ph } from './shared';

export function generateDisclaimer(f: LegalFields): GeneratedDoc {
  const name = ph(f.businessName, '[Your Business Name]');
  const url = ph(f.websiteUrl, '[your-website.com]');
  const email = ph(f.contactEmail, '[contact@example.com]');

  const anySpecific =
    f.disclaimerProfessional ||
    f.disclaimerAffiliate ||
    f.disclaimerExternalLinks ||
    f.disclaimerTestimonials;

  const sections: DocSection[] = [];

  // ── 1. Overview ──────────────────────────────────────────────────────────
  sections.push({
    id: 'overview',
    heading: 'Overview',
    body: `The information provided on ${url} by ${name} ("we," "us," or "our") is for general informational purposes only. By using this website, you acknowledge that you have read and agreed to this Disclaimer in full.`,
  });

  // ── 2. General Disclaimer ────────────────────────────────────────────────
  if (f.disclaimerGeneral || !anySpecific) {
    sections.push({
      id: 'general',
      heading: 'General Information',
      body: `While we endeavour to keep the information on this website accurate, complete, and up to date, we make no representations or warranties of any kind, express or implied, about:

- The accuracy, reliability, suitability, or completeness of any information
- The availability of the website or its content at any particular time
- The results that may be obtained from using the website

Any reliance you place on information from this website is strictly at your own risk. We accept no responsibility for any loss or damage that may arise from your use of this website or any linked sites.`,
    });
  }

  // ── 3. Professional Advice ───────────────────────────────────────────────
  if (f.disclaimerProfessional) {
    sections.push({
      id: 'professional-advice',
      heading: 'No Professional Advice',
      body: `Nothing on this website constitutes professional advice of any kind — including legal, financial, medical, tax, or investment advice. The content is provided for general informational and educational purposes only.

**Do not rely on information from this website as a substitute for professional consultation.** Always seek the advice of a qualified professional (such as a lawyer, doctor, accountant, or financial advisor) regarding any specific situation or decision.

We expressly disclaim any liability that arises from your reliance on content from this website in place of professional advice.`,
    });
  }

  // ── 4. Affiliate Disclosure ──────────────────────────────────────────────
  if (f.disclaimerAffiliate) {
    sections.push({
      id: 'affiliate',
      heading: 'Affiliate Disclosure',
      body: `This website may contain affiliate links. When you click on an affiliate link and make a purchase, ${name} may earn a commission at no additional cost to you.

We only recommend products, services, or resources that we genuinely believe offer value to our readers. However:

- Our opinions are independent and are not influenced by affiliate relationships
- You should conduct your own research before making any purchase decision
- Affiliate commissions help support the operation of this website

This disclosure complies with the [FTC's Endorsement Guides](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking) and similar regulations in other jurisdictions.`,
    });
  }

  // ── 5. External Links ────────────────────────────────────────────────────
  if (f.disclaimerExternalLinks) {
    sections.push({
      id: 'external-links',
      heading: 'External Links',
      body: `This website may contain links to external websites that are not operated by ${name}. These links are provided for convenience and informational purposes only.

We have no control over, and accept no responsibility for, the content, privacy policies, or practices of any third-party websites. Linking to a site does not imply endorsement by ${name} of that site or its operators.

We recommend reviewing the privacy policy and terms of use of any external website you visit.`,
    });
  }

  // ── 6. Testimonials and Results ──────────────────────────────────────────
  if (f.disclaimerTestimonials) {
    sections.push({
      id: 'testimonials',
      heading: 'Testimonials and Results',
      body: `This website may feature testimonials, case studies, or examples of results achieved by us or our customers. These are provided for illustrative purposes only.

**Individual results will vary.** Outcomes depend on a wide range of factors including personal effort, skill, experience, market conditions, and other variables outside our control. Nothing on this website should be taken as a guarantee or prediction of future results.

Testimonials may have been edited for length or clarity, and do not necessarily reflect the views of all users of our products or services.`,
    });
  }

  // ── 7. Limitation of Liability ───────────────────────────────────────────
  sections.push({
    id: 'limitation',
    heading: 'Limitation of Liability',
    body: `To the maximum extent permitted by applicable law, ${name}, its directors, employees, and agents shall not be liable for any direct, indirect, incidental, consequential, or punitive damages arising from:

- Your access to or use of this website
- Any errors or omissions in the content
- Any interruption or cessation of the website
- Any reliance you place on information contained on this website

This limitation applies regardless of the form of the claim, including contract, tort (including negligence), or otherwise.

This disclaimer does not exclude or limit liability where it would be unlawful to do so — for example, liability for death or personal injury caused by our negligence, or for fraudulent misrepresentation.`,
  });

  // ── 8. Changes ───────────────────────────────────────────────────────────
  sections.push({
    id: 'changes',
    heading: 'Changes to This Disclaimer',
    body: `We may update this Disclaimer from time to time. Changes are effective immediately upon posting, and the "Last updated" date at the top of this page will be revised accordingly. We encourage you to review this page periodically.`,
  });

  // ── 9. Contact ───────────────────────────────────────────────────────────
  sections.push({
    id: 'contact',
    heading: 'Contact Us',
    body: `If you have any questions about this Disclaimer, please contact us:

**${name}**
Email: ${email}
Website: ${url}`,
  });

  const markdown = buildMarkdown('Disclaimer', f.effectiveDate, sections);
  return { title: 'Disclaimer', markdown, sections, stats: computeStats(markdown, sections) };
}
