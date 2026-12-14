import { useLocation } from "react-router";

/**
 * Whether the page open is the home page (`/` or `/en`), where the site's sections live.
 */
export function useAtHome(): boolean {
  const clean = useLocation().pathname.replace(/\/+$/, "") || "/";
  return clean === "/" || clean === "/en";
}
