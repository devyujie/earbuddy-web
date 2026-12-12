import { create } from "zustand";

import type { Locale } from "@/i18n";

export type Appearance = "light" | "dark";

const STORAGE_KEY = "eb-preferences";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** The two colours the browser's own toolbar takes from the page. */
const THEME_COLOR: Record<Appearance, string> = { light: "#ffffff", dark: "#000000" };

interface Preferences {
  /** The appearance the visitor chose, or null to follow the system. */
  appearance: Appearance | null;
  /** The language the visitor last chose with the switch. It decides where the bare domain leads. */
  locale: Locale | null;
  setAppearance: (appearance: Appearance | null) => void;
  setLocale: (locale: Locale) => void;
}

/**
 * What the visitor chose. The defaults are the same on the server and in the first client render; the stored
 * choices are read right after the store is made, and React picks them up once the page is hydrated. That
 * keeps the pre-rendered markup and the hydrated tree identical.
 */
export const usePreferences = create<Preferences>((set) => ({
  appearance: null,
  locale: null,
  setAppearance: (next) => set({ appearance: next }),
  setLocale: (next) => set({ locale: next }),
}));

export function resolvedAppearance(): Appearance {
  const { appearance } = usePreferences.getState();
  if (appearance !== null) return appearance;
  return typeof window !== "undefined" && window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/**
 * Puts a choice on `<html>`, where the stylesheet and the glass components read it: the `.dark` class, which
 * Tailwind's `dark:` follows, and `data-theme`, which the stylesheet's colours follow. Without a choice
 * (`null`) both are removed, so the page follows the system.
 */
function paint(appearance: Appearance | null): void {
  const root = document.documentElement;
  root.classList.toggle("dark", appearance === "dark");
  root.classList.toggle("light", appearance === "light");
  if (appearance === null) root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", appearance);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLOR[resolvedAppearance()]);
}

function read(): Pick<Preferences, "appearance" | "locale"> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (stored === null || typeof stored !== "object") return { appearance: null, locale: null };
    const { appearance, locale } = stored as Partial<Preferences>;
    return {
      appearance: appearance === "light" || appearance === "dark" ? appearance : null,
      locale: locale === "zh-CN" || locale === "en" ? locale : null,
    };
  } catch {
    // Storage can be refused, in private modes and when it is blocked by a setting.
    return { appearance: null, locale: null };
  }
}

function write(): void {
  const { appearance, locale } = usePreferences.getState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ appearance, locale }));
  } catch {
    // Nothing to do: the choice holds for this page only.
  }
}

if (typeof window !== "undefined") {
  usePreferences.setState(read());
  usePreferences.subscribe((state, previous) => {
    if (state.appearance !== previous.appearance) paint(state.appearance);
    if (state.appearance !== previous.appearance || state.locale !== previous.locale) write();
  });
  // The system can change its appearance while the page is open, and with no choice of the visitor's own,
  // the page follows it.
  paint(usePreferences.getState().appearance);
  window
    .matchMedia(DARK_QUERY)
    .addEventListener?.("change", () => paint(usePreferences.getState().appearance));
}
