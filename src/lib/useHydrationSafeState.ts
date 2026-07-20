import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

// State that starts from a value the server can also produce (so hydration matches),
// then adopts a browser-only value (localStorage, URL hash, etc.) once mounted.
//
// Reading browser-only state inside a useState lazy initializer makes the first
// client render diverge from the SSR-rendered HTML (which never had access to that
// state), which is a React hydration-contract violation — it can leave affected
// elements with mismatched attributes or stale event handlers until something else
// forces a re-render. `load` runs only after mount, never during the render used
// for hydration, so the first client render always matches the server exactly.
//
// `load` returning `null` means "nothing to adopt" (e.g. no URL hash present) and
// leaves `defaultValue` in place.
export function useHydrationSafeState<T>(
  defaultValue: T,
  load: () => T | null,
): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(defaultValue);

  useEffect(() => {
    const loaded = load();
    if (loaded !== null) setState(loaded);
    // `load` is expected to be a stable/inline function evaluated once on mount —
    // intentionally not a dependency, matching the useWorker `factory` convention.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [state, setState];
}
