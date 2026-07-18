import { useEffect, useState } from "react";
import { subscribeToBookmarkPrompt } from "@/lib/bookmarkPrompt";

// Design review is done — call sites are wired (see each tool's download/
// export handler). Only shows now when showBookmarkPrompt() fires.
const ALWAYS_VISIBLE_FOR_REVIEW = false;

// Must match the CSS exit animation duration (bookmark-prompt-out) so the
// element unmounts right as the animation finishes, not before or after.
const CLOSE_ANIMATION_MS = 240;

// Mounted once, globally (see BaseLayout.astro). Fire from anywhere via showBookmarkPrompt() in @/lib/bookmarkPrompt.
export function BookmarkPrompt() {
  const [visible, setVisible] = useState(ALWAYS_VISIBLE_FOR_REVIEW);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    return subscribeToBookmarkPrompt(() => {
      setClosing(false);
      setVisible(true);
    });
  }, []);

  function dismiss() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setVisible(false);
      return;
    }
    setClosing(true);
    window.setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, CLOSE_ANIMATION_MS);
  }

  if (!visible) return null;

  return (
    <div
      className={`bookmark-prompt${closing ? " bookmark-prompt--closing" : ""}`}
      role="status"
      aria-live="polite"
    >
      <button type="button" className="bookmark-prompt__close" onClick={dismiss} aria-label="Dismiss">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>

      <span className="bookmark-prompt__icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path
            d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4-7 4V4.5a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <p className="bookmark-prompt__title">Glad I could help!</p>
      <p className="bookmark-prompt__desc">
        Bookmark dev-tools now, so the next tool you need is one click away instead of another search.
      </p>

      <button type="button" className="btn btn--primary bookmark-prompt__action" onClick={dismiss}>
        Got it, thanks!
      </button>

      <p className="bookmark-prompt__hint">
        <kbd>Ctrl</kbd>+<kbd>D</kbd> <span aria-hidden="true">·</span> <kbd>⌘</kbd>+<kbd>D</kbd> on Mac
      </p>
    </div>
  );
}
