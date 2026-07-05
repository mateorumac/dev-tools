import type { ChecklistCategoryDef, ChecklistItemDef } from "./types";

export interface CategoryStats {
  completed: number;
  total: number;
  percent: number;
}

function percentOf(completed: number, total: number): number {
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}

export function computeCategoryStats(
  category: ChecklistCategoryDef,
  checked: Record<string, boolean>,
): CategoryStats {
  const total = category.items.length;
  const completed = category.items.filter(item => checked[item.id]).length;
  return { completed, total, percent: percentOf(completed, total) };
}

export function computeOverallStats(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): CategoryStats {
  let completed = 0;
  let total = 0;
  for (const category of categories) {
    total += category.items.length;
    completed += category.items.filter(item => checked[item.id]).length;
  }
  return { completed, total, percent: percentOf(completed, total) };
}

export interface FirstIncompleteResult {
  category: ChecklistCategoryDef;
  item: ChecklistItemDef;
}

export function findFirstIncompleteItem(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): FirstIncompleteResult | null {
  for (const category of categories) {
    for (const item of category.items) {
      if (!checked[item.id]) return { category, item };
    }
  }
  return null;
}

export function itemMatchesSearch(item: ChecklistItemDef, query: string): boolean {
  if (!query.trim()) return true;
  const needle = query.trim().toLowerCase();
  return (
    item.label.toLowerCase().includes(needle) ||
    (item.helper?.toLowerCase().includes(needle) ?? false)
  );
}

export interface FilterOptions {
  search: string;
  categoryFilter: string; // category id, or "all"
  showIncompleteOnly: boolean;
  checked: Record<string, boolean>;
}

export function filterCategories(
  categories: ChecklistCategoryDef[],
  opts: FilterOptions,
): ChecklistCategoryDef[] {
  const { search, categoryFilter, showIncompleteOnly, checked } = opts;

  return categories
    .filter(category => categoryFilter === "all" || category.id === categoryFilter)
    .map(category => ({
      ...category,
      items: category.items.filter(item => {
        if (!itemMatchesSearch(item, search)) return false;
        if (showIncompleteOnly && checked[item.id]) return false;
        return true;
      }),
    }))
    .filter(category => category.items.length > 0);
}

export interface PinnedEntry {
  item: ChecklistItemDef;
  categoryTitle: string;
  categoryColor: string;
  categoryBg: string;
}

export function getPinnedItems(
  categories: ChecklistCategoryDef[],
  pinned: Record<string, boolean>,
): PinnedEntry[] {
  const entries: PinnedEntry[] = [];
  for (const category of categories) {
    for (const item of category.items) {
      if (pinned[item.id]) {
        entries.push({
          item,
          categoryTitle: category.title,
          categoryColor: category.iconColor,
          categoryBg: category.iconBg,
        });
      }
    }
  }
  return entries;
}

export function toMarkdown(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): string {
  const overall = computeOverallStats(categories, checked);
  const lines: string[] = [
    "# Website Launch Checklist",
    "",
    `Overall progress: ${overall.completed}/${overall.total} (${overall.percent}%)`,
    "",
  ];

  for (const category of categories) {
    const stats = computeCategoryStats(category, checked);
    lines.push(`## ${category.title} (${stats.completed}/${stats.total})`, "");
    for (const item of category.items) {
      const box = checked[item.id] ? "[x]" : "[ ]";
      const critical = item.critical ? " **Critical**" : "";
      const helper = item.helper ? ` — ${item.helper}` : "";
      lines.push(`- ${box} ${item.label}${critical}${helper}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function toPlainText(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): string {
  const overall = computeOverallStats(categories, checked);
  const lines: string[] = [
    "WEBSITE LAUNCH CHECKLIST",
    `Overall progress: ${overall.completed}/${overall.total} (${overall.percent}%)`,
    "",
  ];

  for (const category of categories) {
    const stats = computeCategoryStats(category, checked);
    lines.push(`${category.title.toUpperCase()} (${stats.completed}/${stats.total})`);
    for (const item of category.items) {
      const box = checked[item.id] ? "[x]" : "[ ]";
      const critical = item.critical ? " (Critical)" : "";
      lines.push(`  ${box} ${item.label}${critical}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function toJson(
  categories: ChecklistCategoryDef[],
  checked: Record<string, boolean>,
): string {
  const overall = computeOverallStats(categories, checked);
  const payload = {
    generatedAt: new Date().toISOString(),
    overallPercent: overall.percent,
    overallCompleted: overall.completed,
    overallTotal: overall.total,
    categories: categories.map(category => {
      const stats = computeCategoryStats(category, checked);
      return {
        id: category.id,
        title: category.title,
        percent: stats.percent,
        items: category.items.map(item => ({
          id: item.id,
          label: item.label,
          critical: Boolean(item.critical),
          checked: Boolean(checked[item.id]),
        })),
      };
    }),
  };
  return JSON.stringify(payload, null, 2);
}
