import { lazy, Suspense } from "react";

import { DownloadSection } from "@/components/sections/download";
import { FaqSection } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { ScreensSection } from "@/components/sections/screens";
import { TraySection } from "@/components/sections/tray";
import { ValuesSection } from "@/components/sections/values";

/*
 * The changelog and the footer are rendered by the pre-render, into plain HTML after `#root`, and are left as
 * they are: nothing in them changes under a pointer. The dev server pre-renders nothing, so there, and only
 * there, they are rendered here instead. (A build has no `development` mode even when its React is the
 * development one, so an inspection build still stands in for the real thing.)
 */
const DevTail =
  import.meta.env.DEV && import.meta.env.MODE === "development"
    ? lazy(() => import("@/app/dev-tail"))
    : null;

/** The page, from the headline to the last question. */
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
      </main>
      {DevTail && (
        <Suspense fallback={null}>
          <DevTail />
        </Suspense>
      )}
    </>
  );
}
