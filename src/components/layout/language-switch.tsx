import { LOCALE_NAMES, localePath, useI18n, type Locale } from "@/i18n";
import { isPlainClick } from "@/lib/place";
import { cn } from "@/lib/utils";

/** In the bar, where room is short, a language is two letters; screen readers hear it in full. */
const SHORT_NAMES: Record<Locale, string> = { "zh-CN": "中", en: "EN" };
const ORDER: readonly Locale[] = ["zh-CN", "en"];

/**
 * Chinese at `/`, English at `/en`.
 *
 * Each link keeps its real `href` so switching works before scripts run, with middle-click, and for search
 * engines; a plain click swaps the language in place without refreshing the page, keeping scroll position
 * and interactive state intact. Hovering or focusing prefetches the other language's bundle and screenshots.
 */
export function LanguageSwitch({ className }: { className?: string }) {
  const { locale, t, switchLocale, prefetchLocale } = useI18n();

  return (
    <nav
      aria-label={t("nav.language")}
      className={cn(
        "flex h-9 shrink-0 items-center rounded-full bg-fill-2 p-0.5 text-xs font-semibold",
        className,
      )}
    >
      <ul className="flex items-center gap-0.5">
        {ORDER.map((code) =>
          code === locale ? (
            <li key={code}>
              <span
                lang={code}
                aria-current="true"
                className="inline-flex h-8 min-w-9 items-center justify-center rounded-full bg-segment px-1.5 text-label shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
              >
                {SHORT_NAMES[code]}
              </span>
            </li>
          ) : (
            <li key={code}>
              <a
                href={localePath(code)}
                hrefLang={code}
                lang={code}
                onPointerEnter={() => prefetchLocale(code)}
                onFocus={() => prefetchLocale(code)}
                onClick={(event) => {
                  if (!isPlainClick(event)) return;
                  event.preventDefault();
                  void switchLocale(code);
                }}
                className="inline-flex h-8 min-w-9 items-center justify-center rounded-full px-1.5 text-label-2 transition-colors duration-150 outline-none hover:text-label focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span aria-hidden="true">{SHORT_NAMES[code]}</span>
                <span className="sr-only">{LOCALE_NAMES[code]}</span>
              </a>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
