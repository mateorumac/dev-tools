import { ToolIconInline } from "./ToolIconInline";
import { ChecklistItem } from "./ChecklistItem";
import type { ChecklistCategoryDef } from "./types";
import type { CategoryStats } from "./logic";

interface CategoryCardProps {
  category: ChecklistCategoryDef;
  stats: CategoryStats;
  collapsed: boolean;
  checked: Record<string, boolean>;
  pinned: Record<string, boolean>;
  onToggleCollapsed: () => void;
  onToggleItem: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export function CategoryCard({
  category,
  stats,
  collapsed,
  checked,
  pinned,
  onToggleCollapsed,
  onToggleItem,
  onTogglePin,
}: CategoryCardProps) {
  const bodyId = `category-body-${category.id}`;

  return (
    <div className="card checklist-category">
      <button
        type="button"
        className="checklist-category__header"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        aria-controls={bodyId}
      >
        <span
          className="checklist-category__icon"
          style={{
            "--cat-color-lt": category.iconColor,
            "--cat-bg-lt": category.iconBg,
            "--cat-color-dt": category.iconColorDark,
          } as React.CSSProperties}
        >
          <ToolIconInline icon={category.icon} size={20} />
        </span>
        <span className="checklist-category__meta">
          <span className="checklist-category__title">{category.title}</span>
          <span className="checklist-category__description">{category.description}</span>
        </span>
        <span className="checklist-category__progress">
          {stats.completed} / {stats.total}
        </span>
        <span className="badge badge--primary checklist-category__percent">{stats.percent}%</span>
        <svg
          className={`checklist-category__chevron${collapsed ? "" : " checklist-category__chevron--open"}`}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div id={bodyId} className={`checklist-category__body-wrap${collapsed ? "" : " checklist-category__body-wrap--open"}`}>
        <div className="checklist-category__body">
          <div className="checklist-category__items">
            {category.items.map(item => (
              <ChecklistItem
                key={item.id}
                item={item}
                checked={Boolean(checked[item.id])}
                pinned={Boolean(pinned[item.id])}
                onToggle={() => onToggleItem(item.id)}
                onTogglePin={() => onTogglePin(item.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
