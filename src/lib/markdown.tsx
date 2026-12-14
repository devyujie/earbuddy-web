import type { ReactNode } from "react";

import { useI18n } from "@/i18n";

/**
 * The little markup the site's own words use: `**bold**`, `` `code` `` and `[label](https://…)`. Everything
 * else is printed as it is, and links open only `http(s)` addresses.
 */

const INLINE = /(\*\*[^*\s][^*]*\*\*|`[^`]+`|\[[^\]]+\]\(\S+\))/g;
const LINK = /^\[([^\]]+)\]\((\S+)\)$/;

function linkTarget(url: string): string | null {
  return /^(https?:)?\/\//i.test(url) ? url : null;
}

/** A link inside a sentence. They all lead to another site, so they open beside the page, never in place of it. */
function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link">
      {children}
      <span className="sr-only"> ({t("a11y.newTab")})</span>
    </a>
  );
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
      <InlineLink key={index} href={href}>
        {label}
      </InlineLink>
    ) : (
      label
    );
  }
  return run;
}

const tokenCache = new Map<string, readonly string[]>();

export function renderInline(text: string): ReactNode[] {
  let tokens = tokenCache.get(text);
  if (!tokens) {
    tokens = text.split(INLINE).filter((part, index) => index % 2 === 0 || part !== "");
    tokenCache.set(text, tokens);
  }
  return tokens.map(renderRun);
}
