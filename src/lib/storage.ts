const NAMESPACE = "dev-tools";

function key(name: string): string {
  return `${NAMESPACE}:${name}`;
}

/** Read a typed value from localStorage. Returns null if missing, unreadable, or SSR. */
export function storageGet<T>(name: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key(name));
    return raw !== null ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Write a value to localStorage. No-op in SSR. */
export function storageSet<T>(name: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key(name), JSON.stringify(value));
  } catch {
    // Storage quota exceeded — ignore
  }
}

/** Remove a value from localStorage. No-op in SSR. */
export function storageRemove(name: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(key(name));
  } catch {
    // Ignore
  }
}
