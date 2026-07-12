import type { Tool } from "@/types";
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
