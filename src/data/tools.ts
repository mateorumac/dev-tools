import type { Tool, ToolAccent, ToolCategory } from "@/types";

// Per-tool accent palettes — all at ~700 tone (restrained, not saturated)
const accents: Record<string, ToolAccent> = {
  teal:   { color: "#0F766E", subtle: "#F0FDFA", muted: "#99F6E4", dark: "#115E59" },
  purple: { color: "#7E22CE", subtle: "#FAF5FF", muted: "#E9D5FF", dark: "#6B21A8" },
  orange: { color: "#C2410C", subtle: "#FFF7ED", muted: "#FED7AA", dark: "#9A3412" },
  blue:   { color: "#1D4ED8", subtle: "#EFF6FF", muted: "#BFDBFE", dark: "#1E40AF" },
  green:  { color: "#047857", subtle: "#ECFDF5", muted: "#A7F3D0", dark: "#065F46" },
  amber:  { color: "#B45309", subtle: "#FFFBEB", muted: "#FDE68A", dark: "#92400E" },
  rose:   { color: "#BE123C", subtle: "#FFF1F2", muted: "#FECDD3", dark: "#9F1239" },
  indigo: { color: "#4338CA", subtle: "#EEF2FF", muted: "#C7D2FE", dark: "#3730A3" },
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
    related: ["asset-optimizer", "favicon-generator"],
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
    status: "coming-soon",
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
    shortDescription: "Build a GDPR-compliant cookie consent banner and export the code.",
    description:
      "Configure and preview a cookie consent component. Customize colors, text, and behavior. Export clean HTML/CSS/JS ready to drop into any project.",
    category: "legal",
    status: "coming-soon",
    tags: ["cookie", "gdpr", "consent", "privacy", "banner"],
    icon: "shield",
    featured: false,
    accent: accents.orange,
    seo: {
      title: "Cookie Consent Builder — dev-tools",
      description:
        "Build a GDPR-compliant cookie consent banner. Customize and export clean HTML/CSS/JS code for any website.",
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
    status: "coming-soon",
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
    status: "coming-soon",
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
    related: ["website-audit-helper"],
    addedAt: "2025-01-01",
  },
  {
    id: "website-audit-helper",
    slug: "website-audit-helper",
    title: "Website Audit Helper",
    shortDescription: "Analyze a URL for SEO, accessibility, and performance issues.",
    description:
      "Enter a URL and get a checklist of common SEO, accessibility, and performance issues. A lightweight audit guide — not a replacement for Lighthouse.",
    category: "audit",
    status: "coming-soon",
    tags: ["audit", "seo", "accessibility", "performance", "checklist"],
    icon: "chart",
    featured: false,
    accent: accents.amber,
    seo: {
      title: "Website Audit Helper — dev-tools",
      description:
        "Analyze any URL for SEO, accessibility, and performance issues. Get a clear checklist to improve your website.",
      keywords: ["website audit", "seo audit", "accessibility checker", "performance audit"],
    },
    related: ["seo-package-generator"],
    addedAt: "2025-01-01",
  },
  {
    id: "asset-optimizer",
    slug: "asset-optimizer",
    title: "Asset Optimizer",
    shortDescription: "Batch optimize images and other web assets for production.",
    description:
      "Drop multiple files and get optimized versions back. Supports PNG, JPEG, SVG, and more. Download all results as a ZIP.",
    category: "assets",
    status: "coming-soon",
    tags: ["assets", "optimize", "compress", "batch", "svg", "images"],
    icon: "bolt",
    featured: false,
    accent: accents.rose,
    seo: {
      title: "Asset Optimizer — dev-tools",
      description:
        "Batch optimize images and web assets for production. Supports PNG, JPEG, SVG. Download results as ZIP.",
      keywords: ["asset optimizer", "image compressor", "svg optimizer", "batch optimizer"],
    },
    related: ["image-converter"],
    addedAt: "2025-01-01",
  },
  {
    id: "component-prompt-generator",
    slug: "component-prompt-generator",
    title: "AI Component Prompt Generator",
    shortDescription: "Generate precise AI prompts for building UI components.",
    description:
      "Describe a UI component and get a structured, detailed prompt ready for Claude, GPT-4, or any AI model. Covers design, behavior, accessibility, and code requirements.",
    category: "ai",
    status: "coming-soon",
    tags: ["ai", "prompts", "components", "ui", "claude", "gpt"],
    icon: "sparkle",
    featured: false,
    accent: accents.indigo,
    seo: {
      title: "AI Component Prompt Generator — dev-tools",
      description:
        "Generate precise AI prompts for building UI components. Structured prompts for Claude, GPT-4, and other models.",
      keywords: ["ai prompt generator", "component prompt", "ui prompt", "ai coding assistant"],
    },
    related: [],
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
