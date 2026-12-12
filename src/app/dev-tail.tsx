import { SiteFooter } from "@/components/layout/site-footer";
import { ChangelogSection } from "@/components/sections/changelog";

/** What the pre-render writes after `#root`. Loaded in the dev server only. */
export default function DevTail() {
  return (
    <>
      <ChangelogSection />
      <SiteFooter />
    </>
  );
}
