import { ArrowRight, Download } from "lucide-react";

import { ACCENT_TINT, GlassCta } from "@/components/glass/glass-cta";
import { HomePreview } from "@/components/hero/home-preview";
import { TypedTagline } from "@/components/hero/typed-tagline";
import { SITE } from "@/data/site";
import { useI18n } from "@/i18n";
import { formatBytes } from "@/lib/format";
import { renderInline } from "@/lib/markdown";
import { useRelease } from "@/stores/release";

/** The page's opening: what EarBuddy is, the download, and the home page it opens on. */
export function Hero() {
  const { t } = useI18n();
  const latest = useRelease((state) => state.latest);
  const { installer, portable } = latest;
  const phrases = t("hero.typed").split("|");

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-clip pt-[7.5rem] pb-16 sm:pt-40 sm:pb-24"
    >
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem]"
      />

      <div className="container-page flex flex-col items-center text-center">
        <a
          href="#changelog"
          className="group inline-flex h-8 items-center gap-1 rounded-full bg-fill-2 pr-2.5 pl-3.5 text-sm font-medium text-label-2 transition-colors duration-150 outline-none hover:text-label focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("hero.badge", { version: latest.version })}
          <ArrowRight
            aria-hidden="true"
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
          />
        </a>

        <h1 id="hero-title" className="mt-6 max-w-[12em] text-display font-semibold">
          {t("hero.title")}
        </h1>

        <TypedTagline phrases={phrases} />

        <p className="mt-7 max-w-[34em] text-lead text-label-2">{renderInline(t("hero.lead"))}</p>

        <div className="mt-9 flex flex-col items-center gap-4">
          {installer && (
            <GlassCta
              href={installer.url}
              material="tinted"
              size="lg"
              tint={ACCENT_TINT}
              icon={<Download aria-hidden="true" />}
            >
              {t("hero.download")}
            </GlassCta>
          )}

          <p className="text-sm text-label-2 tabular-nums">
            {t("hero.version", { version: latest.version })}
            {installer && ` · ${formatBytes(installer.size)}`} · {t("hero.os")}
          </p>

          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium">
            {portable && (
              <li>
                <a className="link" href={portable.url}>
                  {t("hero.portable")}
                </a>
              </li>
            )}
            <li>
              <a className="link" href={SITE.app.page} target="_blank" rel="noopener noreferrer">
                {t("hero.github")}
                <span className="sr-only"> ({t("a11y.githubWindow")})</span>
              </a>
            </li>
          </ul>
        </div>

        <p className="mt-6 text-sm text-label-2">{t("hero.free")}</p>
      </div>

      <div className="container-page mt-16 sm:mt-24">
        <HomePreview />
      </div>
    </section>
  );
}
