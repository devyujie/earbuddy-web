import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const entry = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * The two pages are `index.html` (Chinese) and `en.html` (English). A static host serves the second at `/en`,
 * but Vite's dev server would answer `/en` with the root page, as it does for any unknown path. This serves
 * the right file so developing at `/en` matches what visitors get.
 */
function localeEntry(): Plugin {
  return {
    name: "earbuddy:locale-entry",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        if (/^\/en(\?.*)?$/.test(request.url ?? "")) {
          request.url = (request.url ?? "").replace(/^\/en/, "/en.html");
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localeEntry()],
  resolve: {
    alias: { "@": entry("./src") },
  },
  // Two HTML entries: `/` in Chinese, `/en` in English. Each imports only its own dictionary.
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
