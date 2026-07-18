import type { Tool } from "@/types";
import { withBase } from "./url";

const SITE_URL = "https://mateorumac.com";
const SITE_NAME = "dev-tools by Mateo Rumac";

/** Build an absolute canonical URL for a path, including the deployed base path */
export function canonicalURL(path: string): string {
  return `${SITE_URL}${withBase(path)}`;
}

/** Absolute URL for the site's default OG image */
export function defaultOgImageURL(): string {
  return `${SITE_URL}${withBase("/og-image.jpg")}`;
}

// Every tool currently shares this one image (no tool sets `seo.ogImage`),
// so these dimensions/type are declared unconditionally alongside it.
export const OG_IMAGE_WIDTH = 1618;
export const OG_IMAGE_HEIGHT = 795;
export const OG_IMAGE_TYPE = "image/jpeg";

/** Resolve the OG image URL for a tool (falls back to default) */
export function ogImageURL(tool: Tool): string {
  if (tool.seo.ogImage) return tool.seo.ogImage;
  return defaultOgImageURL();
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
