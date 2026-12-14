import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

/**
 * A button with a rainbow rim whose light keeps flowing, after Magic UI's `rainbow-button`
 * (magicuidesign/magicui, MIT). How it is drawn is in the stylesheet, under `.rainbow`; `animate-rainbow`
 * slides its light, and stops where the visitor asks for less motion or while off-screen.
 */
const LOOK =
  "rainbow animate-rainbow before:animate-rainbow relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none outline-none transition-transform duration-150 active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-2 [&_svg]:size-[1.1em] [&_svg]:shrink-0 [&_svg]:pointer-events-none";

const SIZES = { md: "h-12 px-7 text-[17px]", lg: "h-14 px-8 text-[17px]" } as const;

/** Shared observer that pauses off-screen rainbow animations so they cost 0 CPU when scrolled away. */
let visibilityObserver: IntersectionObserver | null = null;

function observeRainbow(element: HTMLElement): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  visibilityObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const node = entry.target as HTMLElement;
        if (entry.isIntersecting) delete node.dataset.paused;
        else node.dataset.paused = "";
      }
    },
    { threshold: 0 },
  );
  visibilityObserver.observe(element);
  return () => {
    visibilityObserver?.unobserve(element);
    delete element.dataset.paused;
  };
}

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
  const linkRef = useRef<HTMLAnchorElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isLink = props.href !== undefined;

  useEffect(() => {
    const node = isLink ? linkRef.current : buttonRef.current;
    if (!node) return;
    return observeRainbow(node);
  }, [isLink]);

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
      <a ref={linkRef} href={href} className={look} {...rest}>
        {icon}
        {children}
      </a>
    );
  }
  const { size: _size, icon: _icon, className: _className, children: _children, ...rest } = props;
  return (
    <button ref={buttonRef} type="button" className={look} {...rest}>
      {icon}
      {children}
    </button>
  );
}
