import { ChevronDown } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { releaseFeed, NOTE_KIND_ORDER, type Notes, type Release } from "@/data/releases";
import { LOCALE_NAMES, useI18n, type Locale } from "@/i18n";
import { formatDate } from "@/lib/format";
import { renderEntryList } from "@/server/markdown";

type Kind = (typeof NOTE_KIND_ORDER)[number];

/** The chip each kind of change is named on. */
const CHIP: Record<Kind, string> = {
  features: "bg-charge-soft text-charge-text",
  improvements: "bg-accent-soft text-accent-text",
  fixes: "bg-fill-2 text-fix",
  chores: "bg-fill-2 text-label-2",
  other: "bg-fill-2 text-label-2",
};

/** A kind the site does not know is shown as "other", so nothing a changelog does in future is lost. */
const kindOf = (kind: string): Kind => (kind in CHIP ? (kind as Kind) : "other");

/** Where a link to a comparison names the version it compares against: `…/compare/v1.2.0...v1.2.1`. */
const COMPARE_BASE = /\/compare\/(.+?)\.\.\./;

/**
 * A version's notes in the reader's language; in the other one only where that one is missing.
 * `own` says which of the two happened.
 */
function notesOf(
  release: Release,
  locale: Locale,
): { notes: Notes; own: boolean; writtenIn: "zh" | "en" } | null {
  const own = locale === "en" ? "en" : "zh";
  const other = own === "en" ? "zh" : "en";
  const available = release.notes;
  if (available?.[own]) return { notes: available[own], own: true, writtenIn: own };
  const fallback = available?.[other] ?? available?.und;
  return fallback ? { notes: fallback, own: false, writtenIn: other } : null;
}

const changeCount = (notes: Notes) =>
  notes.groups.reduce((total, group) => total + group.items.length, 0);

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** One release on the timeline. `open` is whether its notes stand open to begin with. */
export function ReleaseEntry({
  release,
  locale,
  open,
}: {
  release: Release;
  locale: Locale;
  open: boolean;
}) {
  const { t } = useI18n();
  const short = release.version.split(".").slice(0, 2).join(".");
  const found = notesOf(release, locale);
  const comparedWith = COMPARE_BASE.exec(release.compare ?? "")?.[1];

  return (
    <li className="relative pb-14 last:pb-0">
      {/* The release's place on the line. */}
      <span
        aria-hidden="true"
        className="absolute inset-s-[calc(-2rem-5px)] top-[13px] size-[9px] rounded-full bg-accent-fill ring-4 ring-background sm:inset-s-[calc(-2.5rem-5px)]"
      />

      <div className="flex flex-wrap items-center gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-separator bg-cell text-[15px] font-bold tabular-nums">
          {short}
        </span>
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{release.title}</h3>
          <p className="text-sm text-label-2 tabular-nums">
            {release.date && formatDate(release.date, locale)}
            {found && ` · ${t("changelog.count", { count: changeCount(found.notes) })}`}
          </p>
        </div>
        {release.prerelease && (
          <Badge variant="secondary" className="rounded-full">
            {t("changelog.prerelease")}
          </Badge>
        )}
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-medium">
        <li>
          <a className="link" href={release.url} {...external}>
            {t("changelog.release")}
            <span className="sr-only"> ({t("a11y.githubWindow")})</span>
          </a>
        </li>
        {release.compare && comparedWith && (
          <li>
            <a className="link" href={release.compare} {...external}>
              {t("changelog.compare", { version: comparedWith })}
              <span className="sr-only"> ({t("a11y.githubWindow")})</span>
            </a>
          </li>
        )}
      </ul>

      <details className="group mt-4" open={open}>
        <summary className="inline-flex h-9 list-none items-center gap-1.5 rounded-full bg-fill-2 px-3.5 text-sm font-medium text-label-2 transition-colors hover:text-label [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">
            {t("changelog.updates.show", { version: short })}
          </span>
          <span className="hidden group-open:inline">
            {t("changelog.updates.hide", { version: short })}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-open:rotate-180"
          />
        </summary>

        <div className="pt-6">
          {found ? (
            <NotesIn found={found} />
          ) : (
            <p className="text-[15px] leading-relaxed text-label-2">{t("changelog.noNotes")}</p>
          )}
        </div>
      </details>
    </li>
  );
}

/** A release's notes by kind of change, newest kind of news first. */
function NotesIn({ found }: { found: NonNullable<ReturnType<typeof notesOf>> }) {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-7">
      {!found.own && (
        <p className="text-sm text-label-2">
          {t("changelog.fallback", {
            language: found.writtenIn === "en" ? LOCALE_NAMES.en : LOCALE_NAMES["zh-CN"],
          })}
        </p>
      )}
      {found.notes.intro && <p className="text-[17px] leading-relaxed">{found.notes.intro}</p>}
      {NOTE_KIND_ORDER.flatMap((kind) =>
        found.notes.groups
          .filter((group) => kindOf(group.kind) === kind)
          .map((group, at) => (
            <section key={`${kind}-${at}`}>
              <h4
                className={`inline-flex h-7 items-center rounded-full px-2.5 text-xs font-semibold ${CHIP[kind]}`}
              >
                {group.title ?? t(`changelog.kind.${kind}`)}
              </h4>
              {/* The entries are the changelog's own Markdown, rendered when the site was built. */}
              <div
                className="ms mt-3 text-[15px] leading-relaxed text-label-2 [&_strong]:text-label"
                dangerouslySetInnerHTML={{ __html: renderEntryList(group.items) }}
              />
            </section>
          )),
      )}
    </div>
  );
}

/**
 * What every release changed, newest first, along a line.
 *
 * This part of the page is not hydrated: it is written into the HTML when the site is built and stays as it
 * is. Only the newest release is in the page. The rest are one file away, which the page's script fetches
 * when the visitor asks for it, and puts on the line after the newest.
 */
export function ChangelogSection() {
  const { t, locale } = useI18n();
  const { updatedAt, source, app, releases } = releaseFeed;
  const [newest, ...earlier] = releases;

  return (
    <section id="changelog" aria-labelledby="changelog-title" className="py-24 sm:py-36">
      <div className="container-page">
        <header className="mx-auto max-w-[44rem] text-center">
          <p className="text-sm font-semibold text-accent-text">{t("changelog.eyebrow")}</p>
          <h2 id="changelog-title" className="mt-3 text-title font-semibold">
            {t("changelog.title")}
          </h2>
          <p className="mt-4 text-lead text-label-2">{t("changelog.lead")}</p>
          {updatedAt && (
            <p className="mt-4 text-sm text-label-2 tabular-nums">
              {t("changelog.synced", { date: formatDate(updatedAt, locale) })}
            </p>
          )}
        </header>

        {newest && (
          <div className="mx-auto mt-16 max-w-[46rem] sm:mt-20">
            <p className="mb-6 text-sm font-semibold text-accent-text">{t("changelog.newer")}</p>
            <ol id="changelog-list" className="relative border-s border-separator ps-8 sm:ps-10">
              <ReleaseEntry release={newest} locale={locale} open />
            </ol>
          </div>
        )}

        {earlier.length > 0 && (
          <p className="mt-10 text-center">
            <button
              type="button"
              data-changelog-more
              data-history={`${import.meta.env.BASE_URL}changelog/${locale}.json`}
              data-loading={t("changelog.loading")}
              data-failed={t("changelog.failed")}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-separator bg-cell px-6 text-[15px] font-semibold transition-colors duration-150 outline-none hover:bg-fill-2 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-70"
            >
              <ChevronDown aria-hidden="true" className="size-4" />
              {t("changelog.more", { count: earlier.length })}
            </button>
          </p>
        )}

        <p className="mt-10 text-center">
          <a
            className="link text-sm font-medium"
            href={`${app.page}/blob/${source.branch}/${source.file}`}
            {...external}
          >
            {t("changelog.viewAll")}
            <span className="sr-only"> ({t("a11y.githubWindow")})</span>
          </a>
        </p>
      </div>
    </section>
  );
}
