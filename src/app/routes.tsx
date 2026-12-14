import { createRoutesFromElements, matchRoutes, Route, useRoutes } from "react-router";

import { App } from "@/app/App";
import { HomePage } from "@/app/HomePage";
import { NotFoundPage } from "@/app/NotFoundPage";

/**
 * The site is one page in two languages. `App` is the layout around it, the bar and what is fixed to the
 * window; every other address shows the not-found page.
 *
 * It is rendered the same way in the browser (inside a router of its own) and by whoever draws the page before
 * it is served, so the two trees line up when the page hydrates.
 */
const ROUTES = createRoutesFromElements(
  <Route element={<App />}>
    <Route id="home" path="/" element={<HomePage />} />
    <Route id="not-found" path="*" element={<NotFoundPage />} />
  </Route>,
);

export function AppRoutes() {
  return useRoutes(ROUTES);
}

/**
 * Which page an address asks for, by the name its route was given.
 *
 * @param pathname The address as the browser shows it
 * @param basename The language it is read from the root of (`"/"`, or `"/en"`)
 */
export function pageAt(pathname: string, basename: string) {
  return matchRoutes(ROUTES, pathname, basename)?.at(-1)?.route.id;
}
