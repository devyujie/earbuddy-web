import { SiteFooter } from "@/components/layout/site-footer";
import { ChangelogSection } from "@/components/sections/changelog";
import { DownloadSection } from "@/components/sections/download";
import { FaqSection } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { ScreensSection } from "@/components/sections/screens";
import { TraySection } from "@/components/sections/tray";
import { ValuesSection } from "@/components/sections/values";

/** The page, from the headline to the newest release's notes and footer. */
export function HomePage() {
  return (
    <>
      <main id="main">
        <Hero />
        <TraySection />
        <ScreensSection />
        <ValuesSection />
        <DownloadSection />
        <FaqSection />
        <ChangelogSection />
      </main>
      <SiteFooter />
    </>
  );
}
