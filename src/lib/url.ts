// Input: a root-relative path (e.g. "/" or "/favicon.svg"). Output: that path prefixed with the deployed base path.
const BASE = import.meta.env.BASE_URL.endsWith("/")
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export function withBase(path: string): string {
  const clean = path.startsWith("/") ? path.slice(1) : path;
  return `${BASE}${clean}`.replace(/\/{2,}/g, "/");
}

// Route links need a trailing slash to match the site's trailingSlash: "always" config.
export function toolHref(slug: string): string {
  return withBase(`/${slug}/`);
}
