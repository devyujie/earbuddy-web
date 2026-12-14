import { useEffect, useState } from "react";
import { useHref } from "react-router";

import { GitHubIcon } from "@/components/icons/github-icon";
import { LanguageSwitch } from "@/components/layout/language-switch";
import MobileMenu, { type NavLink } from "@/components/layout/mobile-menu";
import { ICON_BUTTON, ThemeToggle } from "@/components/layout/theme-toggle";
import { SITE } from "@/data/site";
import { useI18n } from "@/i18n";
import { useAtHome } from "@/lib/use-address";
import { useReadingSection } from "@/lib/use-reading-section";
import { cn } from "@/lib/utils";

type SectionId = "features" | "screens" | "download" | "changelog";
const SECTIONS: readonly SectionId[] = ["features", "screens", "download", "changelog"];

/** A link of the desktop bar, with the one being read lifted out of the row. */
const NAV_LINK =
  "inline-flex h-9 items-center rounded-full px-4 text-sm text-label-2 transition-colors duration-150 outline-none hover:bg-fill-2 hover:text-label focus-visible:ring-3 focus-visible:ring-ring/50";
const NAV_LINK_READING = "bg-fill-2 font-semibold text-label";

/**
 * The bar above everything.
 *
 * Its left is the way to the opening page: there already, it takes the visitor back to its top. Its links are
 * sections of that page — followed within the page, so the address stays the page's — and whichever is being
 * read is marked, so the bar says where in the page the visitor is. It is clear while the page is at its top,
 * and takes on the floating layer's material once content starts to pass beneath it.
 */
export function SiteHeader() {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const home = useHref("/");
  const atHome = useAtHome();
  const reading = useReadingSection(SECTIONS);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const links: readonly NavLink[] = SECTIONS.map((id) => ({
    id,
    label: t(`nav.${id}`),
    // From another page, a section is reached by its address; from the opening page, in the page itself.
    href: atHome ? `#${id}` : `${home}#${id}`,
    place: atHome ? id : undefined,
    reading: reading === id,
  }));

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300",
        scrolled && "frosted",
      )}
    >
      <div className="container-page flex h-14 items-center justify-between gap-3">
        <a
          href={home}
          data-place={atHome ? "top" : undefined}
          aria-current={atHome ? "page" : undefined}
          className="flex shrink-0 items-center gap-2 rounded-full py-2 pr-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <img src="/mark.svg" width="28" height="28" alt="" decoding="async" />
          {/* On the narrowest phones the mark stands alone, as room runs out. */}
          <span className="text-[17px] font-semibold tracking-[-0.01em] max-[379px]:sr-only">
            {SITE.name}
          </span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={link.href}
                data-place={link.place}
                aria-current={link.reading ? "location" : undefined}
                className={cn(NAV_LINK, link.reading && NAV_LINK_READING)}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-0.5">
          <LanguageSwitch />
          <a href={SITE.app.page} target="_blank" rel="noopener noreferrer" className={ICON_BUTTON}>
            <GitHubIcon />
            <span className="sr-only">{`${SITE.name} GitHub · ${t("a11y.githubWindow")}`}</span>
          </a>
          <ThemeToggle className={ICON_BUTTON} />
          <MobileMenu links={links} className="md:hidden" />
        </div>
      </div>
    </header>
  );
}
