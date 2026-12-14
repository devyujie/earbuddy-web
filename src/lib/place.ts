/**
 * Moving about the site without the address changing.
 *
 * The address names the page, and never a place in it. So a link to a place in the page that is open takes the
 * visitor there itself, and leaves the address alone; and a link from another page, which can only name the place
 * as the address's fragment, is followed there and then the fragment is dropped. A link marked with where it goes
 * (`data-place`: `top`, or an element's id) is followed here; its `href` is the same place, which is how it still
 * gets there without scripts.
 *
 * A change of language loads the other page. `data-keep-place` on its link has where this page is remembered, and
 * the page that comes is brought straight back there (src/app/start.tsx). It is kept from being seen until it has
 * been — from its first frame on (index.html), to its script's letting go (there again) — so that no move is seen.
 */

/** What a block of the page is called for the place. */
const BLOCKS = "main > section, main article, footer";
/** Where the page was, between one language and the other. */
const KEPT = "eb-place";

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

/** How long a move takes in milliseconds: longer for a longer way, within bounds. @param way in pixels */
const durationOf = (way: number) => Math.min(900, Math.max(350, 220 + Math.abs(way) * 0.16));
/** The last of the way is covered ever more slowly, as things that arrive do. @param part 0 to 1 */
const ease = (part: number) => 1 - (1 - part) ** 3;

/** The move being made, if one is. */
let moving: number | null = null;
/** What ends a move: the visitor takes over the page, or another move begins. */
const TAKEOVER = ["wheel", "touchstart", "keydown", "mousedown"] as const;

function endMove(): void {
  if (moving !== null) cancelAnimationFrame(moving);
  moving = null;
  for (const signal of TAKEOVER) window.removeEventListener(signal, endMove, true);
}

/** How long the holds are, in milliseconds: by whether the page was only moved in, or has just been drawn. */
const HOLD = { moved: 500, arrived: 1800 } as const;
/** The shortest time between two looks: to hold, not to chase. */
const BETWEEN_LOOKS = 50;

/**
 * Puts the page where the move ends, and holds it there while the page settles. Parts of the page below its
 * first screen are laid out only as they are scrolled towards, and what they turn out to weigh moves what comes
 * after them — more so, and for longer, on a page that has only just been drawn. So, for a while, wherever
 * the element has gone, the page follows: it is looked at afresh a few times in that while.
 *
 * @param goal Where the page has to be, read anew with every look.
 * @param forMs How long to keep looking.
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
 * the bar. The address is left as it is. A move that is to be seen is made as one smooth pass, whose goal is
 * taken anew every frame — the page settles while it is crossed — and held at the end.
 *
 * @param place `top`, or an element's id.
 * @param behavior `smooth` for a move that is seen; any other, and the page is simply put there.
 */
export function goTo(place: string, behavior: ScrollBehavior = motion()): void {
  const element = place === "top" ? null : document.getElementById(place);
  begin();

  if (behavior !== "smooth") {
    window.scrollTo({ top: goalFor(element), behavior: "instant" });
    // The page had no time to settle anywhere on the way.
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

/** Where the page is: which block is at the top of the window and how far into it, for the page that comes. */
interface Place {
  /** The page it is kept for, by its address. Only that page comes back here: a place left over from a page that
   * never arrived is not followed into, wherever the visitor goes next. */
  for: string;
  /** The block, by its place among all of them; -1 while what is at the top is above the first. */
  at: number;
  /** How far past the block's top the top of the window is. */
  within: number;
  /** Where the page is scrolled to, and how tall it is: for a page whose blocks are not these. */
  y: number;
  height: number;
}

const blocks = () => [...document.querySelectorAll<HTMLElement>(BLOCKS)];

/**
 * The blocks are taken in document order, and the two languages draw the same ones there — the same sections on
 * the page — which is what lets a place found on one be found again on the other.
 * @param forPage The address of the page the place is kept for.
 */
function placeOf(forPage: string): Place {
  let at = -1;
  let top = 0;
  // A block whose top is a hair past the line is at the top as well: a page that was put somewhere sits
  // within a fraction of a pixel of it, and the page that comes is drawn with other lengths.
  const line = roomForTheBar() + 2;
  for (const [index, block] of blocks().entries()) {
    const where = block.getBoundingClientRect().top;
    if (where <= line) {
      at = index;
      top = where + window.scrollY;
    }
  }
  return {
    for: forPage,
    at,
    within: at === -1 ? 0 : window.scrollY - top,
    y: window.scrollY,
    height: document.documentElement.scrollHeight,
  };
}

/**
 * Remembers where the page is, for the page that comes next.
 * @param forPage The address of that page.
 */
export function keepThePlace(forPage: string): void {
  try {
    sessionStorage.setItem(KEPT, JSON.stringify(placeOf(forPage)));
  } catch {
    // Nowhere to keep it: the page that comes starts at its top, as any page does.
  }
}

/**
 * Brings the page back to where the page before it was, if that page left a place for this one to come back to,
 * and forgets it: one return for each keeping.
 *
 * @returns Whether the page was moved.
 */
export function returnToThePlace(): boolean {
  let kept: unknown = null;
  try {
    const text = sessionStorage.getItem(KEPT);
    sessionStorage.removeItem(KEPT);
    kept = text ? JSON.parse(text) : null;
  } catch {
    kept = null;
  }
  if (kept === null || typeof kept !== "object") return false;
  const { for: forPage, at, within, y, height } = kept as Partial<Place>;
  if (
    forPage !== window.location.pathname ||
    typeof at !== "number" ||
    typeof within !== "number" ||
    typeof y !== "number" ||
    typeof height !== "number"
  )
    return false;

  const block = at >= 0 ? blocks()[at] : undefined;
  // The block's place is read anew as the page settles: it was drawn a moment ago, and parts of it above are
  // laid out only as they are come near.
  const goal = () => {
    const page = document.documentElement.scrollHeight;
    return block
      ? block.getBoundingClientRect().top + window.scrollY + within
      : // A page whose blocks are not the ones the place was found on: as far down as it was.
        height > 0
        ? (y / height) * page
        : y;
  };
  window.scrollTo({ top: goal(), behavior: "instant" });
  begin();
  // The page has only just been drawn: it settles for a while yet.
  settle(goal, HOLD.arrived);
  return true;
}

/** How many looks in a row the page has to have stayed where it is, to be taken as settled. */
const STILL_LOOKS = 3;

/**
 * Resolved once the page has stayed where it is for a few looks — it settles for a while after it is drawn, and
 * wherever it was put is read anew until it has — or once `limit` has passed, or the visitor takes the page
 * over; whichever comes first. It is what lets a page held for its place be seen at that place, and not a breath
 * before, still on its way there.
 *
 * @param limit How long to wait at most, in milliseconds.
 */
export function stillFor(limit: number): Promise<void> {
  return new Promise((resolve) => {
    let last = Number.NaN;
    let still = 0;
    let looked = -Infinity;
    let frame = 0;
    const finish = () => {
      clearTimeout(latest);
      cancelAnimationFrame(frame);
      for (const signal of TAKEOVER) window.removeEventListener(signal, finish, true);
      resolve();
    };
    const latest = setTimeout(finish, limit);
    for (const signal of TAKEOVER) {
      window.addEventListener(signal, finish, { capture: true, passive: true });
    }
    const look = (time: number) => {
      if (time - looked >= BETWEEN_LOOKS) {
        looked = time;
        still = window.scrollY === last ? still + 1 : 0;
        last = window.scrollY;
        if (still >= STILL_LOOKS) finish();
      }
      if (still < STILL_LOOKS) frame = requestAnimationFrame(look);
    };
    frame = requestAnimationFrame(look);
  });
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
 * A link from another page names a place in this one as the address's fragment. The page is put there — and
 * held there while it settles, which on a first load takes longer — and the fragment goes from the address: the
 * page is what the address names. A fragment that is no element's id is left alone: something else may have
 * its own use for it.
 *
 * @returns Whether there was a place to go to.
 */
export function followTheFragment(): boolean {
  const target = elementOfTheFragment();
  if (!target) return false;
  dropTheFragment();
  window.scrollTo({ top: goalFor(target), behavior: "instant" });
  begin();
  // A page being loaded settles for longer than one that was open.
  settle(() => goalFor(target), HOLD.arrived);
  return true;
}

/** The plain click that follows a link: no other button, no modifier, and nothing already done about it. */
function isPlain(event: MouseEvent): boolean {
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
 * Has every link marked with where it goes take the visitor there in the page that is open; remembers where
 * the page is for a link that changes the language; and, were the address given a place in the page that is
 * open some other way — typed, or by a link of the page's own that is not the bar's — has that place taken off
 * the address as well, the browser having moved the page there itself.
 */
export function followPlaces(): void {
  document.addEventListener("click", (event) => {
    if (!isPlain(event)) return;
    const link = (event.target as Element | null)?.closest?.("a");
    if (!link) return;
    if (link.hasAttribute("data-keep-place")) keepThePlace(new URL(link.href).pathname);
    const place = link.getAttribute("data-place");
    if (!place || (place !== "top" && !document.getElementById(place))) return;
    event.preventDefault();
    goTo(place);
  });
  window.addEventListener("hashchange", () => {
    if (elementOfTheFragment()) dropTheFragment();
  });
}
