function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** Smoothly scroll the page so `el` is positioned `offset` px below the viewport top.
 *  Uses a fixed duration (not the browser's distance-scaled native smooth scroll) so the
 *  pace stays consistent regardless of how far away the target is. Jumps instantly under
 *  prefers-reduced-motion. */
export function smoothScrollToElement(el: HTMLElement, duration = 650, offset = 88): void {
  if (typeof window === "undefined") return;

  const targetY = el.getBoundingClientRect().top + window.scrollY - offset;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, targetY);
    return;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  const startTime = performance.now();

  function step(now: number) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    window.scrollTo(0, startY + distance * easeInOutQuad(t));
    if (t < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}
