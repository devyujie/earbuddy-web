import { DownloadSection } from "@/components/sections/download";
import { FaqSection } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { ScreensSection } from "@/components/sections/screens";
import { TraySection } from "@/components/sections/tray";
import { ValuesSection } from "@/components/sections/values";

/*
 * The changelog and the footer are not here: whoever draws the page (the pre-render, or the dev server, which
 * draws it the same way) writes them after `#root`, as plain HTML, where no script ever takes them over.
 */

/** The page, from the headline to the last question. */
export function HomePage() {
  return (
    <main id="main">
      <Hero />
      <TraySection />
      <ScreensSection />
      <ValuesSection />
      <DownloadSection />
      <FaqSection />
    </main>
  );
}
