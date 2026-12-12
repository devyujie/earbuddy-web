import { useI18n } from "@/i18n";
import { useRelease } from "@/stores/release";

/**
 * Says so when GitHub turns out to have a release newer than the one this page was built from, after the
 * download buttons have been moved to it. Nothing shows until then.
 */
export function NewReleaseNotice() {
  const { t } = useI18n();
  const newer = useRelease((state) => state.newer);
  const version = useRelease((state) => state.latest.version);

  if (!newer) return null;

  return (
    <output className="glass fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto block w-fit max-w-full animate-toast rounded-full px-4 py-2.5 text-center text-sm font-medium">
      {t("notice.newVersion", { version })}
    </output>
  );
}
