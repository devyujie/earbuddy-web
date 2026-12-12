import { useEffect } from "react";
import { useHref } from "react-router";

import { SITE } from "@/data/site";
import { useI18n } from "@/i18n";

export function NotFoundPage() {
  const { t } = useI18n();
  const home = useHref("/");

  // The page is drawn as its own document, titled when the site was built. A host that answers an unknown
  // address with the home page leaves it to this script to draw the page, and to name it.
  useEffect(() => {
    document.title = `${t("notFound.title")} · ${SITE.name}`;
  }, [t]);

  return (
    <main
      id="main"
      className="container-page flex min-h-dvh flex-col items-center justify-center py-32 text-center"
    >
      <p className="text-sm font-semibold text-accent-text">404</p>
      <h1 className="mt-3 max-w-[18em] text-title font-semibold">{t("notFound.title")}</h1>
      <p className="mt-4 max-w-[30em] text-lead text-label-2">{t("notFound.text")}</p>
      {/* The whole page, not its root alone: the one route of this document leads to nothing but this page. */}
      <a
        href={home}
        className="mt-8 inline-flex h-12 items-center rounded-full bg-accent-fill px-7 text-[17px] font-semibold text-white transition-colors outline-none hover:bg-accent-fill-hover focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {t("notFound.home")}
      </a>
    </main>
  );
}
