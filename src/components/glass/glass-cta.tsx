import type { ComponentType, ReactNode } from "react";

import { createIsland, whenReached } from "@/components/island";
import type { GlassButtonProps } from "@/components/liquid-glass/glass-button";

export interface GlassCtaProps {
  href: string;
  /** `tinted` takes its colour from `tint` and floats over any background; `clear` is for visually rich ones. */
  material: NonNullable<GlassButtonProps["material"]>;
  size: NonNullable<GlassButtonProps["size"]>;
  /** The `bg-*`/`text-*` classes that colour the button: the look before the glass draws, and its tint after. */
  tint: string;
  icon?: ReactNode;
  children: ReactNode;
}

function draw(GlassButton: ComponentType<GlassButtonProps>, props: GlassCtaProps) {
  return (
    <GlassButton asChild material={props.material} size={props.size} className={props.tint}>
      <a href={props.href}>
        {props.icon}
        {props.children}
      </a>
    </GlassButton>
  );
}

const load = () => import("@/components/liquid-glass/glass-button");

/** WebGL2 to draw with, and no wish for less transparency. Anywhere else the markup keeps the look it has. */
function worthIt(): boolean {
  if (typeof document === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return false;

  // WebGL2 without a major performance caveat: ask for it with `failIfMajorPerformanceCaveat`, which hands
  // back nothing on a machine that would draw it in software. There, the first frames of glass cost whole
  // seconds of the main thread, and the look that is already on the page is the better one to keep.
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!context) return false;
  // The context was asked about, not used: give it back.
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

/**
 * The glass library: taken up by the browsers that can show it, when the visitor reaches for the page. The
 * buttons are complete without it, and someone who only reads never downloads it.
 */
export const loadGlass = whenReached(worthIt, load);

/** A call to action in Liquid Glass. */
export const GlassCta = createIsland(loadGlass, draw);

/** `cta-sheen`: the light a glass catches along its edges, drawn in CSS until the glass itself draws it. */

/** The primary action's colour: the accent, as a filled glass. */
export const ACCENT_TINT = "cta-sheen bg-accent-fill text-white";

/** A glass that stands out over a coloured background: white, with the dark label. */
export const ON_COLOR_TINT = "cta-sheen bg-white text-[#1d1d1f]";
