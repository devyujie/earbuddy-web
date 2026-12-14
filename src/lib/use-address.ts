import { useLocation } from "react-router";

/**
 * Whether the page open is this language's opening page, where the site's sections are.
 *
 * The address is given from the language's root on, so the opening page is the one at that root. Anywhere else
 * is another page, and a section of the opening page is reached from it by going to that page first.
 */
export function useAtHome(): boolean {
  return useLocation().pathname === "/";
}
