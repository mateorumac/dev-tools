import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import type { Tool } from "@/types";
import { toolHref } from "@/lib/url";
import { useHydrationSafeState } from "@/lib/useHydrationSafeState";

interface Props {
  tools: Tool[];
}

const iconPaths: Record<string, string> = {
  image: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Z"/><circle cx="7.5" cy="8" r="1.5" fill="currentColor" stroke="none"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m3 13 4-4 3 3 2-2 4 4"/>`,
  star: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2 9.1 8.26 2 9.27l5 4.87-1.18 6.88L12 17.77l6.18 3.25L17 14.14l5-4.87-7.1-1.01L12 2Z"/>`,
  shield: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2 4 5.5v6C4 16 7.6 19.4 12 21c4.4-1.6 8-5 8-9.5v-6L12 2Z"/>`,
  document: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M14 3v5h5M9 13h6M9 17h4"/>`,
  search: `<circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="m20 20-3.5-3.5"/>`,
  chart: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 3v18h18"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m7 16 4-4 4 4 4-8"/>`,
  bolt: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M13 2 4.09 12.96H11L10 22l9.91-10.96H13L13 2Z"/>`,
  sparkle: `<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 3v2M12 19v2M3 12H5M19 12h2M6.22 6.22l1.42 1.42M16.36 16.36l1.42 1.42M6.22 17.78l1.42-1.42M16.36 7.64l1.42-1.42"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/>`,
};

const categoryLabels: Record<string, string> = {
  images: "Images",
  icons: "Icons & Favicons",
  legal: "Legal",
  seo: "SEO",
  audit: "Audit",
  assets: "Assets",
  ai: "AI",
};

const statusLabels: Record<string, string> = {
  live: "Live",
  beta: "Beta",
  "coming-soon": "Soon",
};

function ToolIconSvg({ icon, size = 16 }: { icon: string; size?: number }) {
  const path = iconPaths[icon] ?? iconPaths.bolt!;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable={false}
      dangerouslySetInnerHTML={{ __html: path }}
    />
  );
}

function searchTools(tools: Tool[], query: string): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const titleExact: Tool[] = [];
  const titleStartsWith: Tool[] = [];
  const titleContains: Tool[] = [];
  const categoryMatch: Tool[] = [];
  const tagMatch: Tool[] = [];
  const descriptionMatch: Tool[] = [];

  for (const tool of tools) {
    const title = tool.title.toLowerCase();
    const desc = tool.shortDescription.toLowerCase();
    const catLabel = (categoryLabels[tool.category] ?? tool.category).toLowerCase();
    const catId = tool.category.toLowerCase();
    const tags = tool.tags.map((t) => t.toLowerCase());

    if (title === q) {
      titleExact.push(tool);
    } else if (title.startsWith(q)) {
      titleStartsWith.push(tool);
    } else if (title.includes(q)) {
      titleContains.push(tool);
    } else if (catLabel.includes(q) || catId.includes(q)) {
      categoryMatch.push(tool);
    } else if (tags.some((t) => t.includes(q))) {
      tagMatch.push(tool);
    } else if (desc.includes(q)) {
      descriptionMatch.push(tool);
    }
  }

  return [
    ...titleExact,
    ...titleStartsWith,
    ...titleContains,
    ...categoryMatch,
    ...tagMatch,
    ...descriptionMatch,
  ];
}

export default function GlobalSearch({ tools }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  // The shortcut listens for Ctrl+K and ⌘K; show the modifier this visitor
  // actually has. Server renders "Ctrl", Apple devices switch after mount.
  const [modKey] = useHydrationSafeState("Ctrl", () =>
    /Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? "⌘" : null
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchTools(tools, query), [tools, query]);
  const showDropdown = open && query.trim().length > 0;

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
  }, []);

  const clearSearch = useCallback(() => {
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  }, []);

  const navigate = useCallback(
    (slug: string) => {
      close();
      window.location.href = toolHref(slug);
    },
    [close]
  );

  useEffect(() => {
    function onKeydown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    }
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
  }, []);

  useEffect(() => {
    function onMousedown(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onMousedown);
    return () => document.removeEventListener("mousedown", onMousedown);
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    setOpen(val.trim().length > 0);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Enter" && results.length > 0) {
      e.preventDefault();
      navigate(results[0]!.slug);
    }
  }

  return (
    <div className="site-header__search" role="search" ref={wrapperRef}>
      <span className="site-header__search-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path
            d="M7 13A6 6 0 1 0 7 1a6 6 0 0 0 0 12ZM14 14l-3-3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <input
        ref={inputRef}
        className="site-header__search-input"
        type="search"
        placeholder="Search tools…"
        aria-label="Search tools"
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        aria-controls={showDropdown ? "search-results" : undefined}
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (query.trim()) setOpen(true);
        }}
      />

      {query ? (
        <button
          className="site-header__search-clear"
          type="button"
          aria-label="Clear search"
          tabIndex={-1}
          onClick={clearSearch}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
            <path
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              d="M1 1l8 8M9 1 1 9"
            />
          </svg>
        </button>
      ) : (
        <div className="site-header__search-kbd" aria-hidden="true">
          <kbd>{modKey}</kbd>
          <kbd>K</kbd>
        </div>
      )}

      {showDropdown && (
        <div
          id="search-results"
          className="search-dropdown"
          role="listbox"
          aria-label="Search results"
        >
          {results.length === 0 ? (
            <div className="search-dropdown__empty">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  d="m20 20-3.5-3.5"
                />
              </svg>
              <span>No tools match your search.</span>
            </div>
          ) : (
            <ul className="search-dropdown__list">
              {results.map((tool) => (
                <li key={tool.id} role="option" aria-selected="false">
                  <button
                    className="search-result"
                    onClick={() => navigate(tool.slug)}
                    type="button"
                  >
                    <span
                      className="search-result__icon"
                      style={
                        {
                          // Separate -lt/-dt property names, resolved into the
                          // theme-aware --tool-color* vars by .search-result__icon
                          // in components.css — see CategoryGrid.tsx for why.
                          "--tool-color-lt": tool.accent.color,
                          "--tool-color-subtle-lt": tool.accent.subtle,
                          "--tool-color-dt": tool.accent.darkTheme.color,
                          "--tool-color-subtle-dt": tool.accent.darkTheme.subtle,
                        } as React.CSSProperties
                      }
                    >
                      <ToolIconSvg icon={tool.icon} size={16} />
                    </span>
                    <span className="search-result__body">
                      <span className="search-result__title">{tool.title}</span>
                      <span className="search-result__meta">
                        <span className="search-result__category">
                          {categoryLabels[tool.category] ?? tool.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="search-result__desc">{tool.shortDescription}</span>
                      </span>
                    </span>
                    <span className={`badge badge--${tool.status} search-result__badge`}>
                      {statusLabels[tool.status] ?? tool.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
