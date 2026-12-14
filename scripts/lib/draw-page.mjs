const HERO_SIZES = "(min-width: 68rem) 63rem, 91vw";

/**
 * Builds the light/dark AVIF srcset descriptor for the opening screen's hero screenshot from `shots.json`,
 * so `<head>` can preload only the visitor's active theme at byte 0 for any future synced screenshots.
 *
 * @param {{ widths?: number[], shots?: Record<string, { hash?: string }> }} manifest
 * @param {"zh-CN" | "en"} locale
 * @returns {{ light: string, dark: string, sizes: string } | null}
 */
export function heroPreloadFor(manifest, locale) {
  const widths = manifest.widths ?? [];
  const shots = manifest.shots ?? {};
  const language = locale === "en" ? "en" : "zh";
  const make = (/** @type {"light" | "dark"} */ appearance) => {
    const id = `home-${language}-${appearance}`;
    const entry = shots[id];
    if (!entry || widths.length === 0) return "";
    const version = entry.hash ? `?v=${entry.hash}` : "";
    return widths.map((w) => `/shots/${id}-${w}.avif${version} ${w}w`).join(", ");
  };
  const light = make("light");
  const dark = make("dark");
  if (!light && !dark) return null;
  return { light, dark: dark || light, sizes: HERO_SIZES };
}

/**
 * Puts what was drawn for a page into its template: the tree the browser takes over goes into `#root`, with
 * the page's name on the root for that script to check against the address, and injects hero preload data
 * into `<head>` so LCP begins fetching before `<body>` parses.
 *
 * The pre-render (scripts/prerender.mjs) assembles the built pages this way, and the dev server
 * (vite.config.ts) assembles what it serves the same way, from this one function: what is reviewed while
 * developing is what is built.
 *
 * @param {{ template: string, root: string, tail?: string, page: "home" | "not-found", heroPreload?: { light: string, dark: string, sizes: string } | null }} parts
 * @returns {string}
 */
export function drawPage({ template, root, tail = "", page, heroPreload = null }) {
  const preloadJson = heroPreload ? JSON.stringify(heroPreload).replaceAll("<", "\\u003c") : "null";
  let html = template
    .replace("/*HERO_PRELOAD*/ null", () => preloadJson)
    .replace('<div id="root"></div>', () => `<div id="root" data-page="${page}">${root}</div>`);
  if (tail) {
    html = html.replace("</body>", () => `${tail}\n</body>`);
  }
  return html;
}

/** Escapes for inside an element's text or an attribute's value. @param {unknown} value */
const escaped = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

/**
 * Names a page that is not the opening one, in a template the opening page was written for: its title and its
 * description stand in place of that page's. The opening page's own are passed through untouched.
 *
 * @param {string} html
 * @param {{ title: string, description: string }} described
 * @returns {string}
 */
export function namePage(html, { title, description }) {
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escaped(title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      () => `<meta name="description" content="${escaped(description)}" />`,
    );
}
