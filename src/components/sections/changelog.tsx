import { Badge } from "@/components/ui/badge";
import { NOTE_KIND_ORDER, releaseFeed, type Notes, type Release } from "@/data/releases";
import { LOCALE_NAMES, useI18n, type Locale } from "@/i18n";
import { formatDate } from "@/lib/format";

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

/** A version's notes, and where they were written. `own` is whether they are the reader's own language. */
type Found = { notes: Notes; own: boolean; writtenIn: Locale };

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
const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** The notes of a release by kind of change, the kinds with news in them first. */
function NotesIn({ found }: { found: NonNullable<ReturnType<typeof notesOf>> }) {
  const { t } = useI18n();
  const { intro, introHtml, groups } = found.notes;

  return (
    <div className="flex flex-col gap-8">
      {!found.own && (
        <p className="text-sm text-label-2">
          {t("changelog.fallback", { language: LOCALE_NAMES[found.writtenIn] })}
        </p>
      )}
      {introHtml ? (
        <div
          className="ms text-[17px] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: introHtml }}
        />
      ) : (
        intro && <p className="text-[17px] leading-relaxed">{intro}</p>
      )}
      {NOTE_KIND_ORDER.flatMap((kind) =>
        groups
          .filter((group) => kindOf(group.kind) === kind)
          .map((group, at) => (
            <section key={`${kind}-${at}`}>
              <h4
                className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold ${CHIP[kind]}`}
              >
                {group.title ?? t(`changelog.kind.${kind}`)}
              </h4>
              {/* The entries are the changelog's own Markdown, as HTML drawn when the notes were pulled. */}
              {group.html ? (
                <div
                  className="ms mt-4 text-[15px] leading-relaxed text-label-2 [&_strong]:font-semibold [&_strong]:text-label"
                  dangerouslySetInnerHTML={{ __html: group.html }}
                />
              ) : (
                <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-label-2">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          )),
      )}
    </div>
  );
}

/** A version, and what it changed. */
function ReleaseEntry({ release, locale }: { release: Release; locale: Locale }) {
  const { t } = useI18n();
  const found = notesOf(release, locale);

  return (
    <article className="rounded-[2rem] border border-separator bg-cell p-6 sm:p-10">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Badge className="rounded-full px-3 tabular-nums">v{release.version}</Badge>
        <h3 className="text-xl font-semibold tracking-[-0.01em] sm:text-2xl">{release.title}</h3>
        {release.prerelease && (
          <Badge variant="secondary" className="rounded-full">
            {t("changelog.prerelease")}
          </Badge>
        )}
      </header>

      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-label-2 tabular-nums">
        {release.date && <time dateTime={release.date}>{formatDate(release.date, locale)}</time>}
        {found && <span>{t("changelog.count", { count: changeCount(found.notes) })}</span>}
        <a className="link font-medium" href={release.url} {...external}>
          {t("changelog.release")}
          <span className="sr-only"> ({t("a11y.githubWindow")})</span>
        </a>
      </p>

      <div className="mt-8">
        {found ? (
          <NotesIn found={found} />
        ) : (
          <p className="text-[15px] leading-relaxed text-label-2">{t("changelog.noNotes")}</p>
        )}
      </div>
    </article>
  );
}

/**
 * What the newest release changed. It is the one release on the page; every other is one link away, on GitHub.
 *
 * This part of the page is not hydrated: it is drawn before the page is served and stays as it is.
 */
export function ChangelogSection() {
  const { t, locale } = useI18n();
  const { updatedAt, source, app, releases } = releaseFeed;
  const newest = releases[0];

  return (
    <section id="changelog" aria-labelledby="changelog-title" className="py-24 sm:py-36">
      <div className="container-page">
        <header className="mx-auto max-w-[44rem] text-center">
          <p className="text-sm font-semibold text-accent-text">{t("changelog.eyebrow")}</p>
          <h2 id="changelog-title" className="mt-3 text-title font-semibold">
            {t("changelog.title")}
          </h2>
        </header>

        {newest && (
          <div className="mx-auto mt-14 max-w-[58rem] sm:mt-20">
            <ReleaseEntry release={newest} locale={locale} />
            <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
              {updatedAt && (
                <span className="text-label-2 tabular-nums">
                  {t("changelog.synced", { date: formatDate(updatedAt, locale) })}
                </span>
              )}
              <a
                className="link font-medium"
                href={`${app.page}/blob/${source.branch}/${source.file}`}
                {...external}
              >
                {t("changelog.viewAll")}
                <span className="sr-only"> ({t("a11y.githubWindow")})</span>
              </a>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
