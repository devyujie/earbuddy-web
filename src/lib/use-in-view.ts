import { useEffect, useState, type RefObject } from "react";

/**
 * Whether an element has come into view, as `IntersectionObserver` sees it. With `once`, that is settled the
 * first time it happens and the observer lets go.
 *
 * @param ref The element.
 * @param amount How much of it has to be in view to count, from 0 to 1.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { amount = 0.3, once = true }: { amount?: number; once?: boolean } = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Without the observer there is no knowing; starting is the safer wrong answer than never starting.
    if (typeof IntersectionObserver === "undefined") {
      const soon = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(soon);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setInView(true);
        if (once) observer.disconnect();
      },
      { threshold: amount },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, amount, once]);

  return inView;
}
