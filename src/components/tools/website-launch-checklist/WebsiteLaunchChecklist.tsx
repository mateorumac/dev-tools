import { useEffect, useState } from "react";
import { tools } from "@/data/tools";
import { ConfirmDialog } from "@/components/ui/react/ConfirmDialog";
import { smoothScrollToElement } from "@/lib/scroll";
import { showToast } from "@/lib/toast";
import confettiIcon from "@/assets/icons/confetti.png";
import { useLaunchChecklist } from "./useLaunchChecklist";
import { ProgressRing } from "./ProgressRing";
import { CategoryCard } from "./CategoryCard";
import { Toolbar } from "./Toolbar";
import { ToolIconInline } from "./ToolIconInline";
import { createConfettiPieces, type ConfettiPiece } from "./confetti";
import { findFirstIncompleteItem } from "./logic";
import { toolHref } from "@/lib/url";

const RELATED_SLUGS = ["color-contrast-checker", "seo-package-generator", "legal-pages-generator"];

const RELATED_ICONS: Record<string, React.ReactNode> = {
  "color-contrast-checker": (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none" />
    </svg>
  ),
  "seo-package-generator": (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.75" />
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  "legal-pages-generator": (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 2h9l5 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M15 2v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  ),
};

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
    categories,
  } = useLaunchChecklist();

  const [confettiPieces, setConfettiPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (!justCompleted) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;
    setConfettiPieces(createConfettiPieces(90));
    const timeout = setTimeout(() => setConfettiPieces([]), 4200);
    return () => clearTimeout(timeout);
  }, [justCompleted]);

  const isComplete = overallStats.percent === 100 && overallStats.total > 0;
  const remaining = overallStats.total - overallStats.completed;

  function handleShowIncomplete() {
    const target = findFirstIncompleteItem(categories, checked);
    setShowIncompleteOnly(true);
    showToast("Now showing incomplete items only.", { variant: "info" });
    if (!target) return;

    const wasCollapsed = Boolean(collapsed[target.category.id]);
    if (wasCollapsed) {
      toggleCategoryCollapsed(target.category.id);
    }

    // Give the category's expand transition (var(--transition-slow)) time to finish
    // before measuring its position, otherwise we'd scroll to where the item *will*
    // be rather than where it ends up.
    const delay = wasCollapsed ? 320 : 60;
    window.setTimeout(() => {
      const el = document.getElementById(`checklist-item-${target.item.id}`);
      if (el) smoothScrollToElement(el);
    }, delay);
  }

  const relatedTools = RELATED_SLUGS
    .map(slug => tools.find(t => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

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
        <div className="card checklist-toolbar-card">
          <Toolbar
            categories={categories}
            search={search}
            onSearchChange={setSearch}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            showIncompleteOnly={showIncompleteOnly}
            onShowIncompleteOnlyChange={setShowIncompleteOnly}
            onExport={exportAs}
            onReset={requestReset}
            onMarkAllComplete={markAllComplete}
          />
        </div>

        <div className="card checklist-progress-card">
          <ProgressRing percent={overallStats.percent} size={132} strokeWidth={10} caption="Overall progress" />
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
      </div>

      {pinnedItems.length > 0 && (
        <div className="card checklist-pinned">
          <p className="checklist-pinned__label">Pinned</p>
          <div className="checklist-pinned__list">
            {pinnedItems.map(({ item, categoryTitle, categoryColor, categoryBg }) => (
              <label key={item.id} className="checklist-pinned__item">
                <input
                  type="checkbox"
                  className="checklist-item__checkbox"
                  checked={Boolean(checked[item.id])}
                  onChange={() => toggleItem(item.id)}
                />
                <span className={checked[item.id] ? "checklist-pinned__item-text checklist-pinned__item-text--checked" : "checklist-pinned__item-text"}>
                  {item.label}
                </span>
                <span
                  className="badge checklist-pinned__item-category"
                  style={{ backgroundColor: categoryBg, color: categoryColor }}
                >
                  {categoryTitle}
                </span>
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

      {isComplete ? (
        <div className="checklist-cta checklist-cta--success">
          <div className="checklist-cta__intro">
            <span
              className="checklist-cta__icon"
              aria-hidden="true"
              style={{
                WebkitMaskImage: `url(${confettiIcon.src})`,
                maskImage: `url(${confettiIcon.src})`,
              }}
            />
            <div>
              <p className="checklist-cta__title">Your website is ready for launch.</p>
              <p className="checklist-cta__desc">All {overallStats.total} items checked off. Nice work.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="checklist-cta">
          <div className="checklist-cta__intro">
            <span
              className="checklist-cta__icon"
              aria-hidden="true"
              style={{
                WebkitMaskImage: `url(${confettiIcon.src})`,
                maskImage: `url(${confettiIcon.src})`,
              }}
            />
            <div>
              <p className="checklist-cta__title">Almost there!</p>
              <p className="checklist-cta__desc">Complete all items to launch with confidence.</p>
            </div>
          </div>

          <div className="checklist-cta__divider" aria-hidden="true" />

          <div className="checklist-cta__status">
            <p className="checklist-cta__status-title">Keep going!</p>
            <p className="checklist-cta__status-desc">{remaining} item{remaining === 1 ? "" : "s"} left to complete.</p>
          </div>

          <button
            type="button"
            className="btn btn--primary checklist-cta__action"
            onClick={handleShowIncomplete}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
            Show incomplete
          </button>
        </div>
      )}

      {confettiPieces.length > 0 && (
        <div className="checklist-confetti" aria-hidden="true">
          {confettiPieces.map(piece => (
            <span
              key={piece.id}
              className={`checklist-confetti__piece checklist-confetti__piece--${piece.shape}`}
              style={{
                left: `${piece.left}%`,
                width: piece.size,
                height: piece.shape === "circle" ? piece.size : piece.size * 1.6,
                backgroundColor: piece.color,
                animationDuration: `${piece.duration}ms`,
                animationDelay: `${piece.delay}ms`,
                "--drift": `${piece.drift}px`,
                "--rotate": `${piece.rotate}deg`,
              } as React.CSSProperties}
            />
          ))}
        </div>
      )}

      {/* ── Feature cards ─────────────────────────────────────────────── */}
      <div className="wlc-features" aria-label="Tool features">
        {[
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            title: "100% private",
            desc: "Your checklist is saved locally in your browser. Nothing is uploaded.",
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
              </svg>
            ),
            title: "12 categories",
            desc: "108 checks covering SEO, performance, and security.",
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                <path d="m10.29 3.86-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.71-3.14l-8-14a2 2 0 0 0-3.42 0Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
              </svg>
            ),
            title: "Critical flags",
            desc: "Launch-blocking items are marked so nothing important slips through.",
          },
          {
            icon: (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 3v12m0 0-4-4m4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
            title: "Export anywhere",
            desc: "Download your results as Markdown, plain text, or JSON.",
          },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="wlc-feature">
            <div className="wlc-feature__icon" aria-hidden="true">{icon}</div>
            <div className="wlc-feature__body">
              <p className="wlc-feature__title">{title}</p>
              <p className="wlc-feature__desc">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="wlc-about-related">
        <div className="wlc-about">
          <h2 className="wlc-section-title">About this tool</h2>
          <p className="wlc-about__body">
            Work through 108 checks across 12 categories, including SEO, performance,
            accessibility, and security, before you launch. Mark launch-blocking items as
            Critical, pin the ones you reference often, and export your results. Everything is
            saved locally in your browser.
          </p>
          <div className="wlc-about__perfect-for">
            <p className="wlc-about__perfect-label">Perfect for</p>
            <div className="wlc-about__tags">
              {["Pre-launch QA", "Agencies", "Freelancers", "Client handoffs"].map(tag => (
                <span key={tag} className="wlc-about__tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="wlc-related">
          <h2 className="wlc-section-title">Related tools</h2>
          <div className="wlc-related-list">
            {relatedTools.map(tool => (
              <a key={tool.slug} href={toolHref(tool.slug)} className="wlc-related-item">
                <span
                  className="wlc-related-icon related-icon"
                  style={{
                    "--tool-color-lt": tool.accent.color,
                    "--tool-color-subtle-lt": tool.accent.subtle,
                    "--tool-color-dt": tool.accent.darkTheme.color,
                    "--tool-color-subtle-dt": tool.accent.darkTheme.subtle,
                  } as React.CSSProperties}
                  aria-hidden="true"
                >
                  {RELATED_ICONS[tool.slug] ?? null}
                </span>
                <div className="wlc-related-content">
                  <span className="wlc-related-name">{tool.title}</span>
                  <span className="wlc-related-desc">{tool.shortDescription}</span>
                </div>
                <svg className="wlc-related-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset the entire checklist?"
        description="This clears all checked and pinned items. This can't be undone."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        danger
        onConfirm={confirmReset}
        onCancel={cancelReset}
      />
    </div>
  );
}
