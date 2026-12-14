import {
  AudioLines,
  Bluetooth,
  CalendarRange,
  Circle,
  Hand,
  Info,
  Palette,
  Search,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Shot } from "@/components/media/shot";
import { Reveal } from "@/components/motion/Reveal";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/zh-CN";
import { renderInline } from "@/lib/markdown";
import { CARD_SHOT_SIZES, HERO_SHOT_SIZES } from "@/lib/shot-preload";

type Icon = LucideIcon;

/** One thing a page does: an icon, a line, and a sentence. */
function Feature({ icon: Icon, title, text }: { icon: Icon; title: string; text: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-charge-soft text-charge-text">
        <Icon className="size-5" aria-hidden="true" strokeWidth={1.75} />
      </span>
      <div>
        <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h3>
        <p className="mt-1 text-[15px] leading-relaxed text-label-2">{text}</p>
      </div>
    </li>
  );
}

const HOME_FEATURES = [
  ["home.feature.ring", Circle],
  ["home.feature.volume", AudioLines],
  ["home.feature.drag", Hand],
  ["home.feature.usage", CalendarRange],
] as const satisfies readonly (readonly [string, Icon])[];

/** The two pages after the home page, and what is worth saying about each. */
const PAGES = [
  {
    page: "devices",
    points: [
      ["devices.feature.row.text", Bluetooth],
      ["devices.feature.empty.text", Info],
    ],
  },
  {
    page: "settings",
    points: [
      ["settings.feature.search.text", Search],
      ["settings.feature.heatmap.text", Palette],
      ["settings.feature.all.text", SlidersHorizontal],
    ],
  },
] as const satisfies readonly {
  page: "devices" | "settings";
  points: readonly (readonly [MessageKey, Icon])[];
}[];

/** Everything the app shows, in the order it shows it: the home page first, then devices and settings. */
export function ScreensSection() {
  const { t } = useI18n();

  return (
    <section id="screens" aria-labelledby="screens-title" className="py-24 sm:py-36">
      <div className="container-page">
        <Reveal>
          <header className="mx-auto max-w-[44rem] text-center">
            <p className="text-sm font-semibold text-accent-text">{t("screens.eyebrow")}</p>
            <h2 id="screens-title" className="mt-3 text-title font-semibold">
              {t("screens.title")}
            </h2>
            <p className="mt-4 text-lead text-label-2">{t("screens.lead")}</p>
          </header>
        </Reveal>

        <Reveal className="mx-auto mt-14 max-w-[56rem] sm:mt-20">
          <div className="rounded-[1rem] border border-separator bg-cell p-1.5 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.3)] sm:rounded-[1.375rem] sm:p-2.5">
            <Shot page="home" alt={t("home.shot.alt")} sizes={HERO_SHOT_SIZES} />
          </div>
        </Reveal>

        <Reveal className="mx-auto mt-12 max-w-[50rem] sm:mt-16">
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {HOME_FEATURES.map(([prefix, icon]) => (
              <Feature
                key={prefix}
                icon={icon}
                title={t(`${prefix}.title`)}
                text={renderInline(t(`${prefix}.text`))}
              />
            ))}
          </ul>
        </Reveal>

        <div className="mx-auto mt-24 grid max-w-[56rem] gap-20 sm:mt-32 lg:grid-cols-2 lg:gap-10">
          {PAGES.map(({ page, points }) => (
            <Reveal key={page} className="flex flex-col">
              <h3 className="text-xl font-semibold tracking-[-0.01em] sm:text-2xl">
                {t(`${page}.title`)}
              </h3>
              <Shot
                page={page}
                alt={t(`${page}.shot.alt`)}
                sizes={CARD_SHOT_SIZES}
                className="mt-6 border border-separator shadow-[0_20px_50px_-24px_rgb(0_0_0/0.3)]"
              />
              <ul className="mt-7 flex flex-col gap-4">
                {points.map(([key, icon]) => (
                  <li key={key} className="flex gap-3.5">
                    <PointIcon icon={icon} />
                    <span className="text-[15px] leading-relaxed text-label-2">
                      {renderInline(t(key))}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function PointIcon({ icon: Icon }: { icon: Icon }) {
  return (
    <Icon
      aria-hidden="true"
      className="mt-0.5 size-5 shrink-0 text-charge-text"
      strokeWidth={1.75}
    />
  );
}
