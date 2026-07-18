import { liveTools } from "@/data/tools";
import { categories } from "@/data/categories";
import { canonicalURL, SITE_NAME } from "./seo";

const SUMMARY =
  "A free, growing collection of browser-based web development tools. All processing happens client-side — files are never uploaded to a server.";

/** Concise llms.txt per the llmstxt.org convention: name, summary, and a linked tool index. */
export function buildLlmsTxt(): string {
  const lines: string[] = [`# ${SITE_NAME}`, "", `> ${SUMMARY}`, ""];

  for (const category of categories) {
    const toolsInCategory = liveTools().filter((t) => t.category === category.id);
    if (toolsInCategory.length === 0) continue;

    lines.push(`## ${category.label}`, "");
    for (const tool of toolsInCategory) {
      lines.push(`- [${tool.title}](${canonicalURL(`/${tool.slug}/`)}): ${tool.shortDescription}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim() + "\n";
}

/** Expanded llms-full.txt: full descriptions, tags, and category context for deeper grounding. */
export function buildLlmsFullTxt(): string {
  const lines: string[] = [`# ${SITE_NAME}`, "", `> ${SUMMARY}`, ""];

  for (const category of categories) {
    const toolsInCategory = liveTools().filter((t) => t.category === category.id);
    if (toolsInCategory.length === 0) continue;

    lines.push(`## ${category.label}`, "", category.description, "");
    for (const tool of toolsInCategory) {
      lines.push(`### ${tool.title}`, "");
      lines.push(`URL: ${canonicalURL(`/${tool.slug}/`)}`);
      lines.push(`Tags: ${tool.tags.join(", ")}`);
      lines.push("", tool.description, "");
    }
  }

  return lines.join("\n").trim() + "\n";
}
