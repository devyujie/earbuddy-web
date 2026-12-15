import { useEffect, useState, type RefObject } from "react";

/**
 * Whether an element is currently in view, as `IntersectionObserver` sees it. With `once`, that is settled
 * the first time it enters and the observer lets go; with `once: false`, it tracks both entering and leaving
 * so off-screen animations can pause and save main-thread work.
 */
export function useInView(
  ref: RefObject<Element | null>,
  {
    amount = 0.3,
    once = true,
    initial = false,
  }: { amount?: number; once?: boolean; initial?: boolean } = {},
): boolean {
  const [inView, setInView] = useState(initial);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const soon = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(soon);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (once) {
          if (!visible) return;
          setInView(true);
          observer.disconnect();
        } else {
          setInView(visible);
        }
      },
      { threshold: amount },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, amount, once]);

  return inView;
}
