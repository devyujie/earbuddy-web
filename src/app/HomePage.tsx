import { ChangelogSection } from "@/components/sections/changelog";
import { DownloadSection } from "@/components/sections/download";
import { FaqSection } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { ScreensSection } from "@/components/sections/screens";
import { TraySection } from "@/components/sections/tray";
import { ValuesSection } from "@/components/sections/values";

/*
 * The footer is not here: whoever draws the page (the pre-render, or the dev server, which draws it the same
 * way) writes it after `#root`, as plain HTML, where no script ever takes it over.
 */

/** The page, from the headline to the newest release's notes. */
export function HomePage() {
  return (
    <main id="main">
      <Hero />
      <TraySection />
      <ScreensSection />
      <ValuesSection />
      <DownloadSection />
      <FaqSection />
      <ChangelogSection />
    </main>
  );
}
