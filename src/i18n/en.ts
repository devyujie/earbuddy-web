import type { MessageKey } from "./zh-CN";

/**
 * The site's words, in English. Every key of the Chinese file has to be here, and no other: the type fails the
 * build otherwise.
 *
 * Headings are sentence case and end with a period, the way Apple's marketing pages write them. Buttons and labels
 * take title case, which the Human Interface Guidelines asks of buttons.
 */
export const en: Record<MessageKey, string> = {
  "meta.title": "EarBuddy — Your earbuds' battery, at a glance.",
  "meta.description":
    "A Bluetooth earbud battery monitor for the Windows taskbar. Free and open source. It reads the charge Windows already keeps and never wakes your earbuds.",

  "a11y.skipToContent": "Skip to content",
  "a11y.githubWindow": "Open on GitHub",
  "a11y.newTab": "opens in a new tab",
  "a11y.toTop": "Back to top",

  "nav.features": "Features",
  "nav.screens": "Screens",
  "nav.download": "Download",
  "nav.changelog": "Changelog",
  "nav.language": "Language",
  "nav.theme.toDark": "Switch to the dark appearance",
  "nav.theme.toLight": "Switch to the light appearance",
  "nav.menu.open": "Open menu",
  "nav.menu.close": "Close menu",

  "hero.version": "v{version}",
  "hero.title": "Your earbuds' battery, at a glance.",
  "hero.typed":
    "Sits in your taskbar|Turns red when it runs low|A year on one heatmap|Reads what Windows keeps",
  "hero.lead":
    "A Bluetooth earbud battery monitor. It reads **the charge Windows keeps itself** and sends nothing to the earbuds.",
  "hero.download": "Download for Windows",
  "hero.free": "Free · Open source · MIT",

  "tray.eyebrow": "Tray icon",
  "tray.title": "Look up, and know how much is left.",
  "tray.lead":
    "Three icon styles, in the taskbar's own color; under the warning line it turns red.",
  "tray.example": "A demonstration of the tray icon: it follows the charge and the style.",
  "tray.style": "Icon style",
  "tray.style.percent": "Percent",
  "tray.style.battery": "Battery",
  "tray.style.signal": "Signal Bars",
  "tray.taskbar": "Taskbar",
  "tray.taskbar.dark": "Dark",
  "tray.taskbar.light": "Light",
  "tray.charge": "Charge",
  "tray.warningLine": "Warns below {level}%",
  "tray.below": "Under the warning line",
  "tray.toast.title": "EarBuddy",
  "tray.toast.body": "Charge at {level}%, under the warning line.",

  "tray.feature.notify.title": "A notification under the line.",
  "tray.feature.notify.text":
    "Under the warning line the icon turns red, and can post a Windows notification as well; again only after a charge or a disconnect.",
  "tray.feature.device.title": "Automatic, or pinned",
  "tray.feature.device.text":
    "It follows the device that is connected, or one can be pinned, and **the icon goes faint** while it is away.",
  "tray.feature.reading.title": "No reading is told apart",
  "tray.feature.reading.text":
    "Connected with nothing to read, it is a **green earbud**; with nothing connected, it goes faint.",

  "screens.eyebrow": "Screens",
  "screens.title": "Every page. Nothing to learn.",
  "screens.lead": "Real screenshots, in this page's appearance.",

  "home.feature.ring.title": "The charge drawn as a ring.",
  "home.feature.ring.text":
    "Each time the page opens, the ring sweeps round from nothing to the charge.",
  "home.feature.volume.title": "The earbuds' volume, in bars.",
  "home.feature.volume.text":
    "The sound on its way to them is drawn as 24 bars, low notes left and high ones right; they turn yellow when loud, and the microphone is never touched.",
  "home.feature.drag.title": "The earbud in the ring can be dragged.",
  "home.feature.drag.text": "Pull it any way; let go, and it springs back to the middle.",
  "home.feature.usage.title": "How long they were used is kept.",
  "home.feature.usage.text":
    "The time connected adds up by day, and a year of it is drawn as a heatmap.",
  "home.shot.alt":
    "EarBuddy's home page: the charge ring at the left, the earbuds' volume beside it, and a year of use as a heatmap under it.",

  "devices.title": "Every earbud, in one row.",
  "devices.feature.row.text": "Connected or not, its charge, and when it was last connected.",
  "devices.feature.empty.text":
    "With none paired, the page is one line in the middle: “No devices connected yet”.",
  "devices.shot.alt":
    "EarBuddy's Devices page: the earbuds paired with this computer, each with its connection and when it was last connected.",

  "settings.title": "Can't find a setting? Search.",
  "settings.feature.search.text": "Search with `Ctrl+K`; Return goes to the row.",
  "settings.feature.heatmap.text":
    "**The heatmap in your choice of color**: five to pick from, with the labels and the legend hidden one by one.",
  "settings.feature.all.text":
    "The tray's style, how often the charge is read, the warning line, starting at login, and the update. **A change takes effect at once.**",
  "settings.shot.alt":
    "EarBuddy's Settings page: the search field, the tray icon at each charge, and the switches.",

  "values.title": "Light, quiet, and all on your computer.",
  "values.feature.read.title": "Reads only. Never asks.",
  "values.feature.read.text":
    "No command goes to the earbuds, and a sleeping earbud is left alone.",
  "values.feature.native.title": "Not Electron.",
  "values.feature.native.text":
    "Written with [nsh](https://nsh.dev): TypeScript built straight to native code, which is why the download is a few megabytes.",
  "values.feature.local.title": "Nothing leaves this computer.",
  "values.feature.local.text":
    "The record and the settings stay here; the network is used for one thing, checking for updates.",
  "values.feature.update.title": "It updates itself.",
  "values.feature.update.text":
    "A look when it starts and every three hours after; most updates need no reinstall.",

  "download.title": "Put EarBuddy in your taskbar.",
  "download.lead": "Installs per user, with no administrator rights.",
  "download.meta": "v{version} · {size} · {date}",
  "download.installer": "Installer",
  "download.portable": "Portable Zip",
  "download.portableHint": "unzip and run",
  "download.requirements": "Requires",
  "download.requirementsValue": "Windows 10 (1809) or Windows 11",

  "faq.eyebrow": "Questions",
  "faq.title": "Anything else?",
  "faq.more": "No answer here? Ask in [Issues](https://github.com/devyujie/earbuddy/issues).",

  "faq.earbuds.q": "Which earbuds does EarBuddy support?",
  "faq.earbuds.a":
    "Any Bluetooth earbuds that report a charge. Windows keeps the charge; EarBuddy only reads. The charging case's charge is not read.",
  "faq.disturb.q": "Does reading the charge disturb the earbuds?",
  "faq.disturb.a":
    "No. EarBuddy sends no command to the earbuds; it reads the charge Windows keeps, and a sleeping earbud is left alone.",
  "faq.smartscreen.q": "Why does SmartScreen show a warning?",
  "faq.smartscreen.a":
    "The installer is not code-signed, so Windows says so once. Choose “More info”, then “Run anyway”.",
  "faq.data.q": "Is my data uploaded anywhere?",
  "faq.data.a":
    "No. The record and the settings stay on this computer; the network is used for one thing, checking for updates.",
  "faq.platforms.q": "Is there a version for macOS or Linux?",
  "faq.platforms.a": "Not yet: Windows 10 (1809) and Windows 11 only.",
  "faq.languages.q": "Which languages is the interface in?",
  "faq.languages.a": "Simplified Chinese, English, Japanese, and Korean, following the system.",
  "faq.price.q": "Is EarBuddy free?",
  "faq.price.a": "Yes. Open source under the MIT license, with the code on GitHub.",

  "changelog.title": "What the latest version changed.",
  "changelog.synced": "Synced {date}",
  "changelog.release": "Release notes",
  "changelog.prerelease": "Pre-release",
  "changelog.noNotes": "This version has no changelog entry.",
  "changelog.count": "{count} changes",
  "changelog.fallback": "This version’s notes are only in {language} so far.",
  "changelog.earlier": "Release notes for earlier versions",
  "changelog.expand": "Show {count} more",
  "changelog.collapse": "Show less",
  "changelog.kind.features": "New Features",
  "changelog.kind.improvements": "Improvements",
  "changelog.kind.fixes": "Bug Fixes",
  "changelog.kind.chores": "Chores",
  "changelog.kind.other": "Changes",

  "notice.newVersion": "Version {version} is out.",

  "footer.siteSource": "Website source",
  "footer.product": "Product",
  "footer.develop": "Contribute",
  "footer.legal": "License",
  "footer.changelog": "Changelog",
  "footer.releases": "All releases",
  "footer.github": "GitHub",
  "footer.issues": "Report an issue",
  "footer.contributing": "Contributing",
  "footer.license": "MIT license",
  "footer.icons": "Icons by Lucide.",
  "footer.rights": ". All rights reserved.",
  "footer.licenseNote": "EarBuddy is released under the [MIT license]({url}).",

  "notFound.title": "That page can't be found.",
  "notFound.text": "The page you asked for doesn't exist, or has moved.",
  "notFound.home": "Back to the home page",
};
