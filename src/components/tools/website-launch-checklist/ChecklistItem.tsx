import type { ChecklistItemDef } from "./types";

interface ChecklistItemProps {
  item: ChecklistItemDef;
  checked: boolean;
  pinned: boolean;
  onToggle: () => void;
  onTogglePin: () => void;
}

export function ChecklistItem({ item, checked, pinned, onToggle, onTogglePin }: ChecklistItemProps) {
  return (
    <div className={`checklist-item${checked ? " checklist-item--checked" : ""}`}>
      <label className="checklist-item__label">
        <input
          type="checkbox"
          className="checklist-item__checkbox"
          checked={checked}
          onChange={onToggle}
        />
        <span className="checklist-item__text">
          <span className="checklist-item__title-row">
            <span className="checklist-item__title">{item.label}</span>
            {item.critical && <span className="badge badge--danger checklist-item__critical">Critical</span>}
          </span>
          {item.helper && <span className="checklist-item__helper">{item.helper}</span>}
        </span>
      </label>
      <button
        type="button"
        className={`checklist-item__pin${pinned ? " checklist-item__pin--active" : ""}`}
        onClick={onTogglePin}
        aria-pressed={pinned}
        aria-label={pinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
        title={pinned ? "Unpin" : "Pin"}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill={pinned ? "currentColor" : "none"} aria-hidden="true">
          <path stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M12 2v8.5L17 15l-5 1v6l-5-6-5-1 5-4.5V2Z" />
        </svg>
      </button>
    </div>
  );
}
