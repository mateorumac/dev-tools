import type { Tool } from "@/types";

const SITE_URL = "https://mateorumac.com";
const SITE_NAME = "dev-tools by Mateo Rumac";

/** Build an absolute canonical URL for a path (no base prefix — standalone mode) */
export function canonicalURL(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean}`;
}

/** Resolve the OG image URL for a tool (falls back to default) */
export function ogImageURL(tool: Tool): string {
  if (tool.seo.ogImage) return tool.seo.ogImage;
  return `${SITE_URL}/og/default.png`;
}

/** Build the full <title> for a tool page */
export function pageTitle(tool: Tool): string {
  return tool.seo.title;
}

/** Build the meta description for a tool page */
export function pageDescription(tool: Tool): string {
  return tool.seo.description;
}

export { SITE_NAME, SITE_URL };
