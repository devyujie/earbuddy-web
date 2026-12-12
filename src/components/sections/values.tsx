import { Cpu, Feather, Lock, RefreshCw, type LucideIcon } from "lucide-react";

import { Reveal } from "@/components/motion/Reveal";
import { useI18n } from "@/i18n";
import { renderInline } from "@/lib/markdown";

type Icon = LucideIcon;

/** The four things that make the app what it is, each in a card of its own. */
const VALUES = [
  ["values.feature.read", Feather],
  ["values.feature.native", Cpu],
  ["values.feature.local", Lock],
  ["values.feature.update", RefreshCw],
] as const satisfies readonly (readonly [string, Icon])[];

/** Why the app is worth having, in four statements. */
export function ValuesSection() {
  const { t } = useI18n();

  return (
    <section
      aria-labelledby="values-title"
      className="bg-grouped py-24 transition-colors duration-300 sm:py-36"
    >
      <div className="container-page">
        <Reveal>
          <h2
            id="values-title"
            className="mx-auto max-w-[22em] text-center text-title font-semibold"
          >
            {t("values.title")}
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:mt-20 sm:grid-cols-2">
          {VALUES.map(([prefix, Icon], index) => (
            <Reveal key={prefix} delay={index * 80} className="h-full">
              <article className="h-full rounded-3xl border border-separator bg-cell p-7 sm:p-9">
                <span className="grid size-11 place-items-center rounded-full bg-accent-soft text-accent-text">
                  <Icon className="size-5" aria-hidden="true" strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 text-[21px] font-semibold tracking-[-0.015em]">
                  {t(`${prefix}.title`)}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-label-2">
                  {renderInline(t(`${prefix}.text`))}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
