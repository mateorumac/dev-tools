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
  image: `<rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" stroke-width="1.75"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/><path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
  cookie: `<path d="M21.5 12.5a9.5 9.5 0 1 1-10-9.95 3.5 3.5 0 0 0 4 3.95 3.5 3.5 0 0 0 3.5 3.5c.9 0 1.75-.34 2.4-.9.07.46.1.93.1 1.4Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="8" cy="14.5" r="1" fill="currentColor"/><circle cx="13" cy="13" r="1" fill="currentColor"/><circle cx="14.5" cy="17" r="1" fill="currentColor"/>`,
  star: `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
  shield: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2 4 5.5v6C4 16 7.6 19.4 12 21c4.4-1.6 8-5 8-9.5v-6L12 2Z"/>`,
  document: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><polyline points="14 2 14 8 20 8" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><polyline points="10 9 9 9 8 9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
  search: `<circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="1.75"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M11 8v6M8 11h6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
  chart: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 3v18h18"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m7 16 4-4 4 4 4-8"/>`,
  bolt: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M13 2 4.09 12.96H11L10 22l9.91-10.96H13L13 2Z"/>`,
  sparkle: `<path d="M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>`,
  checklist: `<path stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="M9 4.5H7a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="3" rx="1" stroke="currentColor" stroke-width="1.75"/><path stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="m9 13.5 2 2 4-4.5"/>`,
  contrast: `<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>`,
  ogimage: `<rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.75"/><circle cx="8" cy="11" r="1.5" fill="currentColor" stroke="none"/><path d="m2 16 5-4 4 3 3-2 6 4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
  mockup: `<rect x="2.5" y="4" width="19" height="16" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M2.5 8.5h19" stroke="currentColor" stroke-width="1.75"/><circle cx="5.5" cy="6.25" r="0.9" fill="currentColor"/><circle cx="8" cy="6.25" r="0.9" fill="currentColor"/><circle cx="10.5" cy="6.25" r="0.9" fill="currentColor"/>`,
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
    <div className="bento-card__row">
      {isLive && (
        <span className="bento-card__arrow" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 11 11 5M6 5h5v5" />
          </svg>
        </span>
      )}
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
      <span className="bento-card__watermark" aria-hidden="true">
        <ToolIconSvg icon={tool.icon} size={280} />
      </span>
      <div className="bento-card__icon">
        <ToolIconSvg icon={tool.icon} size={28} />
      </div>
      {categoryLabel && <p className="bento-card__category">{categoryLabel}</p>}
      <div className="bento-card__body">
        <h3 className="bento-card__title">{tool.title}</h3>
        <p className="bento-card__description">{tool.shortDescription}</p>
      </div>
      <div className="bento-card__footer">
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
  // 3-column layout: the featured card (2×2) leaves one column for the first
  // two cards, then rows of three. Stretch the last card so the final row is
  // never left with a hole: a lone card spans the full row, a pair's second
  // card spans two. (The 2-column breakpoint handles its own orphan in CSS.)
  const lastRowRemainder = rest.length > 2 ? (rest.length - 2) % 3 : 0;
  const lastSpan = lastRowRemainder === 1 ? 3 : lastRowRemainder === 2 ? 2 : 1;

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
  const heading = activeCategory === "all" ? "All tools" : (getCategoryLabel(activeCategory) ?? "Tools");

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
    <>
      <div className="bento-header">
        <h2 className="bento-header__title" id="tools-heading">
          {heading}
          <span className="bento-header__count">
            <span className="visually-hidden">, </span>
            {displayCount}
            <span className="visually-hidden"> tools</span>
          </span>
        </h2>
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
            <div role="listitem" className="bento-grid__item--featured">
              <FeaturedCard tool={featured} categoryLabel={getCategoryLabel(featured.category)} />
            </div>
            {rest.map((tool, i) => {
              const span = i === rest.length - 1 ? lastSpan : 1;
              const wide = span > 1;
              return (
                <div
                  key={tool.id}
                  role="listitem"
                  className={wide ? `bento-grid__item--span${span}` : undefined}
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
    </>
  );
}
