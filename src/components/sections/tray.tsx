import { Reveal } from "@/components/motion/Reveal";
import { TrayDemo } from "@/components/sections/tray-demo";
import { useI18n } from "@/i18n";
import { renderInline } from "@/lib/markdown";

/** The tray, which is where the app is seen most: explained, and there to play with. */
export function TraySection() {
  const { t } = useI18n();

  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="bg-grouped py-24 transition-colors duration-300 sm:py-36"
    >
      <div className="container-page">
        <Reveal>
          <header className="mx-auto max-w-[44rem] text-center">
            <p className="text-sm font-semibold text-accent-text">{t("tray.eyebrow")}</p>
            <h2 id="features-title" className="mt-3 text-title font-semibold">
              {t("tray.title")}
            </h2>
            <p className="mt-4 text-lead text-label-2">{renderInline(t("tray.lead"))}</p>
          </header>
        </Reveal>

        <Reveal className="mt-14 sm:mt-20">
          <TrayDemo />
        </Reveal>
      </div>
    </section>
  );
}
