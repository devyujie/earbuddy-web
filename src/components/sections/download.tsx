import { ArrowRight, Download } from "lucide-react";
import type { ReactNode } from "react";

import { GlassCta, ON_COLOR_TINT } from "@/components/glass/glass-cta";
import { Reveal } from "@/components/motion/Reveal";
import { SITE } from "@/data/site";
import { useI18n } from "@/i18n";
import { formatDate, formatBytes } from "@/lib/format";
import { useRelease } from "@/stores/release";

/** A line of the download's details: what it is, and what it is worth knowing. */
function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-medium text-white/75">{name}</dt>
      <dd className="mt-1.5 text-[15px] leading-relaxed text-white">{children}</dd>
    </div>
  );
}

/** The download: the installer, the portable build, and what is worth knowing before running either. */
export function DownloadSection() {
  const { t, locale } = useI18n();
  const latest = useRelease((state) => state.latest);
  const { installer, portable } = latest;

  if (!installer) return null;

  return (
    <section id="download" aria-labelledby="download-title" className="py-24 sm:py-36">
      <Reveal className="container-page">
        <div className="download-band overflow-hidden rounded-[2rem] px-6 py-14 text-center text-white sm:rounded-[2.5rem] sm:px-12 sm:py-20">
          <p className="text-sm font-semibold text-white/75">{t("download.eyebrow")}</p>
          <h2 id="download-title" className="mt-3 text-title font-semibold">
            {t("download.title")}
          </h2>
          <p className="mt-4 text-lead text-white/80">{t("download.lead")}</p>

          <div className="mt-9 flex flex-col items-center gap-4">
            <GlassCta
              href={installer.url}
              material="tinted"
              size="xl"
              tint={ON_COLOR_TINT}
              icon={<Download aria-hidden="true" />}
            >
              {t("hero.download")}
            </GlassCta>
            <p className="text-sm text-white/80 tabular-nums">
              {t("download.meta", { version: latest.version, size: formatBytes(installer.size) })}
              {latest.date &&
                ` · ${t("download.released", { date: formatDate(latest.date, locale) })}`}
            </p>
          </div>

          <dl className="mx-auto mt-12 grid max-w-[46rem] gap-7 text-left sm:grid-cols-3">
            <Detail name={t("download.installer")}>
              <span className="font-medium break-all">{installer.name}</span>
              <span className="mt-0.5 block text-sm text-white/75">
                {formatBytes(installer.size)}
              </span>
            </Detail>

            <Detail name={t("download.portable")}>
              {portable ? (
                <>
                  <a className="link-inverse font-medium break-all" href={portable.url}>
                    {portable.name}
                  </a>
                  <span className="mt-0.5 block text-sm text-white/75">
                    {formatBytes(portable.size)} · {t("download.portableHint")}
                  </span>
                </>
              ) : (
                <span className="text-white/75">{t("download.portableHint")}</span>
              )}
            </Detail>

            <Detail name={t("download.requirements")}>
              <span className="text-sm leading-relaxed text-white/90">
                {t("download.requirementsValue")}
              </span>
            </Detail>
          </dl>

          <p className="mx-auto mt-10 max-w-[40rem] rounded-2xl bg-white/10 px-5 py-4 text-left text-sm leading-relaxed text-white/90">
            <span className="font-semibold text-white">{t("download.smartscreen.title")}</span>{" "}
            {t("download.smartscreen.text")}
          </p>

          <p className="mt-8 text-sm text-white/80">
            {t("download.upgrade")}{" "}
            <a
              className="link-inverse inline-flex items-center gap-1 font-medium"
              href={SITE.app.releases}
            >
              {t("download.releases")}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </a>
          </p>
        </div>
      </Reveal>
    </section>
  );
}
