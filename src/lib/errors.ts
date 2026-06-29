export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

/** Wrap a promise and return a Result instead of throwing */
export async function tryCatch<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    const value = await fn();
    return { ok: true, value };
  } catch (err) {
    const error =
      err instanceof Error ? err.message : "An unexpected error occurred";
    return { ok: false, error };
  }
}

/** Format an unknown thrown value into a user-friendly string */
export function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return "An unexpected error occurred";
}
