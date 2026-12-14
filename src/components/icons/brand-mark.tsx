import { useId } from "react";

/**
 * Inline brand mark SVG (matches `public/mark.svg`), painted at 0ms on frame 0 with zero extra HTTP request.
 * Uses `useId()` for gradient/clip IDs so multiple marks on the same page (header, taskbar, toast, footer)
 * never collide in the SVG ID namespace.
 */
export function BrandMark({ size, className }: { size: number; className?: string }) {
  const uid = useId();
  const tile = `${uid}-t`;
  const navy = `${uid}-n`;
  const charge = `${uid}-c`;
  const shell = `${uid}-s`;
  const cell = `${uid}-p`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1024 1024"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={tile} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#93c0ff" />
          <stop offset="1" stopColor="#629cff" />
        </linearGradient>
        <linearGradient id={navy} x1="0" y1="0" x2="0.75" y2="1">
          <stop offset="0" stopColor="#214070" />
          <stop offset="0.3" stopColor="#1d3660" />
          <stop offset="0.65" stopColor="#16294f" />
          <stop offset="1" stopColor="#0f1b34" />
        </linearGradient>
        <linearGradient id={charge} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#2fb85a" />
          <stop offset="1" stopColor="#1f9643" />
        </linearGradient>
        <linearGradient id={shell} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdfdfe" />
          <stop offset="1" stopColor="#d8dee9" />
        </linearGradient>
        <clipPath id={cell}>
          <rect x="202" y="160" width="620" height="772" rx="150" />
        </clipPath>
      </defs>
      <rect width="1024" height="1024" rx="214" fill={`url(#${tile})`} />
      <rect x="412" y="92" width="200" height="120" rx="34" fill={`url(#${navy})`} />
      <rect x="202" y="160" width="620" height="772" rx="150" fill={`url(#${navy})`} />
      <g clipPath={`url(#${cell})`}>
        <rect x="202" y="391.6" width="620" height="542.4" fill={`url(#${charge})`} />
        <rect x="202" y="383.6" width="620" height="16" fill="#8af0ab" fillOpacity="0.9" />
      </g>
      <g transform="translate(291.3 175.4) scale(8.748)" fill={`url(#${shell})`} fillRule="evenodd">
        <path d="M35.7 70h2.9c3.2 0 5.7-2.8 5.7-5.1V51.2c0-3.9.3-7.8.8-11.7-1.5 1.7-3.2 3.3-5.2 4.7-3 2.1-6.5 3.5-10 4.2v16.5c0 2.3 2.6 5.1 5.8 5.1z" />
        <path d="M47.3 22.9c-.6-4.5-3.2-8.2-6.6-10.1-4.8-2.7-11.1-2.9-16.6-.5-3.5 1.5-6.6 3.7-9 6.4h.8c5.5 0 10.7 3 14.3 8.3 3.7 5.4 4.7 11.9 2.4 17.1 3.7-1.3 7.2-3.4 9.6-5.5 4.5-4.5 6.8-10.4 5.1-15.7zm-7.7-.6-2.8 2.2c-1 .8-2.4.6-3.2-.4-.8-1-.6-2.4.4-3.1l2.8-2.2c1-.8 2.4-.6 3.1.4.8 1 .6 2.4-.3 3.1z" />
        <path d="M3.6 40.1c1.3 4.3 5 8.1 9.9 9.5 4.3 1.2 8.9.3 12.1-2 3.8-2.7 5.6-7.6 4.4-12.9-.9-4.1-3.3-7.8-6.9-10.2-4.8-3.1-10.4-3.1-14.8.1-4.7 3.4-6.4 9.7-4.7 15.5zM9 33.4c2.4-1.6 6.2-.9 8.6 2.2 1.8 2.6 1.7 5.9-.1 7.9-.9 1-2.4 1.5-3.4.5-.6-.8-.4-1.9.4-2.5 1-.7 1.1-2.5.2-3.9-.9-1.3-2.6-2-3.7-1.3-.8.6-1.9.4-2.5-.4-.5-.8-.3-1.9.5-2.5z" />
      </g>
    </svg>
  );
}
