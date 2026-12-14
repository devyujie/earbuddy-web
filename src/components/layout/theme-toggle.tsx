import { AnimatedThemeToggler } from "@/components/magicui/animated-theme-toggler";
import { useI18n } from "@/i18n";
import { warmOppositeAppearance } from "@/lib/shot-preload";
import { DARK, useMediaQuery } from "@/lib/use-media-query";
import { usePreferences, type Appearance } from "@/stores/preferences";

/** The appearance in effect now: the visitor's choice, or the system's while they have not made one. */
export function useAppearance(): Appearance {
  const preference = usePreferences((state) => state.appearance);
  const systemDark = useMediaQuery(DARK);
  return preference ?? (systemDark ? "dark" : "light");
}

/** The round hit area every icon in the bar gets: 44 points on a phone, as the guidelines ask. */
export const ICON_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-label-2 outline-none transition-colors duration-150 hover:bg-fill-2 hover:text-label focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-5";

/** An icon in the bar that turns the page from light to dark and back, as a circle that grows from it. */
export function ThemeToggle({ className }: { className?: string }) {
  const { locale, t } = useI18n();
  const appearance = useAppearance();
  const setAppearance = usePreferences((state) => state.setAppearance);
  const warm = () => warmOppositeAppearance(locale === "en" ? "en" : "zh", appearance);

  return (
    <AnimatedThemeToggler
      className={className}
      theme={appearance}
      onThemeChange={setAppearance}
      onPointerEnter={warm}
      onFocus={warm}
      label={
        // Either name is in the page from the start, and the stylesheet picks the one that applies.
        <>
          <span className="sr-only dark:hidden">{t("nav.theme.toDark")}</span>
          <span className="sr-only hidden dark:inline">{t("nav.theme.toLight")}</span>
        </>
      }
    />
  );
}
