import { useSyncExternalStore } from "react";

/**
 * Of the sections named, the one being read: the last of them whose top has passed a line a third of the way
 * down the window. `undefined` while what is read is the opening of the page.
 *
 * It is read from the page each time the page moves, and is set by nothing: only when the section being read
 * changes does anything render again.
 */
export function useReadingSection(ids: readonly string[]): string | undefined {
  return useSyncExternalStore(
    (changed) => {
      window.addEventListener("scroll", changed, { passive: true });
      window.addEventListener("resize", changed, { passive: true });
      return () => {
        window.removeEventListener("scroll", changed);
        window.removeEventListener("resize", changed);
      };
    },
    () => {
      const line = window.innerHeight / 3;
      let reading: string | undefined;
      for (const id of ids) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= line) reading = id;
      }
      return reading;
    },
    () => undefined,
  );
}
