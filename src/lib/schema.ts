import type { Tool } from "@/types";
import type { FaqItem } from "@/data/faq";
import { canonicalURL } from "./seo";

export interface BreadcrumbItem {
  name: string;
  url: string;
}

/** JSON-LD BreadcrumbList for a tool page */
export function breadcrumbSchema(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** JSON-LD SoftwareApplication schema for a tool */
export function softwareApplicationSchema(tool: Tool): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.title,
    description: tool.description,
    url: canonicalURL(`/${tool.slug}/`),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

/** JSON-LD WebSite schema for the site root */
export function webSiteSchema(name: string, url: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url,
  };
}

/** JSON-LD FAQPage schema, built from the same items rendered on the page */
export function faqPageSchema(items: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

/** JSON-LD ItemList schema for an ordered list of tools (e.g. the homepage grid) */
export function toolListSchema(tools: Tool[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: tools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.title,
      url: canonicalURL(`/${tool.slug}/`),
    })),
  };
}
