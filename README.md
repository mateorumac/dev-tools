# dev-tools

A standalone Astro project hosting a growing collection of free, browser-based web development utilities.

**Open it:** [mateorumac.com/tools](https://mateorumac.com/tools/)

Built for personal workflow; polished enough for public use. All tools run **client-side** — files never leave your device.

---

## Purpose

A curated set of focused tools for developers and designers:

- **Image Converter & Optimizer** — Convert between PNG, JPEG, WebP, AVIF; resize; optimize
- **Favicon & App Icon Generator** — Full favicon package from one image; download as ZIP
- **Cookie Consent Builder** — GDPR banner configurator; export HTML/CSS/JS
- **Legal Pages Generator** — Privacy policy, terms of service; export HTML/Markdown
- **SEO Package Generator** — Meta tags, OG, Twitter Cards, JSON-LD in one go
- **Website Audit Helper** — SEO/accessibility/performance checklist from a URL
- **Asset Optimizer** — Batch optimize images and SVGs; download as ZIP
- **AI Component Prompt Generator** — Structured AI prompts for building UI components

---

## Tech Stack

| | |
|---|---|
| Framework | [Astro](https://astro.build) (static output) |
| Language | TypeScript (strict) |
| Styles | Plain CSS with custom properties + `@layer` cascade |
| Islands | React (interactive tool internals only) |
| Hosting | Cloudflare Pages (planned) |

No Tailwind. No Bootstrap. No heavy UI framework.

---

## Getting Started

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # production build → dist/
npm run preview   # preview production build
npm run check     # TypeScript check
```

---

## Folder Structure

```
dev-tools/
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── pages/              # One .astro file per route
│   │   ├── index.astro         # Landing page (tools grid)
│   │   ├── image-converter.astro
│   │   ├── favicon-generator.astro
│   │   └── ...
│   ├── layouts/
│   │   ├── BaseLayout.astro    # HTML shell, head, SEO, header/footer
│   │   └── ToolLayout.astro    # BaseLayout + tool header/breadcrumbs
│   ├── components/
│   │   ├── ui/             # Generic, reusable design-system primitives
│   │   │   ├── react/      # Interactive primitives (ship JS)
│   │   │   └── *.astro     # Static presentational primitives
│   │   ├── shell/          # Site chrome (Header, Footer, SEO, ToolCard, ToolGrid)
│   │   └── tools/          # Per-tool React islands, namespaced by slug
│   ├── data/
│   │   ├── tools.ts        # Tool registry — single source of truth
│   │   └── categories.ts
│   ├── lib/                # Pure, framework-agnostic utilities
│   ├── styles/
│   │   ├── global.css      # Entry point
│   │   ├── tokens.css      # Design tokens (:root CSS custom properties)
│   │   ├── reset.css
│   │   ├── base.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   └── utilities.css
│   └── types/
│       └── tool.ts
├── astro.config.mjs
├── tsconfig.json
├── CLAUDE.md               # Engineering handbook (AI assistant context)
└── package.json
```

---

## Routing

The project is standalone — no base path configured. Routes are clean root-level paths:

| URL | Page |
|---|---|
| `/` | Tools landing (grid from registry) |
| `/image-converter` | Image Converter & Optimizer |
| `/favicon-generator` | Favicon & App Icon Generator |
| `/cookie-consent-builder` | Cookie Consent Builder |
| `/legal-pages-generator` | Legal Pages Generator |
| `/seo-package-generator` | SEO Package Generator |
| `/color-contrast-checker` | Color Contrast Checker |
| `/og-image-generator` | Open Graph Image Generator |
| `/component-prompt-generator` | AI Component Prompt Generator |
| `/website-launch-checklist` | Website Launch Checklist |

When deploying under `mateorumac.com/tools`, set `base: '/tools'` in `astro.config.mjs`.

---

## Adding a New Tool

Four steps:

### 1. Add to the registry

Edit `src/data/tools.ts` and add an entry conforming to the `Tool` type:

```ts
{
  id: "my-tool",
  slug: "my-tool",
  title: "My Tool",
  shortDescription: "One sentence for the tool card.",
  description: "Longer description shown on the tool page.",
  category: "images",        // see src/data/categories.ts
  status: "coming-soon",     // "live" | "beta" | "coming-soon"
  tags: ["tag1", "tag2"],
  icon: "bolt",              // string id — rendered by icon resolver
  featured: false,
  seo: {
    title: "My Tool — dev-tools",
    description: "Meta description for search engines.",
  },
  related: [],               // ids of related tools
  addedAt: "2025-06-01",
}
```

### 2. Create the page

`src/pages/my-tool.astro`:

```astro
---
import ToolLayout from "@/layouts/ToolLayout.astro";
import MyTool from "@/components/tools/my-tool/MyTool.tsx";
import { getTool } from "@/data/tools";

const tool = getTool("my-tool");
---

<ToolLayout tool={tool}>
  <MyTool client:visible />
</ToolLayout>
```

### 3. Create the tool folder

`src/components/tools/my-tool/`:

```
MyTool.tsx          # Island entry — orchestrates layout + state
useMyTool.ts        # React hook — state, user actions, calls lib/
logic.ts            # Pure transforms — no React, no Astro (testable)
ControlsPanel.tsx   # Settings/input UI (optional)
ResultPanel.tsx     # Output/preview UI (optional)
```

### 4. Styles and site chrome

- Add `src/styles/tools/my-tool.css` and `@import` it in `src/styles/global.css` under `layer(components)`.
- **Color the header and footer in the tool's accent.** In `src/styles/components.css`, under "PER-TOOL CHROME ACCENT", copy an existing tool's `body[data-tool="…"]` rules. There are three parts: the base rules, the mobile ghost-circle CTA, and the dark-theme overrides. Change them to your slug and accent. See the "Adding a New Tool" section in `CLAUDE.md` for the full checklist.
- Add the tool to `toolLinks` in `src/components/shell/Footer.astro`. A new icon id also needs its SVG in `ToolIcon.astro` and `CategoryGrid.tsx`.

The landing grid, SEO, breadcrumbs, and sitemap update automatically from the registry.

---

## Design System

All visual design comes from CSS custom properties in `src/styles/tokens.css`.
**Never hard-code colors, spacing, or font sizes.** Use semantic tokens:

```css
/* Do */
color: var(--color-text-muted);
padding: var(--space-4);
border-radius: var(--radius-md);

/* Don't */
color: #6b7280;
padding: 16px;
border-radius: 8px;
```

Component classes (`.btn`, `.card`, `.badge`, `.panel`, `.alert`, etc.) are in `src/styles/components.css`.

---

## Deployment

### Cloudflare Pages (planned)

1. Connect the GitHub repo to Cloudflare Pages.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Node version env var: `NODE_VERSION=20`

To deploy under `mateorumac.com/tools`:
- Set `base: '/tools'` in `astro.config.mjs`
- Set `site: 'https://mateorumac.com'`
- Ensure all internal links use `import.meta.env.BASE_URL`

---

## Engineering Handbook

See [CLAUDE.md](./CLAUDE.md) for the full engineering handbook covering coding standards,
architecture rules, accessibility requirements, performance targets, and dependency policy.
