import { readFile } from "node:fs/promises";
import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import {
  createServerModuleRunner,
  defineConfig,
  type DevEnvironment,
  type Plugin,
  type ViteDevServer,
} from "vite";

import { drawPage, namePage } from "./scripts/lib/draw-page.mjs";

const entry = (path: string) => fileURLToPath(new URL(path, import.meta.url));

type Locale = "zh-CN" | "en";

/** How a page is served: drawn from its template, taken over by its script, in its language. */
interface Standing {
  template: string;
  script: string;
  locale: Locale;
}

/** Every page by the address it stands for — whole, as the browser shows it: the opening page in each language. */
const PAGES: Record<string, Standing> = {
  "/": { template: "index.html", script: "/src/entries/zh.tsx", locale: "zh-CN" },
  "/en": { template: "en.html", script: "/src/entries/en.tsx", locale: "en" },
};

/** The stylesheet, as the entries bring it; and as Vite names it once it has read it, which is its path. */
const STYLESHEET = "/src/styles/index.css";
const STYLESHEET_ID = entry("./src/styles/index.css").replaceAll("\\", "/");

/** What the server half of the site exports for whoever draws a page. */
interface Drawing {
  renderPage: (options: { locale: Locale; path: string }) => string;
  renderAfter: (options: { locale: Locale; kind: "home" | "not-found" }) => string;
  describePage: (
    locale: Locale,
    kind: "home" | "not-found",
  ) => { title: string; description: string };
}

/**
 * Has Vite transform the page's script and, through it, every module it brings, before the page is served.
 *
 * Tailwind makes the stylesheet from the class names it has seen in the modules that have gone by, so the
 * stylesheet a browser is handed is only as whole as the page Vite has already read. A page served drawn, with
 * its stylesheet linked, shows at once what the stylesheet has; reading the page here first is what makes
 * that whole. What has been read is kept, so it is the first page served that waits for it.
 */
async function readThrough(environment: DevEnvironment, url: string, read = new Set<string>()) {
  if (read.has(url)) return;
  read.add(url);
  await environment.transformRequest(url).catch(() => null);
  const node = await environment.moduleGraph.getModuleByUrl(url);
  for (const next of node?.importedModules ?? []) {
    if (next.url) await readThrough(environment, next.url, read);
  }
}

/**
 * Pages that are drawn before they are served, in development too.
 *
 * The site that is built is drawn on the server (scripts/prerender.mjs): the page's HTML arrives whole, with
 * the stylesheet inside it, and the browser takes over what in it can change. A dev server serves an empty page
 * for the browser to draw instead, which is not the same thing at all: libraries that are not on the first
 * load's path are not there until they come, what is shown at first is whatever of the stylesheet has arrived,
 * and what is rendered while developing is rendered in the browser. This makes the dev server draw each page
 * the way the build does, from the server modules as they stand on disk, with the stylesheet inside it: what
 * is reviewed while developing is what is built.
 */
function drawnPages(): Plugin {
  return {
    name: "earbuddy:drawn-pages",
    apply: "serve",
    configureServer(server) {
      // The server half of the site, as Vite has it.
      const runner = createServerModuleRunner(server.environments.ssr);

      // Reading a page through costs a few seconds the first time, while Vite reads everything the page is
      // made of. This reads one through as soon as the server is up, so that the wait falls on no one.
      server.httpServer?.once("listening", () => {
        void runner.import("/src/entry.server.tsx").catch(() => undefined);
        void readThrough(server.environments.client, PAGES["/en"].script).catch(() => undefined);
      });

      server.middlewares.use(async (request, response, next) => {
        const address = request.url ?? "/";
        const pathname = address.split("?")[0]?.replace(/\/+$/, "") || "/";
        const standing: Standing | undefined = Object.hasOwn(PAGES, pathname)
          ? PAGES[pathname]
          : undefined;
        // Anything else is Vite's to answer, unless a browser asks for a page that is not there.
        if (request.method !== "GET" || !request.headers.accept?.includes("text/html"))
          return next();
        if (!standing && (pathname.includes(".") || pathname.startsWith("/@"))) return next();
        const kind = standing ? "home" : "not-found";
        const page = standing ?? PAGES["/"];

        try {
          // The page's script and every module it brings, read through Vite before the page is served: its
          // stylesheet is made from the class names in them.
          await readThrough(server.environments.client, page.script);
          // The stylesheet as Vite has it now, with everything in it.
          const sheet = await server.environments.client
            .transformRequest(STYLESHEET + "?direct")
            .catch(() => null);

          // Asked for anew each time: a file that has changed is drawn from as it stands.
          const drawn = await runner.import<Drawing>("/src/entry.server.tsx");
          // The template as Vite serves it: with its client, and its refresh preamble.
          const shell = await server.transformIndexHtml(
            address,
            await readFile(entry(page.template), "utf8"),
            address,
          );
          const html = namePage(
            drawPage({
              // The stylesheet goes inside the page, as it does in the one that is built: the first frame is
              // already styled. The page's script brings the same sheet and swaps it for its own copy in the
              // same breath, which is what lets a change in it reach the page that is open.
              template: sheet
                ? shell.replace(
                    "</head>",
                    () =>
                      `<style data-vite-dev-id="${STYLESHEET_ID}">${sheet.code}</style>\n  </head>`,
                  )
                : shell,
              page: kind,
              // The address as the browser shows it, whole, as the router in the tree expects it.
              root: drawn.renderPage({ locale: page.locale, path: pathname }),
              tail: drawn.renderAfter({ locale: page.locale, kind }),
            }),
            drawn.describePage(page.locale, kind),
          );

          response.statusCode = kind === "not-found" ? 404 : 200;
          response.setHeader("Content-Type", "text/html; charset=utf-8");
          response.setHeader("Cache-Control", "no-store");
          response.end(html);
        } catch (error) {
          next(error);
        }
      });
    },
    // A change in the page's own code changes what is drawn for it, and only a page loaded again shows it:
    // it loads the page again, drawn afresh, instead of patching the one that is open. A stylesheet changes
    // the one that is open in place, and by the time it has, it is the same page.
    handleHotUpdate(context) {
      const { file } = context;
      if (file.includes("node_modules") || !/\.[cm]?[jt]sx?$/.test(file)) return;
      (context.server as ViteDevServer).environments.client.hot.send({ type: "full-reload" });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), drawnPages()],
  resolve: {
    alias: { "@": entry("./src") },
  },
  // Two HTML entries, one per language: `/` in Chinese and `/en` in English. The page that matches no address
  // is drawn into one of them, and each entry carries only its language's words.
  input: { main: entry("./index.html"), en: entry("./en.html") },
  build: {
    // Chrome and Edge 111, Firefox 114, and Safari 16.4, the oldest browsers Vite supports by default.
    target: "baseline-widely-available",
    modulePreload: {
      // Every browser in that set loads ES modules. Preloading without the link is a speed-up, not a need.
      polyfill: false,
    },
  },
});
