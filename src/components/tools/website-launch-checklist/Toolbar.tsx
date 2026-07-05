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
        <div className="field checklist-toolbar__search">
          <label className="visually-hidden" htmlFor="checklist-search">Search checklist</label>
          <input
            id="checklist-search"
            type="search"
            className="checklist-toolbar__search-input"
            placeholder="Search checklist…"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
          />
        </div>

        <div className="checklist-toolbar__select">
          <CustomSelect
            id="checklist-category-filter"
            value={categoryFilter}
            options={categoryOptions}
            onChange={onCategoryFilterChange}
          />
        </div>

        <label className="checklist-toolbar__toggle">
          <input
            type="checkbox"
            checked={showIncompleteOnly}
            onChange={e => onShowIncompleteOnlyChange(e.target.checked)}
          />
          Show incomplete only
        </label>
      </div>

      <div className="checklist-toolbar__row checklist-toolbar__row--actions">
        <div className="cluster cluster--sm">
          <button type="button" className="btn btn--ghost btn--sm" onClick={onExpandAll}>
            Expand all
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCollapseAll}>
            Collapse all
          </button>
        </div>

        <div className="cluster cluster--sm checklist-toolbar__primary-actions">
          <div className="checklist-toolbar__export">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setExportOpen(o => !o)}
              aria-expanded={exportOpen}
              aria-haspopup="menu"
            >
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
            Reset
          </button>

          <button type="button" className="btn btn--primary btn--sm" onClick={onMarkAllComplete}>
            Mark all complete
          </button>
        </div>
      </div>
    </div>
  );
}
