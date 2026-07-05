import { useState } from "react";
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
  onExpandAll: () => void;
  onCollapseAll: () => void;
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
  onExpandAll,
  onCollapseAll,
}: ToolbarProps) {
  const [exportOpen, setExportOpen] = useState(false);

  const categoryOptions: CustomSelectOption[] = [
    { value: "all", label: "All categories" },
    ...categories.map(c => ({ value: c.id, label: c.title })),
  ];

  return (
    <div className="checklist-toolbar">
      <div className="checklist-toolbar__row">
        <label className="toggle">
          <input
            type="checkbox"
            className="toggle__input"
            checked={showIncompleteOnly}
            onChange={e => onShowIncompleteOnlyChange(e.target.checked)}
          />
          <span className="toggle__track" aria-hidden="true">
            <span className="toggle__thumb" />
          </span>
          <span className="toggle__label">Show incomplete</span>
        </label>

        <div className="checklist-toolbar__select">
          <CustomSelect
            id="checklist-category-filter"
            value={categoryFilter}
            options={categoryOptions}
            onChange={onCategoryFilterChange}
          />
        </div>

        <div className="field checklist-toolbar__search">
          <label className="visually-hidden" htmlFor="checklist-search">Search checklist</label>
          <span className="checklist-toolbar__search-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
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

        <div className="checklist-toolbar__spacer" />

        <div className="cluster cluster--sm checklist-toolbar__primary-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={onExpandAll}>
            Expand all
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCollapseAll}>
            Collapse all
          </button>

          <div className="checklist-toolbar__export">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setExportOpen(o => !o)}
              aria-expanded={exportOpen}
              aria-haspopup="menu"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

          <button type="button" className="btn btn--secondary btn--sm" onClick={onReset}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 12a9 9 0 1 1 2.64 6.36" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 20v-5h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Reset
          </button>

          <button type="button" className="btn btn--primary btn--sm" onClick={onMarkAllComplete}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12.5 9 17l11-11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Mark all complete
          </button>
        </div>
      </div>
    </div>
  );
}
