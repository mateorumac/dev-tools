export type ToastVariant = "info" | "success" | "warning" | "danger";

export interface ToastOptions {
  variant?: ToastVariant;
  duration?: number;
}

export interface ToastEntry {
  id: number;
  message: string;
  variant: ToastVariant;
  duration: number;
}

type Listener = (toast: ToastEntry) => void;

let nextId = 1;
const listeners = new Set<Listener>();

/** Fire a toast from anywhere in the app. Requires <ToastContainer client:idle /> mounted once (already in BaseLayout). */
export function showToast(message: string, options: ToastOptions = {}): void {
  const toast: ToastEntry = {
    id: nextId++,
    message,
    variant: options.variant ?? "info",
    duration: options.duration ?? 4000,
  };
  listeners.forEach(listener => listener(toast));
}

export function subscribeToToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
