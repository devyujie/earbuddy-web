import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Single shared IntersectionObserver for every Reveal block on the page. */
let sharedObserver: IntersectionObserver | null = null;

function getRevealObserver(): IntersectionObserver {
  sharedObserver ??= new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        (entry.target as HTMLElement).dataset.reveal = "shown";
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  return sharedObserver;
}

/**
 * Fades a block in the first time it comes into view.
 *
 * A block is only ever hidden after this effect has run and started watching it, so the pre-rendered page,
 * a browser without IntersectionObserver, and a visitor with Reduce Motion on all see everything at once.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  /** Staggers blocks that arrive together, in milliseconds. */
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    element.style.transitionDelay = delay > 0 ? `${delay}ms` : "";
    element.dataset.reveal = "pending";
    const observer = getRevealObserver();
    observer.observe(element);

    return () => {
      observer.unobserve(element);
      delete element.dataset.reveal;
      element.style.transitionDelay = "";
    };
  }, [delay]);

  return (
    <div ref={ref} className={cn("reveal", className)}>
      {children}
    </div>
  );
}
