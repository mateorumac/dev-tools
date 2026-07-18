/** GA4 property shared with the main portfolio — same Measurement ID, same property, no separate dev-tools property. */
export const GA_MEASUREMENT_ID = "G-G54L259QS2";

/** localStorage key holding the visitor's analytics consent decision ("accepted" | "declined"). Shared across the mateorumac.com origin with the portfolio project — same key, same values. */
export const ANALYTICS_CONSENT_KEY = "mateorumac-analytics-consent";

type GtagEventParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function hasAnalyticsConsent(): boolean {
  try {
    return localStorage.getItem(ANALYTICS_CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

/**
 * Fire a GA4 custom event, e.g. `trackEvent('tool_action', { tool: 'image-converter', action: 'download' })`.
 * No-ops silently unless the visitor has accepted analytics consent and gtag has loaded
 * (CookieConsent.astro only loads gtag.js after acceptance), so tool code never needs to check consent itself.
 */
export function trackEvent(name: string, params?: GtagEventParams): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  if (!hasAnalyticsConsent()) return;
  window.gtag("event", name, params);
}
