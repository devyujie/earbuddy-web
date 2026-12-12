import type { SVGProps } from "react";

import { EARBUD_PATHS } from "@/assets/earbuds";

export function EarbudsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="2 10 46 61" fill="currentColor" aria-hidden="true" {...props}>
      {EARBUD_PATHS.map((d) => (
        <path key={d} fillRule="evenodd" d={d} />
      ))}
    </svg>
  );
}
