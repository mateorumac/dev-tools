import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  integrations: [
    react(),
    // lastmod is stamped at build time — every deploy re-asserts the
    // sitemap's freshness signal, since there's no per-page edit history to draw from.
    sitemap({ lastmod: new Date() }),
  ],
  site: "https://mateorumac.com",
  base: "/tools",
  trailingSlash: "always",
});
