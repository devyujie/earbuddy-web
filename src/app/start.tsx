import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { AppRoutes, pageAt } from "@/app/routes";
import { BASENAMES, I18nProvider, type Locale, type Messages } from "@/i18n";
import { useRelease } from "@/stores/release";

/**
 * Takes over the page that was pre-rendered for it. Everything a visitor can already see stays where it is;
 * from here on, React owns the part inside `#root`.
 */
export function start({ locale, messages }: { locale: Locale; messages: Messages }) {
  const root = document.getElementById("root");
  if (!root) throw new Error("The page has no #root to hydrate.");

  const tree = (
    <StrictMode>
      <I18nProvider locale={locale} messages={messages}>
        <BrowserRouter basename={BASENAMES[locale]}>
          <AppRoutes />
        </BrowserRouter>
      </I18nProvider>
    </StrictMode>
  );

  // The pre-render says on the root which page it drew. Only that page, at the address it was drawn for, is
  // there to be taken over: anything else is drawn afresh. On a host that answers any address with the home
  // page (as a preview server does), what follows the root is then the home page's ending, its changelog and
  // its footer, and none of it belongs under the page that matches nothing: it goes with it. In development
  // no page is drawn at all, and nothing follows the root.
  const drawn = root.dataset.page;
  if (drawn === pageAt(window.location.pathname, BASENAMES[locale])) {
    hydrateRoot(root, tree);
  } else {
    if (drawn !== undefined) {
      while (root.nextSibling) root.parentElement?.removeChild(root.nextSibling);
    }
    createRoot(root).render(tree);
  }

  setCurrentYear();
  fetchEarlierReleasesWhenAsked();

  // Nothing below is needed to read or use the page, so it waits until the browser is idle.
  const idle: (callback: () => void) => void =
    "requestIdleCallback" in window
      ? (callback) => window.requestIdleCallback(callback, { timeout: 2500 })
      : (callback) => setTimeout(callback, 400);
  idle(() => void useRelease.getState().check());
}

/**
 * Below `#root` the page is plain HTML, the changelog and the footer. The footer's year is written when the
 * site is built; this makes it the visitor's, for a site that is not rebuilt as a year turns.
 */
function setCurrentYear() {
  const year = String(new Date().getFullYear());
  for (const node of document.querySelectorAll<HTMLElement>("[data-year]")) node.textContent = year;
}

/**
 * The changelog shows the newest release and no more. The page's script fetches the earlier ones, one small
 * file drawn when the site was built, the moment a visitor asks for them, and puts them on the line after it.
 * Until then they have cost nothing but the button.
 */
function fetchEarlierReleasesWhenAsked() {
  const list = document.getElementById("changelog-list");
  const more = document.querySelector<HTMLButtonElement>("[data-changelog-more]");
  if (!list || !more) return;

  more.addEventListener("click", async () => {
    const asking = more.textContent;
    more.setAttribute("aria-busy", "true");
    more.disabled = true;
    more.textContent = more.dataset.loading ?? "";

    try {
      const response = await fetch(more.dataset.history ?? "", {
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { html } = (await response.json()) as { html?: string };
      if (typeof html !== "string") throw new Error("the file holds no entries");

      const before = list.childElementCount;
      list.insertAdjacentHTML("beforeend", html);
      // The button goes with its line, and the keyboard lands where the visitor was heading.
      more.parentElement?.remove();
      list.children[before]?.querySelector("summary")?.focus();
    } catch {
      more.removeAttribute("aria-busy");
      more.disabled = false;
      more.textContent = more.dataset.failed ?? asking ?? "";
    }
  });
}
