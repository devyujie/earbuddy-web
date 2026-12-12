import { useSyncExternalStore } from "react";
import { useLocation } from "react-router";

/**
 * Whether the page open is this language's one page, where the site's sections are.
 *
 * The address is given from the language's root on (`/en` is `/` here), so this is one page: the one at that
 * root. Anywhere else is the page that matches nothing, and a section is reached from it by going to the
 * one page first.
 */
export function useAtHome(): boolean {
  return useLocation().pathname === "/";
}

/**
 * The section named in the address bar (`#download`), or "" — in the browser, where it follows the bar.
 *
 * A page is drawn with no section, and React keeps what was drawn when it takes the page over. So a link
 * that carries the section across has to be made anew once the page is open: this hands the browser's own
 * reading of the address, which differs from the drawn one and makes that link be made then.
 */
export function useAddressHash(): string {
  return useSyncExternalStore(
    (changed) => {
      window.addEventListener("hashchange", changed);
      return () => window.removeEventListener("hashchange", changed);
    },
    () => window.location.hash,
    () => "",
  );
}
