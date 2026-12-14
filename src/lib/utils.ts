import { clsx, type ClassValue } from "clsx";

/** Joins class names cleanly without the 43 KB runtime Tailwind-merge engine. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
