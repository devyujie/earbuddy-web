import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router";

import { wakeIslands } from "@/components/island";
import {
  getCachedChangelog,
  loadChangelog,
  seedChangelog,
  type LatestChangelog,
} from "@/data/changelog";
import { SITE } from "@/data/site";
import { captureAnchor, restoreAnchor, type ScrollAnchor } from "@/lib/place";
import { warmOtherLanguage } from "@/lib/shot-preload";
import { resolvedAppearance, usePreferences } from "@/stores/preferences";

import type { MessageKey } from "./zh-CN";

export type Locale = "zh-CN" | "en";
type Values = Record<string, string | number>;
export type Messages = Record<MessageKey, string>;

/** Each language written in itself, the way the language switch names it. */
export const LOCALE_NAMES: Record<Locale, string> = { "zh-CN": "中文", en: "English" };

/** The part of the URL each language's pages live under: Chinese at `/`, English at `/en`. */
export const BASENAMES: Record<Locale, string> = { "zh-CN": "", en: "/en" };

/** Home path for a locale. */
export const localePath = (locale: Locale): string => BASENAMES[locale] || "/";

/** Infers locale from a URL pathname (`/en` -> `"en"`, otherwise `"zh-CN"`). */
export function localeFromPathname(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "zh-CN";
}

/** Fills a message's `{name}` placeholders. A name that has no value is left as it was written. */
export function interpolate(template: string, values: Values = {}): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

const messageCache = new Map<Locale, Messages>();
const inFlight = new Map<Locale, Promise<{ messages: Messages; changelog: LatestChangelog }>>();

export async function loadLocaleBundle(
  locale: Locale,
): Promise<{ messages: Messages; changelog: LatestChangelog }> {
  const cachedMessages = messageCache.get(locale);
  const cachedChangelog = getCachedChangelog(locale);
  if (cachedMessages && cachedChangelog) {
    return { messages: cachedMessages, changelog: cachedChangelog };
  }

  let pending = inFlight.get(locale);
  if (!pending) {
    pending = Promise.all([
      cachedMessages
        ? Promise.resolve(cachedMessages)
        : locale === "en"
          ? import("./en").then((m) => m.en)
          : import("./zh-CN").then((m) => m.zhCN),
      loadChangelog(locale),
    ])
      .then(([messages, changelog]) => {
        messageCache.set(locale, messages);
        seedChangelog(locale, changelog);
        inFlight.delete(locale);
        return { messages, changelog };
      })
      .catch((error) => {
        inFlight.delete(locale);
        throw error;
      });
    inFlight.set(locale, pending);
  }
  return pending;
}

/** Syncs `<html lang>`, `<title>`, and `<meta name="description">` on client-side locale switches. */
function syncDocumentMeta(locale: Locale, messages: Messages, atHome: boolean): void {
  if (document.documentElement.lang !== locale) {
    document.documentElement.lang = locale;
  }
  const title = atHome ? messages["meta.title"] : `${messages["notFound.title"]} · ${SITE.name}`;
  const description = atHome ? messages["meta.description"] : messages["notFound.text"];
  if (document.title !== title) {
    document.title = title;
  }
  document.querySelector('meta[name="description"]')?.setAttribute("content", description);
}

/** Waits briefly if a root ViewTransition (theme toggle) is active so DOM/lang swaps never collide with it. */
function waitForThemeTransition(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  if (document.documentElement.dataset.magicuiThemeVt !== "active") return Promise.resolve();
  return new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      observer.disconnect();
      clearTimeout(timer);
      resolve();
    };
    const observer = new MutationObserver(() => {
      if (document.documentElement.dataset.magicuiThemeVt !== "active") done();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-magicui-theme-vt"],
    });
    const timer = setTimeout(done, 480);
  });
}

interface I18n {
  locale: Locale;
  /** `t("hero.title")`, with values for any placeholder: `t("download.meta", { version, size })`. */
  t: (key: MessageKey, values?: Values) => string;
  /** Slim latest-release changelog for the active locale. */
  changelog: LatestChangelog;
  /** Switches language in place without refreshing the page. */
  switchLocale: (next: Locale) => Promise<void>;
  /** Prefetches the other language's dictionary, changelog, and screenshots. */
  prefetchLocale: (next: Locale) => void;
}

const I18nContext = createContext<I18n | null>(null);

/**
 * Gives the tree its language. Initial page load carries only one language's words and changelog;
 * switching language dynamically loads the other bundle (~5 KB gz) and swaps in place with zero refresh.
 */
export function I18nProvider({
  locale: initialLocale,
  messages: initialMessages,
  changelog: initialChangelog,
  children,
}: {
  locale: Locale;
  messages: Messages;
  changelog: LatestChangelog;
  children: ReactNode;
}) {
  const [active, setActive] = useState<{
    locale: Locale;
    messages: Messages;
    changelog: LatestChangelog;
  }>({
    locale: initialLocale,
    messages: initialMessages,
    changelog: initialChangelog,
  });

  // Seed caches once after mount so switching back to the initial locale is always 0ms without mutating
  // module-level maps during render.
  useEffect(() => {
    messageCache.set(initialLocale, initialMessages);
    seedChangelog(initialLocale, initialChangelog);
  }, [initialLocale, initialMessages, initialChangelog]);

  const activeLocaleRef = useRef<Locale>(active.locale);
  useEffect(() => {
    activeLocaleRef.current = active.locale;
  }, [active.locale]);

  const switchSeqRef = useRef(0);
  const pendingAnchor = useRef<{ locale: Locale; anchor: ScrollAnchor } | null>(null);
  const navigate = useNavigate();

  const applyLocale = useCallback(
    async (next: Locale, { push }: { push: boolean }) => {
      if (next === activeLocaleRef.current) return;
      const seq = ++switchSeqRef.current;

      // Load the target language bundle, wake any unhydrated islands (so React 19 never blanks them
      // out during a transition), and yield to an active theme ViewTransition in parallel.
      const [bundle] = await Promise.all([
        loadLocaleBundle(next),
        wakeIslands(),
        waitForThemeTransition(),
      ]);

      // Discard stale switches if the visitor clicked again while bundles were loading.
      if (seq !== switchSeqRef.current || next === activeLocaleRef.current) return;

      const cleanPath = window.location.pathname.replace(/\/+$/, "") || "/";
      const atHome = cleanPath === "/" || cleanPath === "/en";

      if (atHome) {
        pendingAnchor.current = { locale: next, anchor: captureAnchor() };
      }

      activeLocaleRef.current = next;
      usePreferences.getState().setLocale(next);

      // Update the URL in place on the home page via `history.pushState` so switching `/` <-> `/en`
      // does not churn React Router routes or trigger a redundant full-tree re-render.
      if (push) {
        const target = atHome ? localePath(next) + window.location.search : localePath(next);
        if (atHome) {
          history.pushState(history.state, "", target);
        } else {
          void navigate(target);
        }
      }

      // Commit via `startTransition` so React 19 keeps existing Suspense content intact and yields
      // cleanly instead of synchronously tearing down dehydrated islands.
      startTransition(() => {
        setActive({ locale: next, messages: bundle.messages, changelog: bundle.changelog });
      });
    },
    [navigate],
  );

  // Sync `<html lang>`, `<title>`, and `<meta name="description">` after React commits the new locale.
  useEffect(() => {
    const cleanPath = window.location.pathname.replace(/\/+$/, "") || "/";
    const atHome = cleanPath === "/" || cleanPath === "/en";
    syncDocumentMeta(active.locale, active.messages, atHome);
  }, [active]);

  // Restore scroll anchor synchronously before paint only when the locale actually changed, so text
  // length differences between Chinese and English never cause the section being read to jump.
  useLayoutEffect(() => {
    const pending = pendingAnchor.current;
    if (!pending || pending.locale !== active.locale) return;
    pendingAnchor.current = null;
    restoreAnchor(pending.anchor);
  }, [active.locale]);

  // Keep a stable popstate listener across location updates so BrowserRouter's listener never unregisters
  // it before it fires on browser Back/Forward between `/` and `/en`.
  const popHandlerRef = useRef<() => void>(() => {});
  useEffect(() => {
    popHandlerRef.current = () => {
      const cleanPath = window.location.pathname.replace(/\/+$/, "") || "/";
      if (cleanPath !== "/" && cleanPath !== "/en") return;
      const target = localeFromPathname(cleanPath);
      if (target !== activeLocaleRef.current) {
        void applyLocale(target, { push: false });
      }
    };
  }, [applyLocale]);

  useEffect(() => {
    const listener = () => popHandlerRef.current();
    window.addEventListener("popstate", listener);
    return () => window.removeEventListener("popstate", listener);
  }, []);

  const switchLocale = useCallback(
    (next: Locale) => applyLocale(next, { push: true }),
    [applyLocale],
  );

  const prefetchLocale = useCallback((next: Locale) => {
    void loadLocaleBundle(next);
    warmOtherLanguage(next === "en" ? "zh" : "en", resolvedAppearance());
  }, []);

  const value = useMemo<I18n>(
    () => ({
      locale: active.locale,
      t: (key, values) => interpolate(active.messages[key], values),
      changelog: active.changelog,
      switchLocale,
      prefetchLocale,
    }),
    [active, switchLocale, prefetchLocale],
  );

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (value === null) throw new Error("useI18n() needs an <I18nProvider> above it.");
  return value;
}
