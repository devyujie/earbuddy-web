import { Download } from "lucide-react";

import { TypedTagline } from "@/components/hero/typed-tagline";
import { Shot } from "@/components/media/shot";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { useI18n } from "@/i18n";
import { renderInline } from "@/lib/markdown";
import { HERO_SHOT_SIZES } from "@/lib/shot-preload";
import { useRelease } from "@/stores/release";

/** The page's opening: what EarBuddy is, the download, and the app's own home page. */
export function Hero() {
  const { t } = useI18n();
  const latest = useRelease((state) => state.latest);
  const { installer } = latest;
  const phrases = t("hero.typed").split("|");

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-clip pt-[10.5rem] pb-16 sm:pt-[13.5rem] sm:pb-24"
    >
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem]"
      />

      <div className="container-page flex flex-col items-center text-center">
        <h1 id="hero-title" className="max-w-[12em] text-display font-semibold">
          {t("hero.title")}
        </h1>

        <TypedTagline phrases={phrases} />

        <p className="mt-8 max-w-[34em] text-lead text-label-2 sm:mt-10">
          {renderInline(t("hero.lead"))}
        </p>

        {/* The version it offers is said in the button itself: one thing fewer above the headline. */}
        {installer && (
          <RainbowButton
            href={installer.url}
            className="mt-12 sm:mt-14"
            icon={<Download aria-hidden="true" />}
          >
            {t("hero.download")}
            <span className="tabular-nums opacity-70">
              {t("hero.version", { version: latest.version })}
            </span>
          </RainbowButton>
        )}

        <p className="mt-4 text-sm text-label-2">{t("hero.free")}</p>
      </div>

      {/* The app itself, as its home page opens: a screenshot, in the appearance in effect. */}
      <div className="container-page mt-14 sm:mt-20">
        <Shot
          page="home"
          alt={t("home.shot.alt")}
          priority
          sizes={HERO_SHOT_SIZES}
          className="shadow-[0_40px_90px_-40px_rgb(0_0_0/0.4)] ring-1 ring-separator sm:rounded-[0.875rem]"
        />
      </div>
    </section>
  );
}
