import { Download } from "lucide-react";
import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/Reveal";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { useI18n } from "@/i18n";
import { formatDate, formatBytes } from "@/lib/format";
import { useRelease } from "@/stores/release";

/** One line of what is worth knowing: its name above what it is on a phone, and beside it with more room. */
function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 px-5 py-6 sm:flex-row sm:items-baseline sm:gap-8 sm:px-8 sm:py-5">
      <dt className="text-sm font-medium text-white/90 sm:w-24 sm:shrink-0">{name}</dt>
      <dd className="min-w-0 text-[15px] leading-relaxed text-white">{children}</dd>
    </div>
  );
}

/** The download: the installer, the portable build, and which Windows it runs on. */
export function DownloadSection() {
  const { t, locale } = useI18n();
  const latest = useRelease((state) => state.latest);
  const { installer, portable } = latest;

  if (!installer) return null;

  return (
    <section id="download" aria-labelledby="download-title" className="py-24 sm:py-36">
      <Reveal className="container-page">
        <div className="download-band overflow-hidden rounded-[2rem] px-6 py-14 text-center text-white sm:rounded-[2.5rem] sm:px-12 sm:py-20">
          <h2 id="download-title" className="text-title font-semibold">
            {t("download.title")}
          </h2>
          <p className="mx-auto mt-4 max-w-[34em] text-lead text-white/80">{t("download.lead")}</p>

          <div className="mt-9 flex flex-col items-center gap-4">
            <RainbowButton href={installer.url} size="lg" icon={<Download aria-hidden="true" />}>
              {t("hero.download")}
            </RainbowButton>
            {latest.date && (
              <p className="text-sm text-white/80 tabular-nums">
                {t("download.meta", {
                  version: latest.version,
                  size: formatBytes(installer.size),
                  date: formatDate(latest.date, locale),
                })}
              </p>
            )}
          </div>

          <dl className="mx-auto mt-12 max-w-[40rem] divide-y divide-white/10 rounded-2xl bg-white/10 text-left sm:mt-14">
            <Detail name={t("download.installer")}>
              <a
                className="font-medium break-all underline-offset-4 hover:underline"
                href={installer.url}
              >
                {installer.name}
              </a>
            </Detail>
            <Detail name={t("download.portable")}>
              {portable ? (
                <>
                  <a
                    className="font-medium break-all underline-offset-4 hover:underline"
                    href={portable.url}
                  >
                    {portable.name}
                  </a>{" "}
                  {/* Kept whole: on a narrow page it goes under the name, not broken in the middle. */}
                  <span className="whitespace-nowrap text-white/90">
                    · {t("download.portableHint")}
                  </span>
                </>
              ) : (
                <span className="text-white/90">{t("download.portableHint")}</span>
              )}
            </Detail>
            <Detail name={t("download.requirements")}>{t("download.requirementsValue")}</Detail>
          </dl>
        </div>
      </Reveal>
    </section>
  );
}
