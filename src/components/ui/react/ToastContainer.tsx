import { useEffect, useState } from "react";
import { subscribeToToasts, type ToastEntry } from "@/lib/toast";

// Must match the CSS exit animation duration (toast-out) so the toast
// unmounts right as the animation finishes, not before or after.
const CLOSE_ANIMATION_MS = 220;

const ICONS: Record<ToastEntry["variant"], React.ReactNode> = {
  info: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  success: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="m8.5 12.5 2.5 2.5 5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  warning: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="m10.29 3.86-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.71-3.14l-8-14a2 2 0 0 0-3.42 0Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  ),
  danger: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
};

// Mounted once, globally (see BaseLayout.astro). Fire toasts from anywhere via showToast() in @/lib/toast.
export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const [closingIds, setClosingIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    return subscribeToToasts(toast => {
      setToasts(prev => [...prev, toast]);
      window.setTimeout(() => dismiss(toast.id), toast.duration);
    });
  }, []);

  function dismiss(id: number) {
    if (closingIds.has(id)) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setToasts(prev => prev.filter(t => t.id !== id));
      return;
    }

    setClosingIds(prev => new Set(prev).add(id));
    window.setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
      setClosingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, CLOSE_ANIMATION_MS);
  }

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="region" aria-label="Notifications">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`toast toast--${toast.variant}${closingIds.has(toast.id) ? " toast--closing" : ""}`}
          role="status"
          aria-live="polite"
        >
          <span className="toast__icon" aria-hidden="true">{ICONS[toast.variant]}</span>
          <span className="toast__message">{toast.message}</span>
          <button type="button" className="toast__dismiss" onClick={() => dismiss(toast.id)} aria-label="Dismiss">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
