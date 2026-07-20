import { useEffect, useMemo, useRef, useState } from "react";
import { storageGet, storageSet } from "@/lib/storage";
import { useHydrationSafeState } from "@/lib/useHydrationSafeState";
import { downloadText } from "@/lib/download";
import { showBookmarkPrompt } from "@/lib/bookmarkPrompt";
import { trackEvent } from "@/lib/analytics";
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

// Used by the explicit "reset" action — clears everything, including which
// categories are collapsed (so all end up expanded, since an empty map means
// nothing is marked collapsed). Distinct from DEFAULT_STATE below, which only
// pre-collapses categories for a first-time visitor.
const EMPTY_STATE: PersistedChecklistState = {
  checked: {},
  pinned: {},
  collapsed: {},
};

// First visit / SSR default: only the first category (General) starts expanded.
// Computed from static CHECKLIST_CATEGORIES data, so it's identical on server and
// client — safe to use as the initial render value.
const DEFAULT_STATE: PersistedChecklistState = (() => {
  const collapsed: Record<string, boolean> = {};
  CHECKLIST_CATEGORIES.forEach((category, index) => {
    collapsed[category.id] = index !== 0;
  });
  return { checked: {}, pinned: {}, collapsed };
})();

function loadPersistedState(): PersistedChecklistState | null {
  const stored = storageGet<PersistedChecklistState>(STORAGE_KEY);
  if (!stored) return null;
  return {
    checked: stored.checked ?? {},
    pinned: stored.pinned ?? {},
    collapsed: stored.collapsed ?? {},
  };
}

export function useLaunchChecklist() {
  const [state, setState] = useHydrationSafeState<PersistedChecklistState>(DEFAULT_STATE, loadPersistedState);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showIncompleteOnly, setShowIncompleteOnly] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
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

  function markAllComplete() {
    setState(prev => {
      const checked: Record<string, boolean> = { ...prev.checked };
      for (const category of CHECKLIST_CATEGORIES) {
        for (const item of category.items) checked[item.id] = true;
      }
      return { ...prev, checked };
    });
  }

  function requestReset() {
    setResetConfirmOpen(true);
  }

  function confirmReset() {
    setState(EMPTY_STATE);
    setResetConfirmOpen(false);
  }

  function cancelReset() {
    setResetConfirmOpen(false);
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
    trackEvent('tool_action', { tool: 'website-launch-checklist', action: 'export', format });
    showBookmarkPrompt();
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
    resetConfirmOpen,
    toggleItem,
    togglePin,
    toggleCategoryCollapsed,
    setSearch,
    setCategoryFilter,
    setShowIncompleteOnly,
    markAllComplete,
    requestReset,
    confirmReset,
    cancelReset,
    exportAs,
  };
}
