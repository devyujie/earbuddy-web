import type { ComponentProps, ComponentType } from "react";

import { createIsland, whenWorthIt } from "@/components/island";
import type { TypingAnimation } from "@/components/magicui/typing-animation";
import { REDUCED_MOTION, useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

type Library = ComponentProps<typeof TypingAnimation>;

function draw(Component: ComponentType<Library>, { phrases }: { phrases: readonly string[] }) {
  const sourceKey = phrases.join("\u0000");
  return (
    <Component
      key={sourceKey}
      as="span"
      words={[...phrases]}
      loop
      typeSpeed={70}
      deleteSpeed={32}
      pauseDelay={2300}
      delay={500}
      className="[&_.animate-blink-cursor]:font-light [&_.animate-blink-cursor]:text-accent-text"
    />
  );
}

// Magic UI names its export; an island takes a module with a default one.
const load = () =>
  import("@/components/magicui/typing-animation").then((module) => ({
    default: module.TypingAnimation,
  }));
/** A sentence that writes itself over and over is motion; with Reduce Motion on, the first one stays still. */
const worthIt = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The typing component, taken up only where it may animate. */
export const loadTypewriter = whenWorthIt(worthIt, load);
const TypeWriter = createIsland(loadTypewriter, draw);

/**
 * The line under the headline: one claim after another, typed and deleted in turn.
 *
 * The first claim is in the page's own HTML, and every claim is there for screen readers. With scripts on
 * the first gives way to the typing, which fills the same line so nothing below it moves.
 */
export function TypedTagline({
  phrases,
  className,
}: {
  phrases: readonly string[];
  className?: string;
}) {
  const still = useMediaQuery(REDUCED_MOTION);

  if (!phrases[0]) return null;

  return (
    <p
      data-still={still || undefined}
      className={cn(
        "mt-4 grid min-h-[1.6em] w-full place-items-center text-center font-medium text-label-2 sm:mt-5",
        "text-[clamp(1.25rem,1.0781rem+0.7vw,1.5rem)] tracking-[-0.014em]",
        className,
      )}
    >
      {/* Each is in the same cell: whichever is showing sets the line, and the other takes no room. */}
      <span className="typed-static [grid-area:1/1]">{phrases[0]}</span>
      {/* What types is for the eye, and changes from moment to moment; the list after it says the same once. */}
      <span aria-hidden="true" className="typed-live [grid-area:1/1]">
        {still ? null : <TypeWriter phrases={phrases} />}
      </span>
      <span className="sr-only [grid-area:1/1]">{phrases.join("; ")}</span>
    </p>
  );
}
