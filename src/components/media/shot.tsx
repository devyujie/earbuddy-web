import type { CSSProperties } from "react";

import { shots } from "@/data/shots";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export type ShotPage = "home" | "devices" | "settings";

interface ShotProps {
  page: ShotPage;
  alt: string;
  /** How wide the picture is shown, for the browser to choose one of its widths. */
  sizes: string;
  className?: string;
}

/**
 * A screenshot of the app, in the language of this page and in the page's appearance.
 *
 * The light and the dark version are both in the markup and the stylesheet shows one, so a theme change swaps
 * them with no script. Both are lazy, and the one that is hidden is never fetched. Each is offered as AVIF
 * with WebP behind it, at three widths.
 */
export function Shot({ page, alt, sizes, className }: ShotProps) {
  const { locale } = useI18n();
  const language = locale === "en" ? "en" : "zh";
  const light = shots.shots[`${page}-${language}-light`];
  const dark = shots.shots[`${page}-${language}-dark`];
  if (!light) return null;

  const source = (appearance: "light" | "dark", format: "avif" | "webp") =>
    shots.widths
      .map((width) => `/shots/${page}-${language}-${appearance}-${width}.${format} ${width}w`)
      .join(", ");
  const fallback = (appearance: "light" | "dark") =>
    `/shots/${page}-${language}-${appearance}-${shots.widths.at(-1) ?? 1300}.webp`;

  return (
    <div
      className={cn("overflow-hidden rounded-[1.25rem]", className)}
      style={
        {
          aspectRatio: `${light.width} / ${light.height}`,
          backgroundColor: light.tint,
        } as CSSProperties
      }
    >
      {(["light", "dark"] as const).map((appearance) =>
        appearance === "dark" && !dark ? null : (
          <picture
            key={appearance}
            className={appearance === "dark" ? "hidden dark:block" : "block dark:hidden"}
          >
            <source type="image/avif" srcSet={source(appearance, "avif")} sizes={sizes} />
            <img
              src={fallback(appearance)}
              srcSet={source(appearance, "webp")}
              sizes={sizes}
              width={light.width}
              height={light.height}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="h-auto w-full"
            />
          </picture>
        ),
      )}
    </div>
  );
}
