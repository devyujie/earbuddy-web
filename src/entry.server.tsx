import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { latestChangelog as changelogEn } from "virtual:latest-changelog/en";
import { latestChangelog as changelogZh } from "virtual:latest-changelog/zh-CN";

import { AppRoutes } from "@/app/routes";
import { loadTypewriter } from "@/components/hero/typed-tagline";
import { prerenderIslands } from "@/components/island";
import { TypingAnimation } from "@/components/magicui/typing-animation";
import { loadFoldingNotes } from "@/components/sections/changelog";
import { loadFaqList } from "@/components/sections/faq";
import FaqList from "@/components/sections/faq-list";
import FoldingNotes from "@/components/sections/folding-notes";
import TrayControls from "@/components/sections/tray-controls";
import { loadTrayControls } from "@/components/sections/tray-demo";
import type { LatestChangelog } from "@/data/changelog";
import { releaseSummary } from "@/data/latest";
import { SITE } from "@/data/site";
import { I18nProvider, type Locale, type Messages } from "@/i18n";
import { en } from "@/i18n/en";
import { zhCN } from "@/i18n/zh-CN";

/*
 * The server half of the site: what draws a page before it is served calls this — the pre-render
 * (scripts/prerender.mjs) when the site is built, and the dev server (vite.config.ts) for every page it serves.
 * Nothing here is ever sent to a browser.
 */

/** The pages there are. Each is drawn into `#root`, and `scripts/lib/draw-page.mjs` names it on the root. */
export type PageKind = "home" | "not-found";

const WORDS: Record<Locale, Messages> = { "zh-CN": zhCN, en };
const CHANGELOGS: Record<Locale, LatestChangelog> = { "zh-CN": changelogZh, en: changelogEn };

/** Every island is drawn with the library it is hydrated with, and all of those are loaded above. */
prerenderIslands([
  [loadTypewriter, TypingAnimation],
  [loadTrayControls, TrayControls],
  [loadFaqList, FaqList],
  [loadFoldingNotes, FoldingNotes],
]);

/** The tree the browser takes over, with the router standing still at the page being drawn. */
function standing(locale: Locale, path: string, children: ReactNode) {
  return (
    <StaticRouter location={path}>
      <I18nProvider locale={locale} messages={WORDS[locale]} changelog={CHANGELOGS[locale]}>
        {children}
      </I18nProvider>
    </StaticRouter>
  );
}

/** What goes inside `#root` on the page at `path`: the address whole, as the browser shows it. */
export function renderPage({ locale, path }: { locale: Locale; path: string }): string {
  return renderToString(standing(locale, path, <AppRoutes />));
}

/** Footer is rendered inside `#root` so in-place language switches update it synchronously. */
export function renderAfter(): string {
  return "";
}

const OG_LOCALE: Record<Locale, string> = { "zh-CN": "zh_CN", en: "en_US" };

/**
 * What a search engine or a link preview needs to know about a page: its title, with the site's name after it
 * on every page but the opening one (whose template has it already), and its description.
 */
export function describePage(locale: Locale, kind: PageKind) {
  const words = WORDS[locale];
  const title =
    kind === "not-found" ? `${words["notFound.title"]} · ${SITE.name}` : words["meta.title"];
  const description = kind === "not-found" ? words["notFound.text"] : words["meta.description"];

  return {
    title,
    description,
    siteName: SITE.name,
    ogLocale: OG_LOCALE[locale],
    application: {
      name: SITE.name,
      description: words["meta.description"],
      operatingSystem: "Windows 10, Windows 11",
      version: releaseSummary.latest.version,
      downloadUrl: releaseSummary.latest.installer?.url,
      author: SITE.author,
      license: SITE.app.license,
    },
  };
}
