import type { ReactNode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";

import { AppRoutes } from "@/app/routes";
import { loadGlass } from "@/components/glass/glass-cta";
import { loadTypewriter } from "@/components/hero/typed-tagline";
import { prerenderIslands } from "@/components/island";
import { SiteFooter } from "@/components/layout/site-footer";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { TypingAnimation } from "@/components/magicui/typing-animation";
import { ChangelogSection, ReleaseEntry } from "@/components/sections/changelog";
import { loadFaqList } from "@/components/sections/faq";
import FaqList from "@/components/sections/faq-list";
import TrayControls from "@/components/sections/tray-controls";
import { loadTrayControls } from "@/components/sections/tray-demo";
import { releaseFeed } from "@/data/releases";
import { SITE } from "@/data/site";
import { BASENAMES, I18nProvider, type Locale, type Messages } from "@/i18n";
import { en } from "@/i18n/en";
import { zhCN } from "@/i18n/zh-CN";

/*
 * The pre-render's half of the site: what scripts/prerender.mjs calls after `vite build` has made the bundle.
 * Nothing here is ever sent to a browser.
 */

const WORDS: Record<Locale, Messages> = { "zh-CN": zhCN, en };

/** Every island is drawn with the library it is hydrated with, and all of those are loaded above. */
prerenderIslands([
  [loadGlass, GlassButton],
  [loadTypewriter, TypingAnimation],
  [loadTrayControls, TrayControls],
  [loadFaqList, FaqList],
]);

/** The tree the browser hydrates, with the router standing still at the page being drawn. */
function standing(locale: Locale, path: string, children: ReactNode) {
  return (
    <I18nProvider locale={locale} messages={WORDS[locale]}>
      <StaticRouter location={path} basename={BASENAMES[locale]}>
        {children}
      </StaticRouter>
    </I18nProvider>
  );
}

function inWords(locale: Locale, children: ReactNode) {
  return (
    <I18nProvider locale={locale} messages={WORDS[locale]}>
      {children}
    </I18nProvider>
  );
}

/** What goes inside `#root` on the page at `path`. */
export function renderPage({ locale, path }: { locale: Locale; path: string }): string {
  return renderToString(standing(locale, path, <AppRoutes />));
}

/** What goes after it: the changelog and the footer, which no script ever takes over. */
export function renderTail({ locale }: { locale: Locale }): string {
  return renderToStaticMarkup(
    inWords(
      locale,
      <>
        <ChangelogSection />
        <SiteFooter />
      </>,
    ),
  );
}

/**
 * Every release but the newest, drawn as the entries that follow it on the changelog's line: what the page
 * fetches when a visitor asks for earlier releases. The string is the whole of a small JSON file.
 */
export function renderEarlierReleases(locale: Locale): string {
  const [, ...earlier] = releaseFeed.releases;
  return JSON.stringify({
    html: renderToStaticMarkup(
      inWords(
        locale,
        <>
          {earlier.map((release) => (
            <ReleaseEntry key={release.tag} release={release} locale={locale} open={false} />
          ))}
        </>,
      ),
    ),
  });
}

const OG_LOCALE: Record<Locale, string> = { "zh-CN": "zh_CN", en: "en_US" };

/**
 * What a search engine or a link preview needs to know about a page.
 *
 * Where the page lives is not said here: only the pre-render knows whether the site's address is known at all.
 */
export function describePage(locale: Locale) {
  const words = WORDS[locale];
  return {
    title: words["meta.title"],
    description: words["meta.description"],
    siteName: SITE.name,
    ogLocale: OG_LOCALE[locale],
    /** What the page that matches nothing calls itself. It is written into the Chinese home page's shell. */
    notFound: { title: words["notFound.title"], text: words["notFound.text"] },
    application: {
      name: SITE.name,
      description: words["meta.description"],
      operatingSystem: "Windows 10, Windows 11",
      version: releaseFeed.latest.version,
      downloadUrl: releaseFeed.latest.installer?.url,
      author: SITE.author,
      license: SITE.app.license,
    },
  };
}
