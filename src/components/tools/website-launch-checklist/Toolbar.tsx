import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CustomSelect, type CustomSelectOption } from "@/components/ui/react/CustomSelect";
import type { ChecklistCategoryDef, ExportFormat } from "./types";

interface ToolbarProps {
  categories: ChecklistCategoryDef[];
  search: string;
  onSearchChange: (v: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (v: string) => void;
  showIncompleteOnly: boolean;
  onShowIncompleteOnlyChange: (v: boolean) => void;
  onExport: (format: ExportFormat) => void;
  onReset: () => void;
  onMarkAllComplete: () => void;
}

export function Toolbar({
  categories,
  search,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  showIncompleteOnly,
  onShowIncompleteOnlyChange,
  onExport,
  onReset,
  onMarkAllComplete,
}: ToolbarProps) {
  const [exportOpen, setExportOpen] = useState(false);
  const allRef = useRef<HTMLButtonElement>(null);
  const incompleteRef = useRef<HTMLButtonElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  // Set the initial position before first paint (no visible flash, no animation).
  useLayoutEffect(() => {
    const el = showIncompleteOnly ? incompleteRef.current : allRef.current;
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-measure after every toggle in a *post-paint* effect, so the browser
  // actually paints the previous position first — otherwise the CSS
  // transition has no "from" state to animate between.
  useEffect(() => {
    const el = showIncompleteOnly ? incompleteRef.current : allRef.current;
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [showIncompleteOnly]);

  const categoryOptions: CustomSelectOption[] = [
    { value: "all", label: "All categories" },
    ...categories.map(c => ({ value: c.id, label: c.title })),
  ];

  return (
    <div className="checklist-toolbar">
      <div className="field checklist-toolbar__search">
        <label className="visually-hidden" htmlFor="checklist-search">Search checklist</label>
        <span className="checklist-toolbar__search-icon" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </span>
        <input
          id="checklist-search"
          type="search"
          className="checklist-toolbar__search-input"
          placeholder="Search checklist…"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
        />
      </div>

      <div className="checklist-toolbar__groups">
        <div className="checklist-toolbar__group">
          <p className="checklist-toolbar__group-label">Filters</p>
          <div className="checklist-toolbar__group-controls">
            <div className="checklist-toolbar__select">
              <CustomSelect
                id="checklist-category-filter"
                className="custom-select--lg"
                value={categoryFilter}
                options={categoryOptions}
                onChange={onCategoryFilterChange}
              />
            </div>

            <div className="segmented" role="group" aria-label="Completion filter">
              <span
                className="segmented__indicator"
                aria-hidden="true"
                style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }}
              />
              <button
                ref={allRef}
                type="button"
                className={`segmented__option${!showIncompleteOnly ? " segmented__option--active" : ""}`}
                onClick={() => onShowIncompleteOnlyChange(false)}
              >
                All
              </button>
              <button
                ref={incompleteRef}
                type="button"
                className={`segmented__option${showIncompleteOnly ? " segmented__option--active" : ""}`}
                onClick={() => onShowIncompleteOnlyChange(true)}
              >
                Incomplete
              </button>
            </div>
          </div>
        </div>

        <div className="checklist-toolbar__divider" aria-hidden="true" />

        <div className="checklist-toolbar__group">
          <p className="checklist-toolbar__group-label">Utilities</p>
          <div className="checklist-toolbar__group-controls">
            <div className="checklist-toolbar__export">
              <button
                type="button"
                className="btn btn--secondary checklist-toolbar__control-btn"
                onClick={() => setExportOpen(o => !o)}
                aria-expanded={exportOpen}
                aria-haspopup="menu"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 3v12m0 0-4-4m4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Export
              </button>
              {exportOpen && (
                <div className="checklist-toolbar__export-menu" role="menu">
                  {(["md", "txt", "json"] as ExportFormat[]).map(format => (
                    <button
                      key={format}
                      type="button"
                      role="menuitem"
                      className="checklist-toolbar__export-option"
                      onClick={() => {
                        onExport(format);
                        setExportOpen(false);
                      }}
                    >
                      {format.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn btn--secondary checklist-toolbar__control-btn"
              onClick={onReset}
              title="Reset checklist"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 12a9 9 0 1 1 2.64 6.36" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 20v-5h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Reset
            </button>
          </div>
        </div>

        <div className="checklist-toolbar__divider" aria-hidden="true" />

        <div className="checklist-toolbar__group">
          <p className="checklist-toolbar__group-label">Action</p>
          <div className="checklist-toolbar__group-controls">
            <button
              type="button"
              className="btn btn--primary checklist-toolbar__control-btn checklist-toolbar__mark-complete"
              onClick={onMarkAllComplete}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 12.5 9 17l11-11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Mark all complete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
