/**
 * Puts what was drawn for a page into its template: the tree the browser takes over goes into `#root`, with
 * the page's name on the root for that script to check against the address, and what no script ever takes
 * over (the footer) follows it.
 *
 * The pre-render (scripts/prerender.mjs) assembles the built pages this way, and the dev server
 * (vite.config.ts) assembles what it serves the same way, from this one function: what is reviewed while
 * developing is what is built.
 *
 * @param {{ template: string, root: string, tail?: string, page: "home" | "not-found" }} parts
 * @returns {string}
 */
export function drawPage({ template, root, tail = "", page }) {
  return template
    .replace('<div id="root"></div>', () => `<div id="root" data-page="${page}">${root}</div>`)
    .replace("</body>", () => `${tail}\n</body>`);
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
