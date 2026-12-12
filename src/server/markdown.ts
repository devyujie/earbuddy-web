import MarkdownRender from "markstream-react/server";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { polishMarkdown } from "../../scripts/lib/polish-markdown.mjs";

interface MarkdownProps {
  content: string;
  final: boolean;
  fade?: boolean;
}

/**
 * Changelog entries, which are Markdown, as the HTML of one list.
 *
 * markstream-react does the rendering, here, while the site is built. Its JavaScript and its stylesheet are
 * never sent to a browser: by the time anyone reads these notes they are plain markup, styled by the page.
 * Only this module imports the renderer, and only the pre-render imports this module.
 *
 * @param items One Markdown phrase per entry.
 */
export function renderEntryList(items: readonly string[]): string {
  const markdown = items.map((item) => `- ${item}`).join("\n");
  const html = renderToStaticMarkup(
    createElement(MarkdownRender as ComponentType<MarkdownProps>, {
      content: markdown,
      final: true,
      fade: false,
    }),
  );
  return polishMarkdown(html);
}
