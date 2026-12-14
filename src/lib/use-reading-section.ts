import { useEffect, useState } from "react";

import { useAtHome } from "@/lib/use-address";

/**
 * Of the sections named, the one being read: the last of them whose top has crossed a third of the way
 * down the viewport. `undefined` while what is read is the opening of the page.
 *
 * Uses `IntersectionObserver` instead of per-scroll `getBoundingClientRect()` polling, eliminating forced
 * synchronous layout reflows during scrolling.
 */
export function useReadingSection(ids: readonly string[]): string | undefined {
  const atHome = useAtHome();
  const [reading, setReading] = useState<string | undefined>(undefined);
  const key = ids.join("\0");

  useEffect(() => {
    if (!atHome || typeof IntersectionObserver === "undefined") return;
    const list = key ? key.split("\0") : [];
    const elements = list
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const passed = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        const line = window.innerHeight / 3;
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting || entry.boundingClientRect.top <= line) {
            passed.add(id);
          } else {
            passed.delete(id);
          }
        }
        let active: string | undefined;
        for (const id of list) {
          if (passed.has(id)) active = id;
        }
        setReading(active);
      },
      // Trigger as soon as a section crosses the 33% viewport line from top or bottom.
      { rootMargin: "-33% 0px -66% 0px", threshold: 0 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [key, atHome]);

  return atHome ? reading : undefined;
}
