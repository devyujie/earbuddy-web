export const SITE = {
  name: "EarBuddy",

  /**
   * The app's repository. The download and the changelog are read from it, from its `main` branch, and the
   * links below go there too: to what was released, and not to the development branch.
   */
  app: {
    page: "https://github.com/devyujie/earbuddy",
    releases: "https://github.com/devyujie/earbuddy/releases",
    issues: "https://github.com/devyujie/earbuddy/issues",
    contributing: "https://github.com/devyujie/earbuddy/blob/main/CONTRIBUTING.md",
    license: "https://github.com/devyujie/earbuddy/blob/main/LICENSE",
  },

  /** This site's own repository. */
  source: "https://github.com/devyujie/earbuddy-web",

  /**
   * Who holds the copyright: named by the nickname, `0x5E`, as everything that shows the owner is — on this
   * site and in the app — and linked to the account the nickname belongs to.
   */
  author: { name: "0x5E", url: "https://github.com/devyujie" },
} as const;
