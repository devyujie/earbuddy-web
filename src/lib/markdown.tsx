import type { ReactNode } from "react";

/**
 * The little markup the site's own words and the changelog use: `**bold**`, `` `code` `` and
 * `[label](https://…)`. Everything else is printed as it is, and links open only `http(s)` addresses, so a
 * changelog can only send a reader somewhere that is a web page.
 */

const INLINE = /(\*\*[^*\s][^*]*\*\*|`[^`]+`|\[[^\]]+\]\(\S+\))/g;
const LINK = /^\[([^\]]+)\]\((\S+)\)$/;

export function isRich(text: string): boolean {
  return INLINE.test(text);
}

function linkTarget(url: string): string | null {
  return /^(https?:)?\/\//i.test(url) ? url : null;
}

/** Turns one run of markup into bold, code, a link, or plain text. */
function renderRun(run: string, index: number): ReactNode {
  if (run.startsWith("**") && run.endsWith("**")) {
    return <strong key={index}>{run.slice(2, -2)}</strong>;
  }
  if (run.startsWith("`") && run.endsWith("`")) {
    return <code key={index}>{run.slice(1, -1)}</code>;
  }
  const link = LINK.exec(run);
  if (link) {
    const [, label, url] = link;
    const href = linkTarget(url);
    return href ? (
      <a key={index} href={href} className="link">
        {label}
      </a>
    ) : (
      label
    );
  }
  return run;
}

export function renderInline(text: string): ReactNode[] {
  return text
    .split(INLINE)
    .filter((part, index) => index % 2 === 0 || part !== "")
    .map(renderRun);
}
