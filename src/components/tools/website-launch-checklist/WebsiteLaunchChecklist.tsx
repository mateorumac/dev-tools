import { useEffect, useState } from "react";
import { useLaunchChecklist } from "./useLaunchChecklist";
import { ProgressRing } from "./ProgressRing";
import { CategoryCard } from "./CategoryCard";
import { Toolbar } from "./Toolbar";
import { ToolIconInline } from "./ToolIconInline";

export function WebsiteLaunchChecklist() {
  const {
    visibleCategories,
    overallStats,
    categoryStats,
    pinnedItems,
    checked,
    pinned,
    collapsed,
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
    categories,
  } = useLaunchChecklist();

  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!justCompleted) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;
    setShowConfetti(true);
    const timeout = setTimeout(() => setShowConfetti(false), 1400);
    return () => clearTimeout(timeout);
  }, [justCompleted]);

  const isComplete = overallStats.percent === 100 && overallStats.total > 0;

  return (
    <div className="wlc-root">
      <div className="wlc-hero">
        <span className="wlc-hero__live" aria-label="Status: Live">Live</span>
        <div className="wlc-hero__inner">
          <div className="wlc-hero__icon-wrap">
            <ToolIconInline icon="checklist" size={40} />
          </div>
          <div className="wlc-hero__content">
            <div className="wlc-hero__top-row">
              <span className="wlc-hero__category">Audit</span>
            </div>
            <h1 className="wlc-hero__title">Website Launch Checklist</h1>
            <p className="wlc-hero__desc">
              Check SEO, performance, accessibility, and legal basics before launch.
              Track progress and export your results.
            </p>
            <p className="wlc-hero__privacy">
              <span className="wlc-hero__privacy-icon" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L2 3.5v5C2 12 5 14.5 8 15c3-.5 6-3 6-6.5v-5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M5.5 8l1.8 1.8L10.5 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              Everything runs in your browser. Nothing is uploaded.
            </p>
          </div>
        </div>
      </div>

      <div className="checklist-controls-row">
        <div className="card checklist-progress-card">
          <ProgressRing percent={overallStats.percent} size={92} strokeWidth={8} caption="Overall progress" />
          <div className="checklist-progress-card__stats">
            <p className="checklist-progress-card__stat">
              <span className="checklist-progress-card__dot" />
              <span className="checklist-progress-card__stat-value">{overallStats.total}</span> Total items
            </p>
            <p className="checklist-progress-card__stat checklist-progress-card__stat--success">
              <span className="checklist-progress-card__dot" />
              <span className="checklist-progress-card__stat-value">{overallStats.completed}</span> Completed
            </p>
            <p className="checklist-progress-card__stat checklist-progress-card__stat--warning">
              <span className="checklist-progress-card__dot" />
              <span className="checklist-progress-card__stat-value">{overallStats.total - overallStats.completed}</span> Remaining
            </p>
          </div>
        </div>

        <div className="card">
          <Toolbar
            categories={categories}
            search={search}
            onSearchChange={setSearch}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            showIncompleteOnly={showIncompleteOnly}
            onShowIncompleteOnlyChange={setShowIncompleteOnly}
            onExport={exportAs}
            onReset={reset}
            onMarkAllComplete={markAllComplete}
            onExpandAll={expandAll}
            onCollapseAll={collapseAll}
          />
        </div>
      </div>

      {pinnedItems.length > 0 && (
        <div className="card checklist-pinned">
          <p className="checklist-pinned__label">Pinned</p>
          <div className="checklist-pinned__list">
            {pinnedItems.map(({ item, categoryTitle }) => (
              <label key={item.id} className="checklist-pinned__item">
                <input
                  type="checkbox"
                  checked={Boolean(checked[item.id])}
                  onChange={() => toggleItem(item.id)}
                />
                <span className={checked[item.id] ? "checklist-pinned__item-text checklist-pinned__item-text--checked" : "checklist-pinned__item-text"}>
                  {item.label}
                </span>
                <span className="checklist-pinned__item-category">{categoryTitle}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="stack stack--md" aria-live="polite">
        {visibleCategories.length === 0 ? (
          <div className="empty-state card">
            <p className="empty-state__title">No items match your filters</p>
            <p className="empty-state__message">Try clearing the search or switching the category filter.</p>
          </div>
        ) : (
          visibleCategories.map(category => (
            <CategoryCard
              key={category.id}
              category={category}
              stats={categoryStats[category.id]}
              collapsed={Boolean(collapsed[category.id])}
              checked={checked}
              pinned={pinned}
              onToggleCollapsed={() => toggleCategoryCollapsed(category.id)}
              onToggleItem={toggleItem}
              onTogglePin={togglePin}
            />
          ))
        )}
      </div>

      {isComplete && (
        <div className="card alert alert--success checklist-complete">
          <div>
            <p className="checklist-complete__title">Your website is ready for launch.</p>
            <p className="checklist-complete__message">All {overallStats.total} items checked off. Nice work.</p>
          </div>
        </div>
      )}

      {showConfetti && (
        <div className="checklist-confetti" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="checklist-confetti__piece" style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
      )}
    </div>
  );
}
