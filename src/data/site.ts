export const SITE = {
  name: "EarBuddy",

  /** The app's repository. The download and the changelog are read from it. */
  app: {
    page: "https://github.com/devyujie/earbuddy",
    releases: "https://github.com/devyujie/earbuddy/releases",
    issues: "https://github.com/devyujie/earbuddy/issues",
    contributing: "https://github.com/devyujie/earbuddy/blob/dev/CONTRIBUTING.md",
    license: "https://github.com/devyujie/earbuddy/blob/dev/LICENSE",
  },

  /** This site's own repository. */
  source: "https://github.com/devyujie/earbuddy-web",

  /** Who holds the copyright, as the LICENSE file names them. */
  author: { name: "0x5E", url: "https://github.com/devyujie" },
} as const;
