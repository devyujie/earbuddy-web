/**
 * A headless browser, opened for a script and closed by it.
 *
 * The scripts that look at the page as a browser shows it (scripts/site-shots.mjs) need a browser; nowhere
 * else in the site is there one. It is Chrome or Edge, looked for where they are usually kept; CHROME_PATH
 * names it somewhere else.
 */

import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { access } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const sleep = (/** @type {number} */ ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** @returns {Promise<string>} */
export async function findBrowser() {
  /** @type {(string | undefined)[]} */
  const candidates = [
    process.env.CHROME_PATH,
    process.env.LOCALAPPDATA &&
      path.join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe"),
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      await access(candidate);
      return candidate;
    } catch {
      // Not there.
    }
  }
  throw new Error("No Chrome or Edge was found; set CHROME_PATH to one.");
}

/**
 * A connection to one page of the browser through its DevTools protocol. A call is a method name and what it
 * takes; what comes back is what the browser answered.
 *
 * @typedef {{ send(method: string, params?: Record<string, unknown>): Promise<any>, read(expression: string): Promise<any> }} Page
 */

/** A DevTools connection that answers by id. @param {string} address */
const connect = async (address) => {
  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", () => resolve(undefined), { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let next = 1;
  /** @type {Map<number, (message: any) => void>} */
  const waiting = new Map();
  socket.addEventListener("message", (/** @type {MessageEvent<string>} */ { data }) => {
    const message = JSON.parse(data);
    const answer = waiting.get(message.id);
    if (answer) {
      waiting.delete(message.id);
      answer(message);
    }
  });
  const send = (/** @type {string} */ method, /** @type {Record<string, unknown>} */ params = {}) =>
    /** @type {Promise<any>} */ (
      new Promise((resolve, reject) => {
        const id = next++;
        waiting.set(id, (/** @type {any} */ message) =>
          message.error ? reject(new Error(message.error.message)) : resolve(message.result),
        );
        socket.send(JSON.stringify({ id, method, params }));
      })
    );
  return {
    send,
    read: (/** @type {string} */ expression) =>
      send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }).then(
        (/** @type {any} */ result) => result.result.value,
      ),
  };
};

/**
 * Opens a headless browser with one page, at the size asked for.
 *
 * @param {{ width: number, height: number, scale?: number }} options
 * @returns {Promise<{ page: Page; close: () => Promise<void> }>}
 */
export async function openHeadless({ width, height, scale = 1 }) {
  const port = 10900 + Math.floor(Math.random() * 400);
  const profile = mkdtempSync(path.join(tmpdir(), "earbuddy-headless-"));
  const child = /** @type {import("node:child_process").ChildProcess} */ (
    spawn(
      await findBrowser(),
      [
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${profile}`,
        "--headless=new",
        "--no-sandbox",
        "--disable-extensions",
        "--no-first-run",
        "--hide-scrollbars",
        `--window-size=${width},${height}`,
        "about:blank",
      ],
      { stdio: "ignore" },
    )
  );
  const close = async () => {
    child.kill();
    await sleep(300);
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {
      // The browser still holds a file; it is in the temporary directory.
    }
  };

  try {
    for (let attempt = 0; attempt < 80; attempt++) {
      await sleep(250);
      try {
        const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        const target = /** @type {{ type: string; webSocketDebuggerUrl: string }[]} */ (list).find(
          (entry) => entry.type === "page",
        );
        if (!target) continue;
        const page = await connect(target.webSocketDebuggerUrl);
        await page.send("Page.enable");
        await page.send("Emulation.setDeviceMetricsOverride", {
          width,
          height,
          deviceScaleFactor: scale,
          mobile: false,
        });
        return { page, close };
      } catch {
        // Not up yet.
      }
    }
    throw new Error("The browser did not start.");
  } catch (error) {
    await close();
    throw error;
  }
}
