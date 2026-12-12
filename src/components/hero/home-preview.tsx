import { Bluetooth, House, Info, SlidersHorizontal } from "lucide-react";
import type { CSSProperties } from "react";

import { EarbudsIcon } from "@/components/icons/earbuds-icon";
import { useI18n } from "@/i18n";
import { formatDuration } from "@/lib/format";

/** What the illustration shows: two earbuds, each with its own charge, and today's use in minutes. */
const LEFT = 76;
const RIGHT = 62;
const TODAY = 96;
const WEEKS = 52;
const CELL = 3.2;

/**
 * One charge ring, as the app's home page draws it: a track, and an arc that sweeps to the charge when the
 * page opens.
 *
 * The sweep is a cover (the arc again, in the track's colour) turning out of its way. A turn is something the
 * compositor animates on its own, so the sweep costs the main thread nothing — where animating the arc's own
 * length had it drawn again, sixty times a second, on the main thread.
 */
function Ring({ level, label }: { level: number; label: string }) {
  const arc = {
    cx: 50,
    cy: 50,
    r: 42,
    pathLength: 100,
    fill: "none",
    strokeWidth: 9,
    strokeLinecap: "round",
    strokeDasharray: `${level} ${100 - level}`,
  } as const;

  return (
    <div className="relative aspect-square w-[clamp(7.25rem,23vw,11.5rem)]">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="42"
          pathLength={100}
          fill="none"
          strokeWidth={9}
          className="stroke-ring-track"
        />
        <circle {...arc} className="stroke-charge" />
      </svg>
      {/* Turned by the rest of the circle past the charge, the cover ends up lying over the track, unseen. */}
      <svg
        viewBox="0 0 100 100"
        className="ring-uncover absolute inset-0 size-full -rotate-90"
        style={{ "--sweep": `${360 - level * 3.6}deg` } as CSSProperties}
        aria-hidden="true"
      >
        <circle {...arc} className="stroke-ring-track" />
      </svg>
      <EarbudsIcon className="absolute inset-[25%] text-label" />
      <div className="absolute inset-x-0 top-[108%] flex flex-col items-center gap-0.5">
        <span className="text-xs font-medium text-label-2">{label}</span>
        <span className="text-2xl font-semibold tracking-[-0.02em] tabular-nums">{level}%</span>
      </div>
    </div>
  );
}

/**
 * A year of use: for each of 52 weeks and 7 days, 0 for no use and 1 to 3 for how much. The numbers are
 * made up once, by a fixed sequence, so the picture is the same on every visit and in the pre-render.
 */
function makeYearOfUse(): Int8Array {
  const cells = new Int8Array(WEEKS * 7);
  let seed = 11;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let week = 0; week < WEEKS; week++) {
    // Little to show for the first weeks, as with a newly installed app; most days after that.
    const likelihood = week < 14 ? 0.04 : Math.min(0.92, 0.3 + (week - 14) * 0.035);
    for (let day = 0; day < 7; day++) {
      const weekend = day === 0 || day === 6 ? 0.6 : 1;
      cells[week * 7 + day] = next() < likelihood * weekend ? 1 + Math.floor(next() * 3) : 0;
    }
  }
  return cells;
}

const YEAR_OF_USE = makeYearOfUse();
const shade = (level: number) =>
  level === 0
    ? "var(--ring-track)"
    : `color-mix(in oklab, var(--charge) ${level * 34}%, var(--ring-track))`;

/**
 * The days of one shade as a single path: a year is 364 days, and a path is one node in the page where a
 * rectangle apiece would be 364.
 */
function shadePath(wanted: number): string {
  let path = "";
  for (const [index, cell] of YEAR_OF_USE.entries()) {
    if (cell !== wanted) continue;
    const x = ((index / 7) * CELL).toFixed(1);
    const y = ((index % 7) * CELL).toFixed(1);
    path += `M${x} ${y}h2.5v2.5h-2.5z`;
  }
  return path;
}

const SHADE_PATHS = [0, 1, 2, 3].map(shadePath);

function YearOfUse() {
  return (
    <svg
      viewBox={`0 0 ${WEEKS * CELL - 0.8} ${7 * CELL - 0.8}`}
      className="h-auto w-full"
      aria-hidden="true"
    >
      {SHADE_PATHS.map((d, level) => (
        <path key={level} d={d} fill={shade(level)} />
      ))}
    </svg>
  );
}

/** The sidebar of the app's window, as four rows of the sizes its own four pages take. */
const SIDEBAR = [House, Bluetooth, SlidersHorizontal, Info] as const;
const SIDEBAR_WIDTHS = ["w-9", "w-12", "w-8", "w-10"] as const;

/** The three controls at the right of a window's title bar: minimise, maximise, close. */
const WINDOW_CONTROLS = ["M0 6h10", "M12 1.5h9v9h-9z", "M26 1.5l9 9M35 1.5l-9 9"] as const;

/**
 * An illustration of the home page, drawn rather than photographed: it weighs no download, takes the page's
 * appearance, and is described for anyone who cannot see it. It is not a screenshot of the app.
 */
export function HomePreview() {
  const { t, locale } = useI18n();

  return (
    <figure aria-label={t("illustration.home")} className="mx-auto w-full max-w-[54rem]">
      <div
        aria-hidden="true"
        className="overflow-hidden rounded-3xl border border-separator bg-cell shadow-[0_30px_80px_-30px_rgb(0_0_0/0.28),0_2px_6px_rgb(0_0_0/0.05)] [contain:paint]"
      >
        <div className="flex h-11 items-center gap-2.5 border-b border-separator px-4">
          <img src="/mark.svg" width="18" height="18" alt="" />
          <span className="text-[13px] font-semibold tracking-[-0.01em]">EarBuddy</span>
          <svg
            viewBox="0 0 37 12"
            width="37"
            height="12"
            className="ml-auto stroke-label-3"
            fill="none"
            strokeWidth="1"
            strokeLinecap="round"
          >
            {WINDOW_CONTROLS.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        </div>

        <div className="flex">
          <ul className="hidden w-40 shrink-0 flex-col gap-1 border-r border-separator p-3 sm:flex">
            {SIDEBAR.map((Icon, index) => (
              <li key={index}>
                <span
                  className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 ${index === 0 ? "bg-fill-2" : ""}`}
                >
                  <Icon className="size-4 text-label" strokeWidth={1.75} />
                  <span
                    className={`h-2.5 rounded-full ${index === 0 ? "bg-fill" : "bg-fill-2"} ${SIDEBAR_WIDTHS[index]}`}
                  />
                </span>
              </li>
            ))}
          </ul>

          <div className="flex min-w-0 flex-1 flex-col items-center px-6 pt-8 pb-8 sm:px-10 sm:pb-10">
            <div className="flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="text-[15px] font-semibold tracking-[-0.01em] sm:text-lg">
                Buds&nbsp;Pro
              </span>
              <span className="flex items-center gap-1.5 text-xs text-label-2">
                <span className="size-2 rounded-full bg-charge" />
                {t("illustration.connected")}
                <span className="hidden sm:inline">
                  · {t("illustration.every", { seconds: 5 })}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-[14%] pt-10 pb-12 sm:gap-[22%] sm:pt-14 sm:pb-16">
              <Ring level={LEFT} label="L" />
              <Ring level={RIGHT} label="R" />
            </div>

            <div className="flex w-full max-w-[30rem] flex-col gap-2.5 pt-6">
              <div className="flex items-baseline justify-between text-[13px]">
                <span className="font-semibold">{t("illustration.usage")}</span>
                <span className="text-label-2">
                  {t("illustration.today", { time: formatDuration(TODAY, locale) })}
                </span>
              </div>
              <YearOfUse />
              <div className="flex items-center gap-1 text-[11px] text-label-2">
                <span className="me-0.5">{t("illustration.less")}</span>
                {[0, 1, 2, 3].map((level) => (
                  <span
                    key={level}
                    className="size-2.5 rounded-[3px]"
                    style={{ background: level ? shade(level) : "var(--ring-track)" }}
                  />
                ))}
                <span className="ms-0.5">{t("illustration.more")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
