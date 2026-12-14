const HERO_SIZES = "(min-width: 68rem) 63rem, 91vw";

/** Escapes for inside an element's text or an attribute's value. @param {unknown} value */
const escaped = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

/**
 * Builds the light/dark AVIF srcset descriptor for the opening screen's hero screenshot from `shots.json`,
 * so `<head>` can declaratively preload only the visitor's active theme in TCP packet #1 for any future
 * synced screenshots.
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
 * Declarative `<link rel="preload">` tags placed at the very top of `<head>` so the browser's C++ preload
 * scanner discovers the active theme's hero AVIF in the first TCP packet, before `<style>` or any script.
 *
 * @param {{ light: string, dark: string, sizes: string } | null} heroPreload
 */
function heroPreloadLinks(heroPreload) {
  if (!heroPreload) return "";
  const sizes = escaped(heroPreload.sizes);
  return [
    `<link rel="preload" as="image" fetchpriority="high" imagesrcset="${escaped(heroPreload.light)}" imagesizes="${sizes}" media="(prefers-color-scheme: light)" data-hero-preload="light" />`,
    `    <link rel="preload" as="image" fetchpriority="high" imagesrcset="${escaped(heroPreload.dark)}" imagesizes="${sizes}" media="(prefers-color-scheme: dark)" data-hero-preload="dark" />`,
  ].join("\n");
}

/**
 * Puts what was drawn for a page into its template: the tree the browser takes over goes into `#root`, with
 * the page's name on the root for that script to check against the address, and injects declarative hero
 * preload links at the very top of `<head>`.
 *
 * @param {{ template: string, root: string, tail?: string, page: "home" | "not-found", heroPreload?: { light: string, dark: string, sizes: string } | null }} parts
 * @returns {string}
 */
export function drawPage({ template, root, tail = "", page, heroPreload = null }) {
  let html = template
    .replace("<!--HERO_PRELOAD_LINKS-->", () => heroPreloadLinks(heroPreload))
    .replace('<div id="root"></div>', () => `<div id="root" data-page="${page}">${root}</div>`);
  if (tail) {
    html = html.replace("</body>", () => `${tail}\n</body>`);
  }
  return html;
}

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
