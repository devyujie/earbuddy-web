import { Slider } from "@base-ui/react/slider";
import type { ReactNode } from "react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import { WARNING_LINE, useDemo, type TrayStyle } from "@/stores/demo";

type Appearance = "dark" | "light";
const STYLES: readonly TrayStyle[] = ["percent", "battery", "signal"];
const APPEARANCES: readonly Appearance[] = ["dark", "light"];

/** A thumb to pull along a track, with the warning line marked on it. */
function ChargeSlider({
  charge,
  onChange,
  label,
}: {
  charge: number;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <Slider.Root
      value={charge}
      onValueChange={(value) => onChange(Array.isArray(value) ? (value[0] ?? 0) : value)}
      min={0}
      max={100}
      step={1}
      className="relative flex h-11 w-full touch-none select-none"
    >
      <Slider.Control className="w-full">
        <Slider.Track className="relative h-1.5 w-full rounded-full bg-fill before:absolute before:inset-y-[-6px] before:start-[20%] before:w-0.5 before:bg-label-3 before:content-['']">
          <Slider.Indicator
            className={cn(
              "rounded-full transition-colors duration-300",
              charge < WARNING_LINE ? "bg-(--warn-deep) dark:bg-warn" : "bg-charge",
            )}
          />
          {/* The thumb carries the slider's input, and an input is what takes a name. */}
          <Slider.Thumb
            aria-label={label}
            className="relative z-10 size-7 -translate-x-1/2 rounded-full bg-white shadow-[0_1px_4px_rgb(0_0_0/0.25),0_0_0_0.5px_rgb(0_0_0/0.08)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-[#f5f5f7]"
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}

/**
 * One choice out of a few, as tabs: a track with the choices side by side, each as wide as the others, and
 * the one chosen lifted out of it in white (shadcn's Tabs, on Base UI, which moves between them with the
 * arrow keys as well as with a pointer).
 */
function Choice<Value extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  options: readonly { value: Value; label: string }[];
}) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as Value)}>
      <TabsList aria-label={label} className="w-full">
        {options.map((option) => (
          <TabsTrigger key={option.value} value={option.value} className="flex-1 py-1.5">
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

function Control({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2.5 text-sm font-medium text-label-2">{label}</div>
      {children}
    </div>
  );
}

/**
 * The demonstration's controls: the charge, the style of the icon, and the appearance of the taskbar.
 *
 * They are their own island, so Base UI's slider and tabs are fetched once the visitor reaches for the page,
 * and not with it. Until then the controls are what they look like, and beside them the picture already says
 * what each of them does.
 */
export default function TrayControls() {
  const { t } = useI18n();
  const style = useDemo((state) => state.style);
  const charge = useDemo((state) => state.charge);
  const taskbar = useDemo((state) => state.taskbar);
  const setStyle = useDemo((state) => state.setStyle);
  const setCharge = useDemo((state) => state.setCharge);
  const setTaskbar = useDemo((state) => state.setTaskbar);

  return (
    <div className="flex flex-col gap-7">
      <fieldset>
        <legend className="mb-2.5 flex w-full items-baseline justify-between text-sm font-medium">
          <span className="text-label-2">{t("tray.charge")}</span>
          <span className="text-[17px] text-label tabular-nums">
            {charge}
            <span className="text-label-2">%</span>
          </span>
        </legend>
        <ChargeSlider charge={charge} onChange={setCharge} label={t("tray.charge")} />
        <p className="mt-1.5 flex items-center justify-between gap-4 text-xs text-label-2">
          <span>{t("tray.warningLine", { level: WARNING_LINE })}</span>
          <span
            aria-live="polite"
            className={cn(
              "inline-flex items-center gap-1.5 font-medium transition-opacity duration-300",
              charge < WARNING_LINE ? "text-warn-text" : "opacity-0",
            )}
          >
            <span className="size-1.5 rounded-full bg-warn-text" />
            {t("tray.below")}
          </span>
        </p>
      </fieldset>

      <Control label={t("tray.style")}>
        <Choice
          label={t("tray.style")}
          value={style}
          onChange={setStyle}
          options={STYLES.map((value) => ({ value, label: t(`tray.style.${value}`) }))}
        />
      </Control>

      <Control label={t("tray.taskbar")}>
        <Choice
          label={t("tray.taskbar")}
          value={taskbar}
          onChange={setTaskbar}
          options={APPEARANCES.map((value) => ({ value, label: t(`tray.taskbar.${value}`) }))}
        />
      </Control>
    </div>
  );
}
