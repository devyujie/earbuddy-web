import { lazy, Suspense, type ComponentType, type ReactNode } from "react";

/** A library as a dynamic import hands it over: a module whose default export is a component. */
export type Library<C extends object> = { default: ComponentType<C> };
export type Loader<C extends object> = () => Promise<Library<C>>;

/**
 * What the page is pre-rendered with, by island. The pre-render (scripts/prerender.mjs) has every library
 * loaded and sets each one before drawing. The browser never does, so for it an island is its lazy self.
 */
const prerendered = new WeakMap<object, ComponentType<never>>();

/** For the pre-render only. */
export function prerenderIslands(pairs: Iterable<readonly [object, ComponentType<never>]>) {
  for (const [load, component] of pairs) prerendered.set(load, component);
}

/**
 * A part of the page that is drawn into the HTML with its library, and is taken over in the browser only once
 * that library has arrived. Until then the markup drawn at the build is the island: it stays where it is and
 * reads the same, because React holds a boundary that is still filling back rather than drawing it again. A
 * library used only by an island is therefore never on the first load's path.
 *
 * Which moment it arrives at is the loader's to say: see `whenIdle` and `whenReached`.
 *
 * @param load Fetches the library.
 * @param draw Places the component it exports, on the server and in the browser alike.
 */
export function createIsland<P extends object = {}, C extends object = {}>(
  load: Loader<C>,
  draw: (Component: ComponentType<C>, props: P) => ReactNode,
): ComponentType<P> {
  const Client = lazy(load);
  function Island(props: P) {
    // The boundary is on both sides. In the page it is drawn around the content, full; in the browser it is
    // the same boundary, still filling with the library, which is how React knows to keep the markup.
    const Server = prerendered.get(load) as ComponentType<C> | undefined;
    return <Suspense fallback={null}>{draw(Server ?? Client, props)}</Suspense>;
  }
  return Island;
}

/** Resolved once the page has loaded. */
let loaded: Promise<void> | null = null;
function settled(): Promise<void> {
  if (document.readyState === "complete") return Promise.resolve();
  loaded ??= new Promise<void>((resolve) =>
    window.addEventListener("load", () => resolve(), { once: true }),
  ).then(() => undefined);
  return loaded;
}

/** Resolved the first time the browser has nothing to do. */
function idle(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestIdleCallback === "function") requestIdleCallback(() => resolve());
    else setTimeout(resolve, 300);
  });
}

/**
 * Resolved the first time the visitor does anything with the page: moves the pointer, scrolls, types, tabs
 * in, touches. One answer for the whole page, whoever asks.
 */
let touched: Promise<void> | null = null;
function firstTouch(): Promise<void> {
  touched ??= new Promise<void>((resolve) => {
    const signals = [
      "pointerdown",
      "pointermove",
      "wheel",
      "scroll",
      "keydown",
      "focusin",
      "touchstart",
    ];
    const letGo = () => {
      for (const signal of signals) window.removeEventListener(signal, letGo, true);
      resolve();
    };
    for (const signal of signals) {
      window.addEventListener(signal, letGo, { capture: true, passive: true });
    }
  });
  return touched;
}

/** A promise that is never kept: the island it is for stays as it was drawn. @returns {Promise<never>} */
const never = (): Promise<never> => new Promise(() => {});

/**
 * The same, put off for good where `worthIt` says the visitor would get nothing from the library: the markup
 * already on the page then simply stays, which for each of these parts is a finished look of its own.
 */
export function whenWorthIt<C extends object>(worthIt: () => boolean, load: Loader<C>): Loader<C> {
  let started: Promise<Library<C>> | null = null;
  // The question is asked once the page has settled, never while it is being drawn.
  const go = (): Promise<Library<C>> =>
    settled()
      .then(idle)
      .then(() => (worthIt() ? load() : never()));
  return () => (started ??= go());
}

/**
 * For what is below the first screen, or would be a long moment's work on a slow device: the library comes the
 * first time the visitor does anything — scrolls, points, types, tabs in, touches — and not until then. That is
 * when they are on their way to it; a visitor who only reads is never made to wait for what they have not asked
 * for, and the markup already on the page stays.
 *
 * @param worthIt Whether to come at all. Asked only once the moment has come, off the page's drawing: it can
 *   be work in itself (the glass asks the machine for a graphics context).
 * @param load Fetches the library.
 */
export function whenReached<C extends object>(worthIt: () => boolean, load: Loader<C>): Loader<C> {
  let started: Promise<Library<C>> | null = null;
  // One turn after the touch, so that the touch itself is answered before any long work starts.
  const go = (): Promise<Library<C>> =>
    firstTouch()
      .then(idle)
      .then(() => (worthIt() ? load() : never()));
  return () => (started ??= go());
}
