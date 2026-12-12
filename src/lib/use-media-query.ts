import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether a media query holds, kept current as it changes.
 *
 * It reads `false` on the server and in the first render after hydration, whatever the device says: what a
 * page draws is then the same when it is pre-rendered and when it hydrates, and a change follows only if the
 * device differs. Nothing that depends on it may be something a visitor reads a different way in the two.
 *
 * @param query Such as `(prefers-reduced-motion: reduce)`.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    // The server has no device to ask.
    () => false,
  );
}

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const DARK = "(prefers-color-scheme: dark)";
