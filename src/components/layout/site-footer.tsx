import { useSyncExternalStore } from "react";

import { BrandMark } from "@/components/icons/brand-mark";
import { BUILD_YEAR } from "@/data/build";
import { SITE } from "@/data/site";
import { localePath, useI18n } from "@/i18n";
import { renderInline } from "@/lib/markdown";

/** A link of the footer: where it leads, and — within the page that is open — where it goes (src/lib/place.ts). */
type Address = { href: string; place?: string };
type Link = readonly [
  key:
    | "nav.download"
    | "footer.changelog"
    | "footer.releases"
    | "footer.github"
    | "footer.issues"
    | "footer.contributing"
    | "footer.license"
    | "footer.siteSource",
  to: Address,
];

/** The three groups of links, each under a word of its own. */
const COLUMNS: {
  title: "footer.product" | "footer.develop" | "footer.legal";
  links: readonly Link[];
}[] = [
  {
    title: "footer.product",
    links: [
      // A place in the page that is open is followed within it; the address stays as it is.
      ["nav.download", { href: "#download", place: "download" }],
      ["footer.changelog", { href: "#changelog", place: "changelog" }],
      ["footer.releases", { href: SITE.app.releases }],
    ],
  },
  {
    title: "footer.develop",
    links: [
      ["footer.github", { href: SITE.app.page }],
      ["footer.issues", { href: SITE.app.issues }],
      ["footer.contributing", { href: SITE.app.contributing }],
    ],
  },
  {
    title: "footer.legal",
    links: [
      ["footer.license", { href: SITE.app.license }],
      ["footer.siteSource", { href: SITE.source }],
    ],
  },
];

const noopSubscribe = () => () => {};
const getClientYear = () => new Date().getFullYear();
const getServerYear = () => BUILD_YEAR;

/**
 * The end of the page. Updates in place alongside the rest of the page when the visitor switches language.
 */
export function SiteFooter() {
  const { locale, t } = useI18n();
  const year = useSyncExternalStore(noopSubscribe, getClientYear, getServerYear);
  const external = { target: "_blank", rel: "noopener noreferrer" } as const;

  return (
    <footer className="border-t border-separator">
      <div className="container-page py-12 sm:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <a
            href={localePath(locale)}
            data-place="top"
            className="flex h-11 w-fit items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <BrandMark size={36} />
            <span className="text-[17px] font-semibold tracking-[-0.01em]">{SITE.name}</span>
          </a>

          <nav className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 sm:gap-x-14">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h2 className="text-sm font-semibold">{t(column.title)}</h2>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {column.links.map(([key, to]) => {
                    const { href, place } = to;
                    // What is on GitHub opens beside the page; what is of this site is followed in it.
                    const away = /^https?:/.test(href);
                    return (
                      <li key={key}>
                        <a
                          href={href}
                          data-place={place}
                          {...(away ? external : {})}
                          className="text-sm text-label-2 transition-colors hover:text-label"
                        >
                          {t(key)}
                          {away && <span className="sr-only"> ({t("a11y.githubWindow")})</span>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-separator pt-6 text-xs leading-relaxed text-label-2">
          <p>
            {renderInline(t("footer.licenseNote", { url: SITE.app.license }))}
            {" · "}
            {t("footer.icons")}
          </p>
          {/* The last line of the page: who holds the copyright — by their nickname, a link to their page on GitHub — and the year it is read in. */}
          <p className="mt-2 text-label tabular-nums">
            © <span data-year>{year}</span>{" "}
            <a
              href={SITE.author.url}
              {...external}
              className="rounded-full underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {SITE.author.name}
            </a>
            <span className="text-label-2">{t("footer.rights")}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
