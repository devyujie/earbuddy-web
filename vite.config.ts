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

import { drawPage, heroPreloadFor, namePage } from "./scripts/lib/draw-page.mjs";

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
const SHOTS_JSON = entry("./src/data/shots.json");
const RELEASES_JSON = entry("./src/data/releases.json");

/** What the server half of the site exports for whoever draws a page. */
interface Drawing {
  renderPage: (options: { locale: Locale; path: string }) => string;
  renderAfter: () => string;
  describePage: (
    locale: Locale,
    kind: "home" | "not-found",
  ) => { title: string; description: string };
}

interface RawShotEntry {
  width: number;
  height: number;
  tint: string;
  lqip?: string;
  hash?: string;
}

interface RawShotManifest {
  widths?: number[];
  sources?: Record<string, string>;
  shots?: Record<string, RawShotEntry>;
}

interface RawNoteGroup {
  title: string | null;
  kind: string;
  items: string[];
  html?: string;
}

interface RawNotes {
  intro: string | null;
  introHtml?: string | null;
  groups: RawNoteGroup[];
}

interface RawRelease {
  version: string;
  tag: string;
  title: string;
  date: string;
  prerelease: boolean;
  url: string;
  notes?: Record<string, RawNotes> | null;
}

interface RawReleaseFeed {
  updatedAt?: string;
  source: { branch: string; file: string };
  app: { page: string };
  releases: RawRelease[];
}

const VIRTUAL_SHOTS = "virtual:shots-runtime";
const VIRTUAL_CHANGELOG_PREFIX = "virtual:latest-changelog/";
const RESOLVED_PREFIX = "\0earbuddy:";

/**
 * Exposes slim build-time projections of `src/data/shots.json` and `src/data/releases.json`:
 * - `virtual:shots-runtime` strips git digests and per-size byte stats (~2.6 KB instead of full manifest).
 * - `virtual:latest-changelog/<locale>` strips all historical releases, raw Markdown arrays, and the other
 *   language's HTML (~4 KB instead of the 113 KB full releases feed), keeping `releases.json` untouched for
 *   scheduled syncs and CI checks.
 */
function slimData(): Plugin {
  return {
    name: "earbuddy:slim-data",
    resolveId(id) {
      if (id === VIRTUAL_SHOTS || id.startsWith(VIRTUAL_CHANGELOG_PREFIX)) {
        return RESOLVED_PREFIX + id;
      }
      return undefined;
    },
    async load(id) {
      if (!id.startsWith(RESOLVED_PREFIX)) return undefined;
      const virtualId = id.slice(RESOLVED_PREFIX.length);

      if (virtualId === VIRTUAL_SHOTS) {
        this.addWatchFile(SHOTS_JSON);
        const raw = JSON.parse(await readFile(SHOTS_JSON, "utf8")) as RawShotManifest;
        const shots: Record<string, Required<RawShotEntry>> = {};
        for (const [key, item] of Object.entries(raw.shots ?? {})) {
          shots[key] = {
            width: item.width,
            height: item.height,
            tint: item.tint,
            lqip: item.lqip ?? "",
            hash: item.hash ?? "",
          };
        }
        return `export const shotsRuntime = ${JSON.stringify({ widths: raw.widths ?? [], shots })};`;
      }

      if (virtualId.startsWith(VIRTUAL_CHANGELOG_PREFIX)) {
        this.addWatchFile(RELEASES_JSON);
        const locale: Locale = virtualId.endsWith("/en") ? "en" : "zh-CN";
        const feed = JSON.parse(await readFile(RELEASES_JSON, "utf8")) as RawReleaseFeed;
        const newest = feed.releases[0] ?? null;

        let found = null;
        if (newest?.notes) {
          const ownKey = locale === "en" ? "en" : "zh";
          const otherKey = ownKey === "en" ? "zh" : "en";
          const ownNotes = newest.notes[ownKey];
          const picked = ownNotes ?? newest.notes[otherKey] ?? newest.notes.und ?? null;
          if (picked) {
            const own = Boolean(ownNotes);
            const writtenIn: Locale = own ? locale : otherKey === "en" ? "en" : "zh-CN";
            found = {
              own,
              writtenIn,
              notes: {
                intro: picked.introHtml ? null : picked.intro,
                introHtml: picked.introHtml ?? null,
                groups: picked.groups.map((group) => ({
                  title: group.title,
                  kind: group.kind,
                  count: group.items.length,
                  html: group.html ?? "",
                  ...(group.html ? {} : { items: group.items }),
                })),
              },
            };
          }
        }

        const payload = {
          updatedAt: feed.updatedAt,
          hasEarlier: feed.releases.length > 1,
          changelogUrl: `${feed.app.page}/blob/${feed.source.branch}/${feed.source.file}`,
          release: newest
            ? {
                version: newest.version,
                tag: newest.tag,
                title: newest.title,
                date: newest.date,
                prerelease: newest.prerelease,
                url: newest.url,
              }
            : null,
          found,
        };
        return `export const latestChangelog = ${JSON.stringify(payload)};`;
      }

      return undefined;
    },
  };
}

/**
 * Has Vite transform the page's script and, through it, every module it brings, before the page is served.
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
 */
function drawnPages(): Plugin {
  return {
    name: "earbuddy:drawn-pages",
    apply: "serve",
    configureServer(server) {
      const runner = createServerModuleRunner(server.environments.ssr);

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
        if (request.method !== "GET" || !request.headers.accept?.includes("text/html"))
          return next();
        if (!standing && (pathname.includes(".") || pathname.startsWith("/@"))) return next();
        const kind = standing ? "home" : "not-found";
        const page = standing ?? PAGES["/"];

        try {
          await readThrough(server.environments.client, page.script);
          const sheet = await server.environments.client
            .transformRequest(STYLESHEET + "?direct")
            .catch(() => null);

          const [drawn, templateHtml, shotsRaw] = await Promise.all([
            runner.import<Drawing>("/src/entry.server.tsx"),
            readFile(entry(page.template), "utf8"),
            readFile(SHOTS_JSON, "utf8"),
          ]);
          const shell = await server.transformIndexHtml(address, templateHtml, address);
          const shotsManifest = JSON.parse(shotsRaw) as RawShotManifest;

          const html = namePage(
            drawPage({
              template: sheet
                ? shell.replace(
                    "</head>",
                    () =>
                      `<style data-vite-dev-id="${STYLESHEET_ID}">${sheet.code}</style>\n  </head>`,
                  )
                : shell,
              page: kind,
              root: drawn.renderPage({ locale: page.locale, path: pathname }),
              tail: drawn.renderAfter(),
              heroPreload: kind === "home" ? heroPreloadFor(shotsManifest, page.locale) : null,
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
    handleHotUpdate(context) {
      const { file } = context;
      if (file.includes("node_modules") || !/\.[cm]?[jt]sx?$/.test(file)) return;
      (context.server as ViteDevServer).environments.client.hot.send({ type: "full-reload" });
    },
  };
}

export default defineConfig({
  plugins: [slimData(), react(), tailwindcss(), drawnPages()],
  resolve: {
    alias: { "@": entry("./src") },
  },
  // Two HTML entries, one per language: `/` in Chinese and `/en` in English. Each initial load carries only its
  // language's words and changelog; switching language loads the other bundle dynamically without a page reload.
  input: { main: entry("./index.html"), en: entry("./en.html") },
  build: {
    target: "baseline-widely-available",
    modulePreload: {
      polyfill: false,
    },
  },
});
