import type { ToolCategory } from "@/types";

export interface Category {
  id: ToolCategory;
  label: string;
  description: string;
}

export const categories: Category[] = [
  {
    id: "images",
    label: "Images",
    description: "Convert, optimize, and transform image files",
  },
  {
    id: "icons",
    label: "Icons & Favicons",
    description: "Generate favicons and app icons for every platform",
  },
  {
    id: "legal",
    label: "Legal",
    description: "Cookie consent, privacy policies, and legal pages",
  },
  {
    id: "seo",
    label: "SEO",
    description: "Meta tags, structured data, and SEO tooling",
  },
  {
    id: "audit",
    label: "Audit",
    description: "Analyze and improve website quality",
  },
  {
    id: "assets",
    label: "Assets",
    description: "Optimize and bundle web assets",
  },
  {
    id: "ai",
    label: "AI",
    description: "AI-powered tools for developers and designers",
  },
];

export const getCategoryById = (id: ToolCategory): Category | undefined =>
  categories.find((c) => c.id === id);
