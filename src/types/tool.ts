export type ToolStatus = "live" | "beta" | "coming-soon";

export type ToolCategory =
  | "images"
  | "icons"
  | "legal"
  | "seo"
  | "audit"
  | "ai"
  | "assets";

export interface ToolSEO {
  title: string;
  description: string;
  keywords?: string[];
  ogImage?: string;
}

export interface ToolAccent {
  color: string;   // main accent, e.g. "#0F766E"
  subtle: string;  // very-light tint for backgrounds, e.g. "#F0FDFA"
  muted: string;   // light version for borders, e.g. "#99F6E4"
  dark: string;    // darker hover tone, e.g. "#115E59"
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
