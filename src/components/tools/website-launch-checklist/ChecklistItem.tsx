import pinIcon from "@/assets/icons/pin.png";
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
    <div id={`checklist-item-${item.id}`} className={`checklist-item${checked ? " checklist-item--checked" : ""}`}>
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
        <span
          className="checklist-item__pin-icon"
          aria-hidden="true"
          style={{
            WebkitMaskImage: `url(${pinIcon.src})`,
            maskImage: `url(${pinIcon.src})`,
          }}
        />
      </button>
    </div>
  );
}
