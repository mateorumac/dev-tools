export type ToolStatus = "live" | "beta" | "coming-soon";

export type ToolCategory =
  | "images"
  | "icons"
  | "legal"
  | "seo"
  | "audit"
  | "ai";

export interface ToolSEO {
  title: string;
  description: string;
  keywords?: string[];
  ogImage?: string;
}

export interface ToolAccentTheme {
  color: string;   // main accent — text/icon/border tone
  subtle: string;  // tinted background for badges/chips/gradients
  muted: string;   // border/ring tone
  dark: string;    // hover/emphasis tone
}

export interface ToolAccent extends ToolAccentTheme {
  // Light-theme values live on the base fields above (color/subtle/muted/dark)
  // for backwards compatibility with every existing usage. `darkTheme` carries
  // the hand-tuned dark-mode counterpart of the same accent hue.
  darkTheme: ToolAccentTheme;
}

export interface Tool {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  category: ToolCategory;
  status: ToolStatus;
  tags: string[];
  icon: string;
  featured: boolean;
  accent: ToolAccent;
  seo: ToolSEO;
  related?: string[];
  addedAt: string;
}
