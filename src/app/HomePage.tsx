import { Suspense } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { ChangelogSection } from "@/components/sections/changelog";
import { DownloadSection } from "@/components/sections/download";
import { FaqSection } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { ScreensSection } from "@/components/sections/screens";
import { TraySection } from "@/components/sections/tray";
import { ValuesSection } from "@/components/sections/values";

/**
 * The page, from the headline to the newest release's notes and footer.
 * Below-the-fold sections sit in `<Suspense>` boundaries so React 19's Selective Hydration yields to the
 * main thread between sections instead of hydrating the whole page in one blocking long task.
 */
export function HomePage() {
  return (
    <>
      <main id="main">
        <Hero />
        <Suspense>
          <TraySection />
        </Suspense>
        <Suspense>
          <ScreensSection />
        </Suspense>
        <Suspense>
          <ValuesSection />
        </Suspense>
        <Suspense>
          <DownloadSection />
        </Suspense>
        <Suspense>
          <FaqSection />
        </Suspense>
        <Suspense>
          <ChangelogSection />
        </Suspense>
      </main>
      <Suspense>
        <SiteFooter />
      </Suspense>
    </>
  );
}
