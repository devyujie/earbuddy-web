/**
 * Moving about the site without the address changing, plus frame-accurate scroll anchoring across
 * in-place language switches.
 *
 * A link marked with where it goes (`data-place`: `top`, or an element's id) smoothly scrolls there
 * without mutating the URL hash; its `href` is the same anchor so it still works with scripts off.
 */

/** What a block of the page is called for scroll anchoring. */
const BLOCKS = "main > section, main article, footer";

/**
 * The room the bar takes above whatever is brought under it. The stylesheet says it once
 * (`scroll-padding-top`), for links followed without scripts as well.
 */
const roomForTheBar = (): number =>
  Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

/** Where the page has to be for an element to sit under the bar; for `null`, the top of the page. */
const goalFor = (element: HTMLElement | null): number =>
  element ? Math.max(0, element.getBoundingClientRect().top + window.scrollY - roomForTheBar()) : 0;

/** Whether the visitor has the page move, or not (Reduce Motion). */
const motion = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/** Snappy anchor scroll duration (140–240ms) so top-bar section jumps feel crisp and immediate. @param way in pixels */
const durationOf = (way: number) => Math.min(240, Math.max(140, 120 + Math.abs(way) * 0.04));
/** Fast ease-out curve that arrives swiftly and settles cleanly. @param part 0 to 1 */
const ease = (part: number) => 1 - (1 - part) ** 4;

/** The move being made, if one is. */
let moving: number | null = null;
/** What ends a move: the visitor takes over the page, or another move begins. */
const TAKEOVER = ["wheel", "touchstart", "keydown", "mousedown"] as const;

export function cancelMove(): void {
  if (moving !== null) cancelAnimationFrame(moving);
  moving = null;
  for (const signal of TAKEOVER) window.removeEventListener(signal, cancelMove, true);
}

const endMove = cancelMove;

/** How long the holds are, in milliseconds: by whether the page was only moved in, or has just been drawn. */
const HOLD = { moved: 250, arrived: 1200 } as const;
/** The shortest time between two looks: to hold, not to chase. */
const BETWEEN_LOOKS = 50;

/**
 * Puts the page where the move ends, and holds it there while `content-visibility: auto` sections settle.
 */
function settle(goal: () => number, forMs: number): void {
  const until = performance.now() + forMs;
  let looked = -Infinity;
  const look = (time: number) => {
    if (moving === null) return;
    if (time - looked >= BETWEEN_LOOKS) {
      looked = time;
      const where = goal();
      if (Math.abs(window.scrollY - where) > 1) {
        window.scrollTo({ top: where, behavior: "instant" });
      }
    }
    if (time < until) moving = requestAnimationFrame(look);
    else endMove();
  };
  moving = requestAnimationFrame(look);
}

/** Begins a move, ending any other, and makes it end when the visitor takes over the page. */
function begin(): void {
  endMove();
  for (const signal of TAKEOVER) {
    window.addEventListener(signal, endMove, { passive: true, capture: true });
  }
}

/**
 * Takes the visitor to a place in the page that is open: the top of it, or an element by its id, brought under
 * the bar. The address is left as it is.
 */
export function goTo(place: string, behavior: ScrollBehavior = motion()): void {
  // Returning to top (logo click) matches the BackToTop button: instant 1-frame jump.
  if (place === "top") {
    cancelMove();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  const element = document.getElementById(place);
  begin();

  if (behavior !== "smooth") {
    window.scrollTo({ top: goalFor(element), behavior: "instant" });
    settle(() => goalFor(element), HOLD.moved);
    return;
  }

  const from = window.scrollY;
  const duration = durationOf(goalFor(element) - from);
  let started = -1;
  const step = (time: number) => {
    started = started < 0 ? time : started;
    const part = Math.min(1, (time - started) / duration);
    window.scrollTo({
      top: from + (goalFor(element) - from) * ease(part),
      behavior: "instant",
    });
    if (part < 1) moving = requestAnimationFrame(step);
    else settle(() => goalFor(element), HOLD.moved);
  };
  moving = requestAnimationFrame(step);
}

/** Snapshot of the topmost visible block before an in-place language swap. */
export interface ScrollAnchor {
  element: HTMLElement | null;
  top: number;
  scrollY: number;
}

/** Captures which block is currently anchored near the bar before an in-place locale change. */
export function captureAnchor(): ScrollAnchor {
  if (window.scrollY <= 8) return { element: null, top: 0, scrollY: window.scrollY };
  const line = roomForTheBar() + 2;
  let anchored: HTMLElement | null = null;
  let anchoredTop = 0;
  for (const block of document.querySelectorAll<HTMLElement>(BLOCKS)) {
    const top = block.getBoundingClientRect().top;
    if (top <= line) {
      anchored = block;
      anchoredTop = top;
    }
  }
  return { element: anchored, top: anchoredTop, scrollY: window.scrollY };
}

/**
 * Restores the anchored block to the exact same viewport offset synchronously before paint
 * after an in-place language swap, preventing any layout-induced jump.
 */
export function restoreAnchor(anchor: ScrollAnchor): void {
  if (!anchor.element || !anchor.element.isConnected || anchor.scrollY <= 8) return;
  const delta = anchor.element.getBoundingClientRect().top - anchor.top;
  if (Math.abs(delta) > 1) {
    window.scrollBy({ top: delta, behavior: "instant" });
  }
}

/** The element the address's fragment names, where it names one that is in the page. */
function elementOfTheFragment(): HTMLElement | null {
  try {
    return window.location.hash
      ? document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
      : null;
  } catch {
    return null;
  }
}

/** Takes the fragment off the address: the page is what the address names. */
const dropTheFragment = () =>
  history.replaceState(history.state, "", window.location.pathname + window.location.search);

/**
 * Follows a hash fragment from an external link to its section, then strips the fragment from the URL.
 */
export function followTheFragment(): boolean {
  const target = elementOfTheFragment();
  if (!target) return false;
  dropTheFragment();
  window.scrollTo({ top: goalFor(target), behavior: "instant" });
  begin();
  settle(() => goalFor(target), HOLD.arrived);
  return true;
}

/** The plain click that follows a link: no other button, no modifier, and nothing already done about it. */
export function isPlainClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    !event.defaultPrevented
  );
}

/**
 * Intercepts `[data-place]` anchor links so navigation stays smooth and leaves the URL clean.
 */
export function followPlaces(): void {
  document.addEventListener("click", (event) => {
    if (!isPlainClick(event)) return;
    const link = (event.target as Element | null)?.closest?.("a");
    if (!link) return;
    const place = link.getAttribute("data-place");
    if (!place || (place !== "top" && !document.getElementById(place))) return;
    event.preventDefault();
    goTo(place);
  });
  window.addEventListener("hashchange", () => {
    if (elementOfTheFragment()) dropTheFragment();
  });
}
