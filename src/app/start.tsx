import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { AppRoutes, pageAt } from "@/app/routes";
import { BASENAMES, I18nProvider, type Locale, type Messages } from "@/i18n";
import { followPlaces, followTheFragment, returnToThePlace, stillFor } from "@/lib/place";
import { useRelease } from "@/stores/release";

/**
 * Takes over the page that was drawn for it. Everything a visitor can already see stays where it is; from here
 * on, React owns the part inside `#root`.
 */
export function start({ locale, messages }: { locale: Locale; messages: Messages }) {
  const root = document.getElementById("root");
  if (!root) throw new Error("The page has no #root to take over.");

  const tree = (
    <StrictMode>
      <I18nProvider locale={locale} messages={messages}>
        <BrowserRouter basename={BASENAMES[locale]}>
          <AppRoutes />
        </BrowserRouter>
      </I18nProvider>
    </StrictMode>
  );

  // Whoever drew the page says on the root which page it drew. Only that page, at the address it was drawn
  // for, is there to be taken over: anything else is drawn afresh. On a host that answers any address with the
  // home page (as a preview server does), what follows the root is then the home page's ending, its footer,
  // and none of it belongs under the page that matches nothing: it goes with it.
  const drawn = root.dataset.page;
  if (drawn === pageAt(window.location.pathname, BASENAMES[locale])) {
    hydrateRoot(root, tree);
  } else {
    if (drawn !== undefined) {
      while (root.nextSibling) root.parentElement?.removeChild(root.nextSibling);
    }
    createRoot(root).render(tree);
  }

  // Where the page is put first: at a place another page named, or where the page before it — the same page
  // in the other language — was left. Then the links that move about the page are followed.
  const returned = !followTheFragment() && returnToThePlace();
  followPlaces();
  showThePage(returned);

  setCurrentYear();

  // Nothing below is needed to read or use the page, so it waits until the browser is idle.
  const idle: (callback: () => void) => void =
    "requestIdleCallback" in window
      ? (callback) => window.requestIdleCallback(callback, { timeout: 2500 })
      : (callback) => setTimeout(callback, 400);
  idle(() => void useRelease.getState().check());
}

/** How long a page held for its place is held at least, from when the page began: long enough for its word of coming to be read, and never a blink. */
const ARRIVE = 400;
/** And at most, where its place keeps moving under it. */
const ARRIVE_AT_MOST = 1500;

/** Resolved once `ms` have passed since the page began. */
const sinceThePageBegan = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, ms - performance.now())));

/**
 * Lets the page be seen again. Where a place was kept for it, it was held back from its first frame on
 * (index.html) until this moment: `ARRIVE` after the page began, and once it has stood where the page before
 * it was for a few looks and is not still on its way there. What is seen is the page arriving there as a fade,
 * and never a move to it.
 *
 * @param held Whether a place was brought back: only then was anything held.
 */
function showThePage(held: boolean): void {
  const root = document.documentElement;
  if (!held) {
    root.classList.remove("held");
    return;
  }
  void Promise.all([sinceThePageBegan(ARRIVE), stillFor(ARRIVE_AT_MOST)]).then(() =>
    root.classList.remove("held"),
  );
}

/**
 * Below `#root` the page is plain HTML, the footer. The footer's year is written when the
 * site is built; this makes it the visitor's, for a site that is not rebuilt as a year turns.
 */
function setCurrentYear() {
  const year = String(new Date().getFullYear());
  for (const node of document.querySelectorAll<HTMLElement>("[data-year]")) node.textContent = year;
}
