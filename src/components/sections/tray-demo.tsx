import { ChevronUp, Volume2, Wifi } from "lucide-react";
import type { ReactNode } from "react";

import { createIsland, whenReached } from "@/components/island";
import { useI18n } from "@/i18n";
import { renderInline } from "@/lib/markdown";
import { WARNING_LINE, useDemo, type TrayStyle } from "@/stores/demo";

type Appearance = "dark" | "light";
const FEATURES = ["notify", "device", "reading"] as const;

/** The demonstration's controls, with Base UI's slider and tabs: fetched when reached for. */
export const loadTrayControls = whenReached(() => import("@/components/sections/tray-controls"));

/**
 * The tray icon on the app's own 16-unit grid: the charge as a number, as a battery, or as signal bars. All
 * vector, with no image, so it is sharp at any size.
 */
function TrayGlyph({
  variant,
  charge,
  color,
}: {
  variant: TrayStyle;
  charge: number;
  color: string;
}) {
  // The box the icons beside it have: a tray icon among tray icons, not a button among them.
  const className = "size-4 transition-[fill] duration-300";

  if (variant === "percent") {
    return (
      <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
        <text
          x="8"
          y="12.4"
          textAnchor="middle"
          fontSize={charge >= 100 ? 8.5 : 10}
          fontWeight="600"
          fontFamily="var(--font-sans)"
          fill={color}
        >
          {Math.round(charge)}
        </text>
      </svg>
    );
  }

  if (variant === "battery") {
    const filled = Math.max(1.5, (Math.min(100, Math.max(0, charge)) / 100) * 9.3);
    return (
      <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
        <rect
          x="1"
          y="4.25"
          width="12.2"
          height="7.5"
          rx="2.2"
          fill="none"
          stroke={color}
          strokeWidth="1.4"
        />
        <rect x="13.9" y="6.4" width="1.6" height="3.2" rx="0.8" fill={color} />
        {charge > 0 && <rect x="2.45" y="5.7" width={filled} height="4.6" rx="1.1" fill={color} />}
      </svg>
    );
  }

  const lit = charge <= 0 ? 0 : Math.min(4, Math.ceil(charge / 25));
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      {[5, 8, 11, 14].map((height, at) => (
        <rect
          key={height}
          x={1.2 + at * 3.5}
          y={14.6 - height}
          width="2.5"
          height={height}
          rx="1.25"
          fill={color}
          fillOpacity={at < lit ? 1 : 0.24}
        />
      ))}
    </svg>
  );
}

/**
 * The strip at the foot of a Windows 11 desktop: the running apps in the middle, the tray and the clock at the
 * right. EarBuddy's icon takes the taskbar's own colour, or warns in red under the line.
 *
 * On a page under 600 wide there is no room for the apps to stand in the middle with the tray clear of them at
 * their right, and none between 1024 and 1088 either, where the picture shares its row with the controls and is
 * at its narrowest. There the apps stand at the left, with one of them fewer, as the apps of a narrow taskbar
 * do (`strip-wide`, in the stylesheet, says where there is room).
 */
function Taskbar({
  variant,
  charge,
  appearance,
}: {
  variant: TrayStyle;
  charge: number;
  appearance: Appearance;
}) {
  const below = charge < WARNING_LINE;
  const ink = below ? (appearance === "dark" ? "#ff5a4f" : "var(--warn-deep)") : "var(--tb-ink)";

  return (
    <div
      data-taskbar={appearance}
      aria-hidden="true"
      className="relative flex h-14 items-center bg-(--tb-bg) px-3.5 text-(--tb-ink) transition-colors duration-300"
    >
      <ul className="absolute top-1/2 left-3.5 flex -translate-y-1/2 items-end gap-1.5 strip-wide:left-1/2 strip-wide:-translate-x-1/2">
        {[0, 1, 2].map((at) => (
          <li
            key={at}
            className={
              at === 2
                ? "relative hidden size-10 items-center justify-center strip-wide:flex"
                : "relative flex size-10 items-center justify-center"
            }
          >
            {at === 1 ? (
              <>
                <span className="absolute inset-0 rounded-[7px] bg-(--tb-fill)" />
                <img src="/mark.svg" width="26" height="26" alt="" className="relative" />
                <span className="absolute -bottom-[5px] left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-(--tb-ink)" />
              </>
            ) : (
              <span className="size-7 rounded-[7px] bg-(--tb-soft)" />
            )}
          </li>
        ))}
      </ul>

      <div className="ml-auto flex items-center gap-3 strip-wide:gap-3.5">
        <ChevronUp className="size-3.5" />
        <Wifi className="size-4" />
        <Volume2 className="size-4" />
        <TrayGlyph variant={variant} charge={charge} color={ink} />
        <time className="text-right text-xs leading-[1.25] font-medium tabular-nums">
          14:30
          <br />
          12/11
        </time>
      </div>
    </div>
  );
}

/** What Windows does when the charge goes under the warning line: a notification in the corner. */
function Notification({ title, body }: { title: string; body: ReactNode }) {
  return (
    <div className="absolute right-3 bottom-[4.25rem] w-64 animate-toast rounded-xl border border-separator bg-cell p-3.5 shadow-[0_12px_32px_rgb(0_0_0/0.2)] max-sm:right-2 max-sm:w-[15.5rem]">
      <div className="flex items-center gap-2 text-[13px] font-semibold">
        <img src="/mark.svg" width="18" height="18" alt="" />
        {title}
      </div>
      <p className="mt-1 text-[13px] leading-snug text-label-2">{body}</p>
    </div>
  );
}

const TrayControls = createIsland(loadTrayControls, (Controls) => <Controls />);

/** The tray demonstration: the page's stand-in for the app, not a screenshot of it. */
export function TrayDemo() {
  const { t } = useI18n();
  const style = useDemo((state) => state.style);
  const charge = useDemo((state) => state.charge);
  const taskbar = useDemo((state) => state.taskbar);
  const below = charge < WARNING_LINE;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      {/* A picture to assistive technology: the controls beside it say the same things in words. */}
      <figure
        aria-label={t("tray.example")}
        className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-separator bg-[radial-gradient(120%_110%_at_12%_0%,#a9ccff_0%,#6b9bf2_42%,#3053c4_100%)] shadow-[0_24px_60px_-24px_rgb(0_0_0/0.35)] sm:aspect-[16/10]"
      >
        <div className="absolute inset-x-0 bottom-0" aria-hidden="true">
          {below && (
            <Notification
              title={t("tray.toast.title")}
              body={t("tray.toast.body", { level: charge })}
            />
          )}
          <Taskbar variant={style} charge={charge} appearance={taskbar} />
        </div>
      </figure>

      <TrayControls />

      <dl className="grid gap-8 sm:grid-cols-3 lg:col-span-2">
        {FEATURES.map((feature) => (
          <div key={feature}>
            <dt className="text-[17px] font-semibold tracking-[-0.01em]">
              {t(`tray.feature.${feature}.title`)}
            </dt>
            <dd className="mt-1.5 text-[15px] leading-relaxed text-label-2">
              {renderInline(t(`tray.feature.${feature}.text`))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
