import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { AppRoutes, pageAt } from "@/app/routes";
import { wakeIslands } from "@/components/island";
import type { LatestChangelog } from "@/data/changelog";
import { I18nProvider, loadLocaleBundle, type Locale, type Messages } from "@/i18n";
import { followPlaces, followTheFragment } from "@/lib/place";
import { warmBelowTheFold, warmShot } from "@/lib/shot-preload";
import { resolvedAppearance } from "@/stores/preferences";
import { useRelease } from "@/stores/release";

/**
 * Takes over the page that was drawn for it. Everything a visitor can already see stays where it is; from here
 * on, React owns `#root` and handles language switches in place with zero full-page refresh.
 */
export function start({
  locale,
  messages,
  changelog,
}: {
  locale: Locale;
  messages: Messages;
  changelog: LatestChangelog;
}) {
  const root = document.getElementById("root");
  if (!root) throw new Error("The page has no #root to take over.");

  const tree = (
    <StrictMode>
      <BrowserRouter>
        <I18nProvider locale={locale} messages={messages} changelog={changelog}>
          <AppRoutes />
        </I18nProvider>
      </BrowserRouter>
    </StrictMode>
  );

  // Whoever drew the page says on `#root` which page it drew. Only that page, at the address it was drawn
  // for, is hydrated; anything else is drawn afresh.
  const drawn = root.dataset.page;
  if (drawn === pageAt(window.location.pathname)) {
    hydrateRoot(root, tree);
  } else {
    createRoot(root).render(tree);
  }

  followTheFragment();
  followPlaces();

  // Background work waits until the page has fully loaded and settled so it never adds to TBT.
  const runBackground = () => {
    const idle: (callback: () => void) => void =
      "requestIdleCallback" in window
        ? (callback) => window.requestIdleCallback(callback, { timeout: 4000 })
        : (callback) => setTimeout(callback, 1000);
    idle(() => {
      void useRelease.getState().check();
      const appearance = resolvedAppearance();
      const otherAppearance = appearance === "dark" ? "light" : "dark";
      const lang = locale === "en" ? "en" : "zh";
      const otherLang = lang === "en" ? "zh" : "en";
      const otherLocale: Locale = locale === "en" ? "zh-CN" : "en";
      warmBelowTheFold(lang, appearance);
      void warmShot("home", lang, otherAppearance);
      void warmShot("home", otherLang, appearance);
      void loadLocaleBundle(otherLocale);
      void wakeIslands();
    });
  };
  if (document.readyState === "complete") {
    setTimeout(runBackground, 1200);
  } else {
    window.addEventListener("load", () => setTimeout(runBackground, 1200), { once: true });
  }
}
