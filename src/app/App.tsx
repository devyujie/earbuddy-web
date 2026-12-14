import { Outlet } from "react-router";

import { BackToTop } from "@/components/back-to-top";
import { SiteHeader } from "@/components/layout/site-header";
import { NewReleaseNotice } from "@/components/release-notice";
import { useI18n } from "@/i18n";

export function App() {
  const { t } = useI18n();

  return (
    <>
      <a className="skip-link" href="#main">
        {t("a11y.skipToContent")}
      </a>
      <SiteHeader />
      <Outlet />
      <BackToTop />
      <NewReleaseNotice />
    </>
  );
}
