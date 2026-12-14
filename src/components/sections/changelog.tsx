import { ArrowUpRight } from "lucide-react";

import { createIsland, whenReached } from "@/components/island";
import { Badge } from "@/components/ui/badge";
import { releaseFeed, type Notes, type Release } from "@/data/releases";
import { useI18n, type Locale } from "@/i18n";
import { formatDate } from "@/lib/format";

/** A version's notes, and where they were written. `own` is whether they are the reader's own language. */
export type Found = { notes: Notes; own: boolean; writtenIn: Locale };

/** The entries that fold, with Base UI's collapsible: below the first screen, so fetched when reached for. */
export const loadFoldingNotes = whenReached(() => import("@/components/sections/folding-notes"));

const FoldingNotes = createIsland<{ found: Found }, { found: Found }>(
  loadFoldingNotes,
  (Notes, { found }) => <Notes found={found} />,
);

/**
 * The notes in the reader's language; in the other one only where that one is missing.
 */
function notesOf(release: Release, locale: Locale): Found | null {
  const own = locale === "en" ? "en" : "zh";
  const other = own === "en" ? "zh" : "en";
  const available = release.notes;
  if (available?.[own]) return { notes: available[own], own: true, writtenIn: locale };
  const fallback = available?.[other] ?? available?.und;
  return fallback
    ? { notes: fallback, own: false, writtenIn: other === "en" ? "en" : "zh-CN" }
    : null;
}

const changeCount = (notes: Notes) =>
  notes.groups.reduce((total, group) => total + group.items.length, 0);

/** What is on GitHub opens beside the page, and names itself as doing so for whoever does not see it open. */
const AWAY = { target: "_blank", rel: "noopener noreferrer" } as const;

/** The newest release, and what it changed. Its title is an h3, under the changelog's own (an h2). */
function ReleaseEntry({ release, locale }: { release: Release; locale: Locale }) {
  const { t } = useI18n();
  const found = notesOf(release, locale);

  return (
    <article className="rounded-[2rem] border border-separator bg-cell p-6 sm:p-10">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Badge className="rounded-full px-3 tabular-nums">v{release.version}</Badge>
        <h3 className="text-xl font-semibold tracking-[-0.01em] sm:text-2xl">
          {release.title}
        </h3>{" "}
        {release.prerelease && (
          <Badge variant="secondary" className="rounded-full">
            {t("changelog.prerelease")}
          </Badge>
        )}
      </header>

      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-label-2 tabular-nums">
        {release.date && <time dateTime={release.date}>{formatDate(release.date, locale)}</time>}
        {found && <span>{t("changelog.count", { count: changeCount(found.notes) })}</span>}
        <a className="link font-medium" href={release.url} {...AWAY}>
          {t("changelog.release")}
          <span className="sr-only"> ({t("a11y.githubWindow")})</span>
        </a>
      </p>

      <div className="mt-8">
        {found ? (
          <FoldingNotes found={found} />
        ) : (
          <p className="text-[15px] leading-relaxed text-label-2">{t("changelog.noNotes")}</p>
        )}
      </div>
    </article>
  );
}

/**
 * What the newest release changed. It is the one release on the page, on a board as wide as the rest of the
 * page's content; the rest are read in the app's own changelog on GitHub, where the button below leads, so that
 * a history that only grows never makes the opening page longer.
 */
export function ChangelogSection() {
  const { t, locale } = useI18n();
  const { updatedAt, app, releases, source } = releaseFeed;
  const newest = releases[0];

  return (
    <section id="changelog" aria-labelledby="changelog-title" className="py-24 sm:py-36">
      <div className="container-page">
        <header className="mx-auto max-w-[44rem] text-center">
          <h2 id="changelog-title" className="text-title font-semibold">
            {t("changelog.title")}
          </h2>
        </header>

        {newest && (
          <>
            <div className="mt-14 sm:mt-20">
              <ReleaseEntry release={newest} locale={locale} />
            </div>
            {releases.length > 1 && (
              <div className="mt-8 flex justify-center">
                <a
                  href={`${app.page}/blob/${source.branch}/${source.file}`}
                  {...AWAY}
                  className="inline-flex h-12 items-center gap-1.5 rounded-full border border-separator bg-cell px-6 text-[15px] font-semibold transition-colors duration-150 outline-none hover:bg-fill-2 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {t("changelog.earlier")}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                  <span className="sr-only"> ({t("a11y.githubWindow")})</span>
                </a>
              </div>
            )}
            {updatedAt && (
              <p className="mt-6 text-center text-sm text-label-2 tabular-nums">
                {t("changelog.synced", { date: formatDate(updatedAt, locale) })}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
