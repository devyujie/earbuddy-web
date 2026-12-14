import { MenuIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { ICON_BUTTON } from "@/components/layout/theme-toggle";
import { SITE } from "@/data/site";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export interface NavLink {
  id: string;
  /** Where it leads: to a section of the opening page. */
  href: string;
  /** Where in the page that is open it goes, when it goes no further than this page (src/lib/place.ts). */
  place?: string;
  /** Whether this is the section being read. */
  reading?: boolean;
  label: string;
}

export interface MobileMenuProps {
  links: readonly NavLink[];
  /** Goes on the button, to say where it shows and where it does not. */
  className?: string;
}

const ITEM =
  "flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 text-[17px] text-label outline-none transition-colors duration-150 hover:bg-fill-2 focus-visible:ring-3 focus-visible:ring-ring/50";
/** The one being read: lifted out of the sheet, as the bar's is lifted out of its row. */
const BEING_READ = "bg-fill-2 font-semibold";

/**
 * The bar's links, folded behind one button on a phone.
 *
 * It is the page's own `<dialog>`: shown modally, it keeps keyboard focus to itself, lets Escape close it,
 * and gives focus back to the button after. That is what a menu needs, with no library for it.
 */
export default function MobileMenu({ links, className }: MobileMenuProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // Escape on a keyboard closes the sheet through the element's own "close" event, so the button's
    // icon follows the sheet from one place.
    const onClosed = () => setOpen(false);
    // A press on the dimmed page outside the sheet is a way out too: the dialog fills the screen and the
    // sheet covers part of it, so a press that lands on the dialog itself is one outside the sheet.
    const onBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };
    dialog.addEventListener("close", onClosed);
    dialog.addEventListener("click", onBackdrop);
    return () => {
      dialog.removeEventListener("close", onClosed);
      dialog.removeEventListener("click", onBackdrop);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label={open ? t("nav.menu.close") : t("nav.menu.open")}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(ICON_BUTTON, className)}
        onClick={() => {
          dialogRef.current?.showModal();
          setOpen(true);
        }}
      >
        {open ? <XIcon /> : <MenuIcon />}
      </button>

      <dialog ref={dialogRef} className="menu-sheet">
        <div className="menu-sheet-panel">
          <ul className="flex flex-col gap-0.5">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  data-place={link.place}
                  aria-current={link.reading ? "location" : undefined}
                  className={cn(ITEM, link.reading ? BEING_READ : "font-medium")}
                  onClick={() => dialogRef.current?.close()}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="my-2 h-px bg-separator" />
          <a
            href={SITE.app.page}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(ITEM, "font-medium")}
            onClick={() => dialogRef.current?.close()}
          >
            <GitHubIcon className="size-4" />
            GitHub
            <span className="sr-only"> ({t("a11y.githubWindow")})</span>
          </a>
        </div>
      </dialog>
    </>
  );
}
