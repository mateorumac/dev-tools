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
      title: "Free Image Converter & Compressor (PNG, JPG, WebP, AVIF) — dev-tools",
      description:
        "Free online image converter and compressor. Convert PNG to JPG, PNG to WebP, or JPG to AVIF, resize, and reduce file size — no upload, everything stays on your device.",
      keywords: ["free image converter", "image compressor online", "convert png to jpg", "convert png to webp", "image optimizer"],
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
      title: "Free Favicon Generator & App Icon Maker — dev-tools",
      description:
        "Free favicon generator — upload one image and get a favicon.ico, every PNG size, Apple Touch icons, and a web manifest. No sign-up, browser-based.",
      keywords: ["free favicon generator", "favicon maker", "app icon generator", "favicon.ico generator", "web manifest generator"],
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
    icon: "cookie",
    featured: false,
    accent: accents.orange,
    seo: {
      title: "Free Cookie Consent Banner Generator (GDPR) — dev-tools",
      description:
        "Free cookie consent banner generator with a preferences modal, script blocking, consent persistence, and Google Consent Mode v2. Customize your GDPR cookie banner and export the code.",
      keywords: ["free cookie consent banner generator", "gdpr cookie banner generator", "cookie banner code generator", "cookie consent script generator"],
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
      title: "Free Privacy Policy & Terms Generator — dev-tools",
      description:
        "Free privacy policy generator, terms and conditions generator, and cookie policy generator. Answer a few questions and export ready-to-use legal pages as HTML or Markdown.",
      keywords: ["free privacy policy generator", "terms and conditions generator", "terms of service generator", "cookie policy generator"],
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
      title: "Free Meta Tag & Open Graph Generator — dev-tools",
      description:
        "Free meta tag generator covering title, description, canonical, Open Graph, Twitter Cards, and JSON-LD structured data — ready to paste into your <head>.",
      keywords: ["free meta tag generator", "open graph tags generator", "twitter card generator", "json-ld generator"],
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
      title: "Free WCAG Color Contrast Checker — dev-tools",
      description:
        "Free WCAG contrast checker for any two colors. Get the contrast ratio and pass/fail results for AA and AAA, normal and large text — no upload needed.",
      keywords: ["wcag contrast checker", "color contrast checker", "accessibility contrast checker", "contrast ratio calculator"],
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
      title: "Free Open Graph Image Generator — dev-tools",
      description:
        "Free OG image generator and Twitter card image maker. Compose a 1200×630 social share image with a title, background, and logo, then download the PNG.",
      keywords: ["free og image generator", "open graph image maker", "twitter card image generator", "social share image generator"],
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
      title: "Free AI Component Prompt Generator — dev-tools",
      description:
        "Free AI prompt generator for UI components. Turn your framework, styling, and accessibility requirements into a clear prompt for Claude, ChatGPT, or Cursor.",
      keywords: ["ai prompt generator", "ui component prompt generator", "claude prompt generator", "chatgpt component prompt"],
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
      title: "Free Website Launch Checklist — dev-tools",
      description:
        "Free pre-launch checklist covering SEO, performance, accessibility, and legal basics. Track progress and export your results before you ship.",
      keywords: ["website launch checklist", "pre-launch checklist", "site launch checklist", "seo launch checklist"],
    },
    related: ["color-contrast-checker", "seo-package-generator", "legal-pages-generator"],
    addedAt: "2025-01-01",
  },
  {
    id: "mockup-generator",
    slug: "mockup-generator",
    title: "Mockup Generator",
    shortDescription: "Frame any screenshot in a macOS-style window and download it as PNG, WebP, or SVG.",
    description:
      "Drop in a screenshot and get it framed in a white or black macOS window with traffic lights and a soft shadow. Download a transparent PNG or WebP at the width you need, or an editable SVG.",
    category: "images",
    status: "live",
    tags: ["mockup", "screenshot", "mac window", "browser frame", "images"],
    icon: "mockup",
    featured: false,
    accent: accents.rose,
    seo: {
      title: "Free Screenshot Mockup Generator — dev-tools",
      description:
        "Free screenshot mockup generator. Frame your screenshot in a macOS window (white or black) and download a transparent PNG, WebP, or editable SVG — no upload, runs in your browser.",
      keywords: ["screenshot mockup generator", "mac window mockup", "macos window frame screenshot", "screenshot frame generator", "browser mockup generator"],
    },
    related: ["image-converter", "og-image-generator"],
    addedAt: "2026-09-24",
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
