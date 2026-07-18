type Listener = () => void;

const listeners = new Set<Listener>();

/** Fire the bookmark prompt from anywhere in the app. Requires <BookmarkPrompt client:idle /> mounted once (already in BaseLayout). */
export function showBookmarkPrompt(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeToBookmarkPrompt(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
