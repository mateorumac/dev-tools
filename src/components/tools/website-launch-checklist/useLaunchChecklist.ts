import { useEffect, useMemo, useRef, useState } from "react";
import { storageGet, storageSet } from "@/lib/storage";
import { downloadText } from "@/lib/download";
import { CHECKLIST_CATEGORIES } from "./checklistData";
import {
  computeCategoryStats,
  computeOverallStats,
  filterCategories,
  getPinnedItems,
  toJson,
  toMarkdown,
  toPlainText,
  type CategoryStats,
  type PinnedEntry,
} from "./logic";
import type { ExportFormat, PersistedChecklistState } from "./types";

const STORAGE_KEY = "website-launch-checklist";

const EMPTY_STATE: PersistedChecklistState = {
  checked: {},
  pinned: {},
  collapsed: {},
};

function loadInitialState(): PersistedChecklistState {
  const stored = storageGet<PersistedChecklistState>(STORAGE_KEY);
  if (!stored) {
    // First visit: only the first category (General) starts expanded.
    const collapsed: Record<string, boolean> = {};
    CHECKLIST_CATEGORIES.forEach((category, index) => {
      collapsed[category.id] = index !== 0;
    });
    return { checked: {}, pinned: {}, collapsed };
  }
  return {
    checked: stored.checked ?? {},
    pinned: stored.pinned ?? {},
    collapsed: stored.collapsed ?? {},
  };
}

export function useLaunchChecklist() {
  const [state, setState] = useState<PersistedChecklistState>(loadInitialState);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showIncompleteOnly, setShowIncompleteOnly] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const wasCompleteRef = useRef(false);

  useEffect(() => {
    storageSet(STORAGE_KEY, state);
  }, [state]);

  const overallStats = useMemo(
    () => computeOverallStats(CHECKLIST_CATEGORIES, state.checked),
    [state.checked],
  );

  useEffect(() => {
    const isComplete = overallStats.percent === 100 && overallStats.total > 0;
    if (isComplete && !wasCompleteRef.current) {
      setJustCompleted(true);
    } else if (!isComplete) {
      setJustCompleted(false);
    }
    wasCompleteRef.current = isComplete;
  }, [overallStats.percent, overallStats.total]);

  const categoryStats = useMemo(() => {
    const result: Record<string, CategoryStats> = {};
    for (const category of CHECKLIST_CATEGORIES) {
      result[category.id] = computeCategoryStats(category, state.checked);
    }
    return result;
  }, [state.checked]);

  const visibleCategories = useMemo(
    () =>
      filterCategories(CHECKLIST_CATEGORIES, {
        search,
        categoryFilter,
        showIncompleteOnly,
        checked: state.checked,
      }),
    [search, categoryFilter, showIncompleteOnly, state.checked],
  );

  const pinnedItems: PinnedEntry[] = useMemo(
    () => getPinnedItems(CHECKLIST_CATEGORIES, state.pinned),
    [state.pinned],
  );

  function toggleItem(id: string) {
    setState(prev => ({
      ...prev,
      checked: { ...prev.checked, [id]: !prev.checked[id] },
    }));
  }

  function togglePin(id: string) {
    setState(prev => ({
      ...prev,
      pinned: { ...prev.pinned, [id]: !prev.pinned[id] },
    }));
  }

  function toggleCategoryCollapsed(id: string) {
    setState(prev => ({
      ...prev,
      collapsed: { ...prev.collapsed, [id]: !prev.collapsed[id] },
    }));
  }

  function expandAll() {
    setState(prev => {
      const collapsed: Record<string, boolean> = {};
      for (const category of CHECKLIST_CATEGORIES) collapsed[category.id] = false;
      return { ...prev, collapsed };
    });
  }

  function collapseAll() {
    setState(prev => {
      const collapsed: Record<string, boolean> = {};
      for (const category of CHECKLIST_CATEGORIES) collapsed[category.id] = true;
      return { ...prev, collapsed };
    });
  }

  function markAllComplete() {
    setState(prev => {
      const checked: Record<string, boolean> = { ...prev.checked };
      for (const category of CHECKLIST_CATEGORIES) {
        for (const item of category.items) checked[item.id] = true;
      }
      return { ...prev, checked };
    });
  }

  function reset() {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Reset the entire checklist? This clears all checked and pinned items.")
    ) {
      return;
    }
    setState(EMPTY_STATE);
  }

  function exportAs(format: ExportFormat) {
    const timestamp = new Date().toISOString().slice(0, 10);
    if (format === "md") {
      downloadText(
        toMarkdown(CHECKLIST_CATEGORIES, state.checked),
        `website-launch-checklist-${timestamp}.md`,
        "text/markdown",
      );
    } else if (format === "txt") {
      downloadText(
        toPlainText(CHECKLIST_CATEGORIES, state.checked),
        `website-launch-checklist-${timestamp}.txt`,
        "text/plain",
      );
    } else {
      downloadText(
        toJson(CHECKLIST_CATEGORIES, state.checked),
        `website-launch-checklist-${timestamp}.json`,
        "application/json",
      );
    }
  }

  return {
    categories: CHECKLIST_CATEGORIES,
    visibleCategories,
    overallStats,
    categoryStats,
    pinnedItems,
    checked: state.checked,
    pinned: state.pinned,
    collapsed: state.collapsed,
    search,
    categoryFilter,
    showIncompleteOnly,
    justCompleted,
    toggleItem,
    togglePin,
    toggleCategoryCollapsed,
    expandAll,
    collapseAll,
    setSearch,
    setCategoryFilter,
    setShowIncompleteOnly,
    markAllComplete,
    reset,
    exportAs,
  };
}
