import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { MessageKey } from "./zh-CN";

export type Locale = "zh-CN" | "en";
type Values = Record<string, string | number>;
export type Messages = Record<MessageKey, string>;

/** Each language written in itself, the way the language switch names it. */
export const LOCALE_NAMES: Record<Locale, string> = { "zh-CN": "中文", en: "English" };

/** The part of the URL each language's pages live under: Chinese at `/`, English at `/en`. */
export const BASENAMES: Record<Locale, string> = { "zh-CN": "", en: "/en" };

/** Fills a message's `{name}` placeholders. A name that has no value is left as it was written. */
export function interpolate(template: string, values: Values = {}): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

interface I18n {
  locale: Locale;
  /** `t("hero.title")`, with values for any placeholder: `t("download.meta", { version, size })`. */
  t: (key: MessageKey, values?: Values) => string;
}

const I18nContext = createContext<I18n | null>(null);

/**
 * Gives the tree its language. Each page entry hands in one dictionary only, so a visitor's download carries
 * the words of one language and not both.
 */
export function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: ReactNode;
}) {
  const value = useMemo<I18n>(
    () => ({ locale, t: (key, values) => interpolate(messages[key], values) }),
    [locale, messages],
  );
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (value === null) throw new Error("useI18n() needs an <I18nProvider> above it.");
  return value;
}
