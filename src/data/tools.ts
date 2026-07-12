import type { Tool, ToolAccent, ToolCategory } from "@/types";

// Per-tool accent palettes — all at ~700 tone (restrained, not saturated)
// Each hue also carries a hand-tuned `darkTheme` counterpart: brighter for
// text/icon legibility on dark surfaces, with its own tinted-dark background
// and border tones — not a single blanket lighten formula applied to all ten.
const accents: Record<string, ToolAccent> = {
  teal: {
    color: "#0F766E", subtle: "#F0FDFA", muted: "#99F6E4", dark: "#115E59",
    darkTheme: { color: "#2DD4BF", subtle: "#0F2622", muted: "#0F766E", dark: "#5EEAD4" },
  },
  purple: {
    color: "#7E22CE", subtle: "#FAF5FF", muted: "#E9D5FF", dark: "#6B21A8",
    darkTheme: { color: "#C084FC", subtle: "#2B1642", muted: "#7E22CE", dark: "#D8B4FE" },
  },
  orange: {
    color: "#C2410C", subtle: "#FFF7ED", muted: "#FED7AA", dark: "#9A3412",
    darkTheme: { color: "#FB923C", subtle: "#3A1B0C", muted: "#C2410C", dark: "#FDBA74" },
  },
  blue: {
    color: "#1D4ED8", subtle: "#EFF6FF", muted: "#BFDBFE", dark: "#1E40AF",
    darkTheme: { color: "#60A5FA", subtle: "#132244", muted: "#1D4ED8", dark: "#93C5FD" },
  },
  green: {
    color: "#047857", subtle: "#ECFDF5", muted: "#A7F3D0", dark: "#065F46",
    darkTheme: { color: "#34D399", subtle: "#0B2A20", muted: "#047857", dark: "#6EE7B7" },
  },
  amber: {
    color: "#B45309", subtle: "#FFFBEB", muted: "#FDE68A", dark: "#92400E",
    darkTheme: { color: "#FBBF24", subtle: "#3A2607", muted: "#B45309", dark: "#FCD34D" },
  },
  rose: {
    color: "#BE123C", subtle: "#FFF1F2", muted: "#FECDD3", dark: "#9F1239",
    darkTheme: { color: "#FB7185", subtle: "#3A0F1A", muted: "#BE123C", dark: "#FDA4AF" },
  },
  indigo: {
    color: "#4338CA", subtle: "#EEF2FF", muted: "#C7D2FE", dark: "#3730A3",
    darkTheme: { color: "#818CF8", subtle: "#1E1B4B", muted: "#4338CA", dark: "#A5B4FC" },
  },
  cyan: {
    color: "#0E7490", subtle: "#ECFEFF", muted: "#A5F3FC", dark: "#155E75",
    darkTheme: { color: "#22D3EE", subtle: "#0B2B33", muted: "#0E7490", dark: "#67E8F9" },
  },
  fuchsia: {
    color: "#A21CAF", subtle: "#FDF4FF", muted: "#F5D0FE", dark: "#86198F",
    darkTheme: { color: "#E879F9", subtle: "#3B0F3E", muted: "#A21CAF", dark: "#F0ABFC" },
  },
};

export const tools: Tool[] = [
  {
    id: "image-converter",
    slug: "image-converter",
    title: "Image Converter & Optimizer",
    shortDescription: "Convert images between formats and optimize file size — all in the browser.",
    description:
      "Convert between PNG, JPEG, WebP, AVIF, and GIF. Resize, adjust quality, and strip metadata. Files never leave your device.",
    category: "images",
    status: "live",
    tags: ["images", "convert", "optimize", "webp", "avif", "png", "jpeg"],
    icon: "image",
    featured: true,
    accent: accents.teal,
    seo: {
      title: "Image Converter & Optimizer — dev-tools",
      description:
        "Free browser-based image converter. Convert between PNG, JPEG, WebP, and AVIF. Resize and optimize images without uploading files.",
      keywords: ["image converter", "image optimizer", "webp converter", "avif converter"],
    },
    related: ["og-image-generator", "favicon-generator"],
    addedAt: "2025-01-01",
  },
  {
    id: "favicon-generator",
    slug: "favicon-generator",
    title: "Favicon & App Icon Generator",
    shortDescription: "Generate all favicon and app icon sizes from a single image.",
    description:
      "Upload one image and get a complete favicon package — ICO, PNG at all sizes, Apple Touch icons, and web manifest. Download as a ready-to-use ZIP.",
    category: "icons",
    status: "live",
    tags: ["favicon", "icons", "app icons", "manifest", "pwa"],
    icon: "star",
    featured: true,
    accent: accents.purple,
    seo: {
      title: "Favicon & App Icon Generator — dev-tools",
      description:
        "Generate a complete favicon package from one image. Includes ICO, PNG sizes, Apple Touch icons, and web manifest JSON.",
      keywords: ["favicon generator", "app icon generator", "favicon ico", "web manifest"],
    },
    related: ["image-converter"],
    addedAt: "2025-01-01",
  },
  {
    id: "cookie-consent-builder",
    slug: "cookie-consent-builder",
    title: "Cookie Consent Builder",
    shortDescription: "Design a branded cookie banner and export a complete consent solution.",
    description:
      "Customize a cookie banner, preferences modal, and floating settings button. Live preview runs the real generated code. Export a dependency-free script with consent persistence, script blocking, and Google Consent Mode v2.",
    category: "legal",
    status: "live",
    tags: ["cookie", "gdpr", "consent", "privacy", "banner"],
    icon: "shield",
    featured: false,
    accent: accents.orange,
    seo: {
      title: "Cookie Consent Builder — dev-tools",
      description:
        "Free cookie consent banner builder with preferences modal, script blocking, consent persistence, and Google Consent Mode v2. Customize and export production-ready code.",
      keywords: ["cookie consent", "gdpr banner", "cookie banner generator", "cookie notice"],
    },
    related: ["legal-pages-generator"],
    addedAt: "2025-01-01",
  },
  {
    id: "legal-pages-generator",
    slug: "legal-pages-generator",
    title: "Legal Pages Generator",
    shortDescription: "Generate privacy policy, terms of service, and other legal pages.",
    description:
      "Answer a few questions about your product and get well-structured legal pages. Export as HTML or Markdown. Not legal advice — consult a lawyer for compliance.",
    category: "legal",
    status: "live",
    tags: ["privacy policy", "terms of service", "legal", "gdpr"],
    icon: "document",
    featured: false,
    accent: accents.blue,
    seo: {
      title: "Legal Pages Generator — dev-tools",
      description:
        "Generate privacy policy and terms of service pages for your website. Export as HTML or Markdown.",
      keywords: ["privacy policy generator", "terms of service generator", "legal pages"],
    },
    related: ["cookie-consent-builder"],
    addedAt: "2025-01-01",
  },
  {
    id: "seo-package-generator",
    slug: "seo-package-generator",
    title: "SEO Package Generator",
    shortDescription: "Generate meta tags, Open Graph, Twitter Cards, and JSON-LD in one go.",
    description:
      "Fill in your page details and get a complete SEO package: title, description, canonical, OG tags, Twitter Cards, and structured data — ready to paste into your HTML.",
    category: "seo",
    status: "live",
    tags: ["seo", "meta tags", "open graph", "twitter cards", "json-ld"],
    icon: "search",
    featured: false,
    accent: accents.green,
    seo: {
      title: "SEO Package Generator — dev-tools",
      description:
        "Generate complete SEO meta tags, Open Graph, Twitter Cards, and JSON-LD structured data for any webpage.",
      keywords: ["seo generator", "meta tags generator", "open graph generator", "structured data"],
    },
    related: ["color-contrast-checker"],
    addedAt: "2025-01-01",
  },
  {
    id: "color-contrast-checker",
    slug: "color-contrast-checker",
    title: "Color Contrast Checker",
    shortDescription: "Check a foreground and background color against WCAG AA and AAA contrast requirements.",
    description:
      "Enter a foreground and background color and get the WCAG contrast ratio, with pass/fail results for AA and AAA at normal and large text sizes.",
    category: "audit",
    status: "live",
    tags: ["accessibility", "wcag", "contrast", "color", "a11y"],
    icon: "contrast",
    featured: false,
    accent: accents.fuchsia,
    seo: {
      title: "Color Contrast Checker — dev-tools",
      description:
        "Check any two colors against WCAG AA and AAA contrast ratio requirements. Free and browser-based, no upload needed.",
      keywords: ["color contrast checker", "wcag contrast ratio", "accessibility contrast checker", "aa aaa contrast"],
    },
    related: ["component-prompt-generator", "legal-pages-generator", "seo-package-generator"],
    addedAt: "2025-01-01",
  },
  {
    id: "og-image-generator",
    slug: "og-image-generator",
    title: "Open Graph Image Generator",
    shortDescription: "Design a social share image with a title, background, and logo for any page.",
    description:
      "Compose a title, background, and logo into a 1200×630 Open Graph image, right in the browser. Preview how it looks on Twitter/X and Facebook, then download the PNG.",
    category: "seo",
    status: "live",
    tags: ["og image", "open graph", "social share", "twitter card", "seo"],
    icon: "ogimage",
    featured: false,
    accent: accents.amber,
    seo: {
      title: "Open Graph Image Generator — dev-tools",
      description:
        "Design a 1200×630 Open Graph image for any page. Preview the social card, then download the PNG. Free and browser-based.",
      keywords: ["og image generator", "open graph image", "social share image", "twitter card image generator"],
    },
    related: ["seo-package-generator", "image-converter"],
    addedAt: "2025-01-01",
  },
  {
    id: "component-prompt-generator",
    slug: "component-prompt-generator",
    title: "AI Component Prompt Generator",
    shortDescription: "Turn a component brief into a clear prompt for AI coding tools.",
    description:
      "Fill in the type, framework, styling, states, and accessibility needs for the component you want, and get a clear prompt ready to paste into Claude, ChatGPT, or any AI coding assistant.",
    category: "ai",
    status: "live",
    tags: ["ai", "prompts", "components", "ui", "claude", "gpt"],
    icon: "sparkle",
    featured: false,
    accent: accents.indigo,
    seo: {
      title: "AI Component Prompt Generator — dev-tools",
      description:
        "Turn your UI component requirements into a clear, detailed prompt for Claude, ChatGPT, Cursor, and other AI coding tools.",
      keywords: ["ai prompt generator", "component prompt", "ui prompt", "ai coding assistant"],
    },
    related: ["seo-package-generator", "legal-pages-generator", "color-contrast-checker"],
    addedAt: "2025-01-01",
  },
  {
    id: "website-launch-checklist",
    slug: "website-launch-checklist",
    title: "Website Launch Checklist",
    shortDescription: "Check the SEO, performance, accessibility, and legal basics before you launch.",
    description:
      "Work through the SEO, performance, accessibility, and legal basics worth checking before you launch. Track progress and export your results.",
    category: "audit",
    status: "live",
    tags: ["launch", "checklist", "audit", "pre-launch", "website"],
    icon: "checklist",
    featured: false,
    accent: accents.cyan,
    seo: {
      title: "Website Launch Checklist — dev-tools",
      description:
        "A free pre-launch checklist covering SEO, performance, accessibility, and legal basics for any website.",
      keywords: ["launch checklist", "website launch checklist", "pre-launch checklist", "site launch checklist"],
    },
    related: ["color-contrast-checker", "seo-package-generator", "legal-pages-generator"],
    addedAt: "2025-01-01",
  },
];

export const getTool = (id: string): Tool => {
  const tool = tools.find((t) => t.id === id);
  if (!tool) throw new Error(`Tool not found: "${id}"`);
  return tool;
};

export const liveTools = (): Tool[] => tools.filter((t) => t.status === "live");
export const featuredTools = (): Tool[] => tools.filter((t) => t.featured);
export const toolsByCategory = (category: ToolCategory): Tool[] =>
  tools.filter((t) => t.category === category);
export const relatedTools = (tool: Tool): Tool[] =>
  (tool.related ?? []).map(getTool);
