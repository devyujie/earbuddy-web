import { createRoutesFromElements, matchRoutes, Route, useRoutes } from "react-router";

import { App } from "@/app/App";
import { HomePage } from "@/app/HomePage";
import { NotFoundPage } from "@/app/NotFoundPage";

/**
 * The site is one page in two languages: `/` (Chinese) and `/en` (English), both mounting `HomePage` so
 * switching language updates in place without unmounting or refreshing the page. Every other address shows
 * the not-found page.
 */
const ROUTES = createRoutesFromElements(
  <Route element={<App />}>
    <Route id="home" path="/" element={<HomePage />} />
    <Route id="home-en" path="/en" element={<HomePage />} />
    <Route id="not-found" path="*" element={<NotFoundPage />} />
  </Route>,
);

export function AppRoutes() {
  return useRoutes(ROUTES);
}

/**
 * Which page an address asks for: `"home"` for `/` and `/en`, `"not-found"` for everything else.
 */
export function pageAt(pathname: string): "home" | "not-found" {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const id = matchRoutes(ROUTES, clean)?.at(-1)?.route.id;
  return id === "home" || id === "home-en" ? "home" : "not-found";
}
