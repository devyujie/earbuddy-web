/**
 * Rewrites the HTML that markstream-react renders into the site's own markup.
 *
 * markstream-react is made for chat streams, so it wraps everything in slots and styles it with a large
 * stylesheet of Tailwind-like classes. The changelog needs none of that: by the time a browser sees these
 * notes they are plain HTML, and the page styles them itself (the `.ms-*` classes in src/styles). Turning
 * the renderer's output into that markup here keeps its 65 KB of CSS, and its JavaScript, off the page.
 */

/** A start tag's `href`, whatever other attributes the tag carries. */
const HREF = /\bhref="([^"]*)"/;

/**
 * @param {string} html What `renderToStaticMarkup(<MarkdownRender … />)` printed.
 * @returns {string} The same content in the site's markup.
 */
export function polishMarkdown(html) {
  return (
    html
      .replace(/ class="markstream-react markdown-renderer"/g, ' class="ms"')
      .replaceAll(' dir="auto"', "")
      // A text run holds escaped text and nothing else, so its wrapper can simply go.
      .replace(/<span class="text-node whitespace-pre-wrap break-words">([\s\S]*?)<\/span>/g, "$1")
      .replaceAll('<p class="paragraph-node">', "<p>")
      .replaceAll('<strong class="strong-node">', "<strong>")
      .replace(/<(ul|ol) class="list-node[^"]*"/g, '<$1 class="ms-list"')
      .replace(/<li class="list-item[^"]*"[^>]*>/g, "<li>")
      .replace(/<code class="inline-code[^"]*"/g, '<code class="ms-code"')
      .replace(/<h([1-6]) class="heading-node[^"]*"/g, '<h$1 class="ms-h$1"')
      // Links lose the chat renderer's tooltip title and animated underline, and keep their address and their
      // new tab: a link in the notes leads to another page on GitHub or elsewhere, and never replaces this one.
      .replace(/<a class="link-node"[^>]*>/g, (tag) => {
        const href = HREF.exec(tag)?.[1];
        return href
          ? `<a class="ms-link" href="${href}" target="_blank" rel="noopener noreferrer">`
          : "<a>";
      })
  );
}
