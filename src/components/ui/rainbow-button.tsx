import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A button with a rainbow rim whose light keeps flowing, after Magic UI's `rainbow-button`
 * (magicuidesign/magicui, MIT). How it is drawn is in the stylesheet, under `.rainbow`; `animate-rainbow`
 * slides its light, and stops where the visitor asks for less motion.
 */
const LOOK =
  "rainbow animate-rainbow before:animate-rainbow relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none outline-none transition-transform duration-150 active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-2 [&_svg]:size-[1.1em] [&_svg]:shrink-0 [&_svg]:pointer-events-none";

const SIZES = { md: "h-12 px-7 text-[17px]", lg: "h-14 px-8 text-[17px]" } as const;

type Look = {
  size?: keyof typeof SIZES;
  /** An icon before the label. */
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type AsLink = Look & { href: string } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "className" | "children"
  >;
type AsButton = Look & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children"
  >;

/** With a `href` it is a link, as every download is; without one, a button. */
export function RainbowButton(props: AsLink | AsButton) {
  const { size = "md", icon, className, children } = props;
  const look = cn(LOOK, SIZES[size], className);

  if (props.href !== undefined) {
    const {
      href,
      size: _size,
      icon: _icon,
      className: _className,
      children: _children,
      ...rest
    } = props;
    return (
      <a href={href} className={look} {...rest}>
        {icon}
        {children}
      </a>
    );
  }
  const { size: _size, icon: _icon, className: _className, children: _children, ...rest } = props;
  return (
    <button type="button" className={look} {...rest}>
      {icon}
      {children}
    </button>
  );
}
