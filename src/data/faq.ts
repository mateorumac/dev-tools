export interface FaqItem {
  q: string;
  a: string;
  /** If set, the first occurrence of this phrase in `a` is linked to the tool at this slug. */
  linkSlug?: string;
  linkPhrase?: string;
}

export const faqItems: FaqItem[] = [
  {
    q: "Are the tools free to use?",
    a: "Yes. Every tool here is free, with no usage limits, no sign-up wall, and no paid tier.",
  },
  {
    q: "Do my files ever leave my browser?",
    a: "No. Everything runs locally with the Canvas, File, and Blob APIs, so nothing gets uploaded anywhere.",
  },
  {
    q: "Do I need to create an account?",
    a: "No account, no login, no email. Open a tool and start using it.",
  },
  {
    q: "Which browsers are supported?",
    a: "Current Chrome, Firefox, Safari, or Edge. A few tools lean on newer browser APIs, so older browsers might be missing some features.",
  },
  {
    q: "Can I use the generated legal pages commercially?",
    a: "Yes, you can use the generated legal pages in commercial projects. Treat them as a starting point, not legal advice, and have a lawyer look over anything customer-facing before you ship it.",
    linkSlug: "legal-pages-generator",
    linkPhrase: "generated legal pages",
  },
  {
    q: "Will more developer tools be added?",
    a: "Yes. New tools get added whenever a real workflow need comes up.",
  },
  {
    q: "Can I suggest a new tool?",
    a: "Yes, email your suggestion to mateo.rumac@gmail.com.",
  },
  {
    q: "Why build another developer tools site?",
    a: "Most tool sites bury a simple task under ads, uploads, and tracking scripts. This one just does the job, locally, without the noise.",
  },
];
