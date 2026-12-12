import { BUILD_YEAR } from "@/data/build";
import { SITE } from "@/data/site";
import { BASENAMES, useI18n } from "@/i18n";
import { renderInline } from "@/lib/markdown";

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
  to: string,
];

/** The three groups of links, each under a word of its own. */
const COLUMNS: {
  title: "footer.product" | "footer.develop" | "footer.legal";
  links: readonly Link[];
}[] = [
  {
    title: "footer.product",
    links: [
      ["nav.download", "#download"],
      ["footer.changelog", "#changelog"],
      ["footer.releases", SITE.app.releases],
    ],
  },
  {
    title: "footer.develop",
    links: [
      ["footer.github", SITE.app.page],
      ["footer.issues", SITE.app.issues],
      ["footer.contributing", SITE.app.contributing],
    ],
  },
  {
    title: "footer.legal",
    links: [
      ["footer.license", SITE.app.license],
      ["footer.siteSource", SITE.source],
    ],
  },
];

/**
 * The end of the page. It is plain HTML: nothing in it changes under a pointer, so it is never hydrated.
 */
export function SiteFooter() {
  const { locale, t } = useI18n();
  const year = BUILD_YEAR;
  const external = { target: "_blank", rel: "noopener noreferrer" } as const;

  return (
    <footer className="border-t border-separator">
      <div className="container-page py-12 sm:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <a
            href={BASENAMES[locale] || "/"}
            className="flex h-11 w-fit items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <img src="/mark.svg" width="36" height="36" alt="" decoding="async" />
            <span className="text-[17px] font-semibold tracking-[-0.01em]">{SITE.name}</span>
          </a>

          <nav className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 sm:gap-x-14">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h2 className="text-sm font-semibold">{t(column.title)}</h2>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {column.links.map(([key, to]) => (
                    <li key={key}>
                      {to.startsWith("#") ? (
                        <a
                          href={to}
                          className="text-sm text-label-2 transition-colors hover:text-label"
                        >
                          {t(key)}
                        </a>
                      ) : (
                        <a
                          href={to}
                          {...external}
                          className="text-sm text-label-2 transition-colors hover:text-label"
                        >
                          {t(key)}
                          <span className="sr-only"> ({t("a11y.githubWindow")})</span>
                        </a>
                      )}
                    </li>
                  ))}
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
          <p>
            <a
              href="https://thenounproject.com/icon/airpods-pro-6389827"
              {...external}
              className="link"
            >
              {t("footer.credit")}
            </a>
          </p>
          {/* The last line of the page: who holds the copyright, and the year it is being read in. */}
          <p className="mt-2 text-label tabular-nums">
            © <span data-year>{year}</span> {t("footer.rights", { owner: SITE.author.name })}
          </p>
        </div>
      </div>
    </footer>
  );
}
