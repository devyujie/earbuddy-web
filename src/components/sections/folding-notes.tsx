import { ChevronDown } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";

import { type Found } from "@/components/sections/changelog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { NOTE_KIND_ORDER } from "@/data/changelog";
import { LOCALE_NAMES, useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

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

/** What is shown of a kind of change before the rest is unfolded. */
const SHOWN = 2;

/** The way an entry is set, under a kind of change. */
const ENTRY =
  "text-[15px] leading-relaxed text-label-2 [&_strong]:font-semibold [&_strong]:text-label";

/**
 * The notes of a release by kind of change, the kinds with news in them first. Of each kind, `SHOWN` entries
 * are on the page; the rest are behind a button that unfolds them, and folds them back.
 *
 * Its own island, as the questions above are: Base UI's collapsible is fetched once the page has settled and
 * not with it. Until then the first entries are on the page; only the unfolding waits for it.
 */
export default function FoldingNotes({ found }: { found: Found }) {
  const { locale, t } = useI18n();
  const { intro, introHtml, groups } = found.notes;

  return (
    <div className="ms flex flex-col gap-8">
      {!found.own && (
        <p className="text-sm text-label-2">
          {t("changelog.fallback", { language: LOCALE_NAMES[found.writtenIn] })}
        </p>
      )}
      {introHtml ? (
        <div
          className="max-w-3xl text-[17px] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: introHtml }}
        />
      ) : (
        intro && <p className="max-w-3xl text-[17px] leading-relaxed">{intro}</p>
      )}
      {/* One kind under another, on a wide page as on a narrow one. */}
      <div className="flex flex-col gap-10">
        {NOTE_KIND_ORDER.flatMap((kind) =>
          groups
            .filter((group) => kindOf(group.kind) === kind)
            .map((group, at) => (
              <Group
                key={`${locale}-${kind}-${at}`}
                title={group.title ?? t(`changelog.kind.${kind}`)}
                chip={CHIP[kind]}
                group={group}
              />
            )),
        )}
      </div>
    </div>
  );
}

type GroupOfNotes = Found["notes"]["groups"][number];

/**
 * The entries of a group, one each. They were drawn into the page as one list, and are taken apart again here
 * by the list's own markers — a list within an entry staying with it — for only some of them are shown at
 * first. Where they do not come apart as many as were written, the list is left whole, as one entry.
 */
function entriesOf({ html, count, items }: GroupOfNotes): ReactNode[] {
  // The entries are the changelog's own Markdown, as HTML drawn when the notes were pulled.
  if (!html) return (items ?? []).map((entry, at) => <li key={at}>{entry}</li>);

  const inside: string[] = [];
  let depth = 0;
  let from = 0;
  for (const marker of html.matchAll(/<(\/?)li\b[^>]*>/g)) {
    if (marker[1]) {
      // The last marker to close is the entry's own: a list within the entry has closed inside it by then.
      if (--depth === 0) inside.push(html.slice(from, marker.index));
    } else if (depth++ === 0) {
      from = marker.index + marker[0].length;
    }
  }
  const taken =
    inside.length === count
      ? inside
      : // The list as it was drawn, without the list around it.
        [html.replace(/^<ul class="ms-list">/, "").replace(/<\/ul>$/, "")];
  return taken.map((entry, at) => <li key={at} dangerouslySetInnerHTML={{ __html: entry }} />);
}

/** Maximum duration (ms) to compensate scroll during the 220ms collapse transition — guarantees termination. */
const FOLD_MAX_MS = 280;
/** How many consecutive still frames end the compensation early. */
const STILL = 6;
/** The visitor taking the page back: the folding goes on, but from there the page is theirs to move. */
const TAKEOVER = ["wheel", "touchstart", "keydown"] as const;

/**
 * One kind of change, and its entries: `SHOWN` of them, the rest behind a button.
 */
function Group({ title, chip, group }: { title: string; chip: string; group: GroupOfNotes }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const entries = entriesOf(group);
  const rest = entries.length - SHOWN;

  /**
   * Folds the rest away while keeping the button steady on screen, with strict bounds so mobile scroll
   * clamping or subpixel DPR rounding can never cause an infinite oscillation loop.
   */
  function fold(): void {
    const was = button.current?.getBoundingClientRect().top;
    setOpen(false);
    if (was === undefined) return;

    const deadline = performance.now() + FOLD_MAX_MS;
    let still = 0;
    let stopped = false;
    let frame = 0;
    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      for (const signal of TAKEOVER) window.removeEventListener(signal, cleanup, true);
    };
    for (const signal of TAKEOVER) {
      window.addEventListener(signal, cleanup, { capture: true, passive: true });
    }
    const follow = (now: number): void => {
      if (stopped || now >= deadline) {
        cleanup();
        return;
      }
      const is = button.current?.getBoundingClientRect().top;
      if (is !== undefined) {
        const delta = is - was;
        // Collapsing above the button only ever pulls it upward (delta < 0). Ignore tiny subpixel noise
        // and stop immediately if the browser clamps scrollY (e.g. at the bottom/top of mobile viewports).
        if (delta < -1) {
          const beforeY = window.scrollY;
          window.scrollBy({ top: delta, behavior: "instant" });
          const moved = Math.abs(window.scrollY - beforeY);
          if (moved < 0.5) {
            cleanup();
            return;
          }
          still = 0;
        } else {
          still += 1;
        }
      }
      if (still < STILL) {
        frame = requestAnimationFrame(follow);
      } else {
        cleanup();
      }
    };
    frame = requestAnimationFrame(follow);
  }

  return (
    <section>
      <h4
        className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold ${chip}`}
      >
        {title}
      </h4>
      <ul className={cn("ms-list mt-4", ENTRY)}>{rest > 0 ? entries.slice(0, SHOWN) : entries}</ul>
      {rest > 0 && (
        <Collapsible
          open={open}
          onOpenChange={(next) => {
            if (next) setOpen(true);
            else fold();
          }}
        >
          {/* Kept in the page while folded — the browser's own search can still find it — and shown all of it without scripts. */}
          <CollapsibleContent hiddenUntilFound className="fold">
            <ul className={cn("ms-list pt-[0.65em]", ENTRY)}>{entries.slice(SHOWN)}</ul>
          </CollapsibleContent>
          <div className="ml-2">
            <CollapsibleTrigger
              ref={button}
              className="mt-3 inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium text-label-2 transition-colors duration-150 outline-none hover:bg-fill-2 hover:text-label focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {open ? t("changelog.collapse") : t("changelog.expand", { count: rest })}
              <ChevronDown
                aria-hidden="true"
                className={cn("size-4 transition-transform duration-200", open && "rotate-180")}
              />
            </CollapsibleTrigger>
          </div>
        </Collapsible>
      )}
    </section>
  );
}
