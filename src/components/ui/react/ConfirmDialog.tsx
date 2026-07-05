import { useEffect, useRef } from "react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// Reusable confirm/alert modal — replaces window.confirm() with a dialog
// that matches the site's design system. Built on native <dialog> so it
// gets focus trapping and Esc-to-close for free.
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      onCancel={e => {
        e.preventDefault();
        onCancel();
      }}
      onClick={e => {
        if (e.target === dialogRef.current) onCancel();
      }}
    >
      <button type="button" className="confirm-dialog__close" onClick={onCancel} aria-label="Close">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>

      <div className="confirm-dialog__body">
        <div className={`confirm-dialog__icon${danger ? " confirm-dialog__icon--danger" : ""}`} aria-hidden="true">
          {danger ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="m10.29 3.86-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.71-3.14l-8-14a2 2 0 0 0-3.42 0Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
              <path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.32c-.66.27-1.4.9-1.4 1.68v.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              <path d="M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </div>
        <h2 className="confirm-dialog__title">{title}</h2>
        {description && <p className="confirm-dialog__desc">{description}</p>}
      </div>
      <div className="confirm-dialog__actions">
        <button type="button" className="btn btn--secondary confirm-dialog__btn" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn confirm-dialog__btn ${danger ? "btn--danger" : "btn--primary"}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
