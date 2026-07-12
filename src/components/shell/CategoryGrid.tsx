import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import type { Tool } from "@/types";
import type { Category } from "@/data/categories";
import { toolHref } from "@/lib/url";

interface Props {
  tools: Tool[];
  categories: Category[];
}

const LEAVE_MS = 180;

const iconPaths: Record<string, string> = {
  image: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7Z"/><circle cx="9.5" cy="10" r="1.5" fill="currentColor" stroke="none"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m5 15 4-4 3 3 2-2 4 4"/>`,
  star: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2 9.1 8.26 2 9.27l5 4.87-1.18 6.88L12 17.77l6.18 3.25L17 14.14l5-4.87-7.1-1.01L12 2Z"/>`,
  shield: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2 4 5.5v6C4 16 7.6 19.4 12 21c4.4-1.6 8-5 8-9.5v-6L12 2Z"/>`,
  document: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M14 3v5h5M9 13h6M9 17h4"/>`,
  search: `<circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="m20 20-3.5-3.5"/>`,
  chart: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 3v18h18"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m7 16 4-4 4 4 4-8"/>`,
  bolt: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M13 2 4.09 12.96H11L10 22l9.91-10.96H13L13 2Z"/>`,
  sparkle: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 3v2M12 19v2M3 12H5M19 12h2M6.22 6.22l1.42 1.42M16.36 16.36l1.42 1.42M6.22 17.78l1.42-1.42M16.36 7.64l1.42-1.42"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/>`,
  checklist: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9.5 1.5h5v3h-5z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m8.5 11 1.2 1.2L11.5 10M8.5 16l1.2 1.2 1.8-2"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M13.5 11.5h3M13.5 16.5h3"/>`,
  contrast: `<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path fill="currentColor" stroke="none" d="M12 3a9 9 0 0 1 0 18Z"/>`,
  ogimage: `<rect x="2" y="4" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="10" r="1.5" fill="currentColor" stroke="none"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m2 15 5-4 4 3 3-2 6 4"/>`,
};

const statusLabels: Record<string, string> = {
  live: "Live",
  beta: "Beta",
  "coming-soon": "Soon",
};

function ToolIconSvg({ icon, size }: { icon: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: iconPaths[icon] ?? iconPaths.bolt! }}
    />
  );
}

// Light/dark values are set on separate custom-property names (not
// --tool-color itself) because inline styles always win over stylesheet
// rules for the SAME property — the theme-aware --tool-color* vars actually
// consumed by .bento-card are resolved from these in components.css, where
// a :root[data-theme="dark"] selector can out-specificity the light default.
function accentVars(tool: Tool): React.CSSProperties {
  return {
    "--tool-color-lt": tool.accent.color,
    "--tool-color-subtle-lt": tool.accent.subtle,
    "--tool-color-muted-lt": tool.accent.muted,
    "--tool-color-dark-lt": tool.accent.dark,
    "--tool-color-dt": tool.accent.darkTheme.color,
    "--tool-color-subtle-dt": tool.accent.darkTheme.subtle,
    "--tool-color-muted-dt": tool.accent.darkTheme.muted,
    "--tool-color-dark-dt": tool.accent.darkTheme.dark,
  } as React.CSSProperties;
}

function StandardCard({
  tool,
  categoryLabel,
  wide = false,
}: {
  tool: Tool;
  categoryLabel: string | undefined;
  wide?: boolean;
}) {
  const isLive = tool.status === "live" || tool.status === "beta";
  const cls = ["bento-card", "bento-card--standard", wide ? "bento-card--wide" : ""]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      <div className="bento-card__row">
        <div className="bento-card__icon">
          <ToolIconSvg icon={tool.icon} size={20} />
        </div>
        <div className="bento-card__meta">
          {categoryLabel && (
            <p className="bento-card__category bento-card__category--sm">{categoryLabel}</p>
          )}
          <h3 className="bento-card__title">{tool.title}</h3>
          <p className="bento-card__description">{tool.shortDescription}</p>
        </div>
      </div>
      <div className="bento-card__footer">
        <span className={`badge badge--${tool.status}`}>{statusLabels[tool.status]}</span>
      </div>
    </>
  );

  if (isLive) {
    return (
      <a
        href={toolHref(tool.slug)}
        className={cls}
        style={accentVars(tool)}
        aria-label={`${tool.title} — open tool`}
      >
        {inner}
      </a>
    );
  }
  return (
    <div className={cls} style={accentVars(tool)} aria-label={`${tool.title} — coming soon`}>
      {inner}
    </div>
  );
}

function FeaturedCard({ tool, categoryLabel }: { tool: Tool; categoryLabel: string | undefined }) {
  return (
    <a
      href={toolHref(tool.slug)}
      className="bento-card bento-card--featured"
      style={accentVars(tool)}
      aria-label={`${tool.title} — open tool`}
    >
      <div className="bento-card__icon">
        <ToolIconSvg icon={tool.icon} size={28} />
      </div>
      {categoryLabel && <p className="bento-card__category">{categoryLabel}</p>}
      <div className="bento-card__body">
        <h3 className="bento-card__title">{tool.title}</h3>
        <p className="bento-card__description">{tool.shortDescription}</p>
      </div>
      <div className="bento-card__footer">
        <span className={`badge badge--${tool.status}`}>{statusLabels[tool.status]}</span>
        <span className="bento-card__cta" aria-hidden="true">
          Open tool
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 8h10M9 4l4 4-4 4"
            />
          </svg>
        </span>
      </div>
    </a>
  );
}

// ---- Main island ---------------------------------------------------

export default function CategoryGrid({ tools, categories }: Props) {
  // activeCategory: which pill is highlighted (updates immediately on click)
  const [activeCategory, setActiveCategory] = useState("all");
  // renderedCategory: what's actually displayed (delayed when crossing "all" boundary)
  const [renderedCategory, setRenderedCategory] = useState("all");
  // isLeaving: exit animation is playing; content is still the OLD view
  const [isLeaving, setIsLeaving] = useState(false);
  // animKey: increments on every content swap to force wrapper remount → enter animation
  const [animKey, setAnimKey] = useState(0);

  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  // "All" layout data
  const featured = useMemo(
    () =>
      tools.find((t) => t.featured && t.status === "live") ??
      tools.find((t) => t.status === "live") ??
      tools[0]!,
    [tools]
  );
  const rest = useMemo(() => tools.filter((t) => t.id !== featured.id), [tools, featured]);
  const lastIsWide = rest.length >= 3 && (rest.length - 2) % 3 === 2;

  // Tools for the rendered (possibly lagging) category
  const filteredTools = useMemo(
    () => tools.filter((t) => t.category === renderedCategory),
    [tools, renderedCategory]
  );

  // Count shown in the pill bar reflects the active (immediate) selection
  const activeCategoryTools = useMemo(
    () => tools.filter((t) => t.category === activeCategory),
    [tools, activeCategory]
  );
  const displayCount = activeCategory === "all" ? tools.length : activeCategoryTools.length;

  const getCategoryLabel = (id: string) => categories.find((c) => c.id === id)?.label;

  const handleCategoryChange = useCallback(
    (next: string) => {
      if (next === activeCategory) return;
      setActiveCategory(next);

      // Only animate the exit when crossing the "all" ↔ specific-category boundary.
      // Filtered → filtered keeps the current instant-swap + enter-only behaviour.
      const crossesBoundary = renderedCategory === "all" || next === "all";

      if (crossesBoundary) {
        clearTimeout(leaveTimer.current);
        setIsLeaving(true);
        leaveTimer.current = setTimeout(() => {
          setRenderedCategory(next);
          setAnimKey((k) => k + 1);
          setIsLeaving(false);
        }, LEAVE_MS);
      } else {
        setRenderedCategory(next);
        setAnimKey((k) => k + 1);
      }
    },
    [activeCategory, renderedCategory]
  );

  return (
    <section aria-label="Tools">
      <p className="bento-section-label">Categories</p>

      <div className="bento-header">
        <nav className="category-filter" aria-label="Filter by category">
          <button
            type="button"
            className={`category-filter__btn${activeCategory === "all" ? " category-filter__btn--active" : ""}`}
            aria-pressed={activeCategory === "all"}
            onClick={() => handleCategoryChange("all")}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`category-filter__btn${activeCategory === cat.id ? " category-filter__btn--active" : ""}`}
              aria-pressed={activeCategory === cat.id}
              onClick={() => handleCategoryChange(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </nav>
        <span className="bento-header__count" aria-label={`${displayCount} tools`}>
          {displayCount} tools
        </span>
      </div>

      {/*
        Wrapper is keyed by animKey so it remounts (and replays the enter animation)
        on every content swap. During exit, --leaving overrides the animation to the
        leave keyframes. Pointer events are disabled while leaving so rapid clicks
        don't jump content before the exit finishes.
      */}
      <div
        key={animKey}
        className={`grid-content${isLeaving ? " grid-content--leaving" : ""}`}
      >
        {renderedCategory === "all" ? (
          // Exact bento layout — identical to the original BentoGrid.astro output
          <div className="bento-grid" role="list">
            <div role="listitem" style={{ gridColumn: "span 2", gridRow: "span 2" }}>
              <FeaturedCard tool={featured} categoryLabel={getCategoryLabel(featured.category)} />
            </div>
            {rest.map((tool, i) => {
              const wide = i === rest.length - 1 && lastIsWide;
              return (
                <div
                  key={tool.id}
                  role="listitem"
                  style={wide ? { gridColumn: "span 2" } : undefined}
                >
                  <StandardCard
                    tool={tool}
                    categoryLabel={getCategoryLabel(tool.category)}
                    wide={wide}
                  />
                </div>
              );
            })}
          </div>
        ) : filteredTools.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-state__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <p className="empty-state__title">No tools yet</p>
            <p className="empty-state__message">
              This category doesn&apos;t have any tools yet — check back soon.
            </p>
          </div>
        ) : (
          <div className="bento-grid bento-grid--filtered" role="list">
            {filteredTools.map((tool) => (
              <div key={tool.id} role="listitem">
                <StandardCard tool={tool} categoryLabel={getCategoryLabel(tool.category)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
