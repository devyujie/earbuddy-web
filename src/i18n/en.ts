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
    "EarBuddy is a Bluetooth earbud battery monitor for the Windows taskbar. Free and open source. It reads the charge Windows already keeps and never wakes your earbuds.",

  "a11y.skipToContent": "Skip to content",
  "a11y.home": "EarBuddy home",
  "a11y.githubWindow": "Open on GitHub",
  "a11y.switchLanguage": "View in {language}",

  "nav.features": "Features",
  "nav.screens": "Screens",
  "nav.download": "Download",
  "nav.changelog": "Changelog",
  "nav.language": "Language",
  "nav.theme.toDark": "Switch to the dark appearance",
  "nav.theme.toLight": "Switch to the light appearance",
  "nav.menu.open": "Open menu",
  "nav.menu.close": "Close menu",

  "hero.badge": "New · v{version}",
  "hero.title": "Your earbuds' battery, at a glance.",
  "hero.typed":
    "Reads what Windows keeps|Sits in your taskbar|Turns red when it runs low|A year on one heatmap",
  "hero.lead":
    "EarBuddy is a Bluetooth earbud battery monitor that lives in the Windows taskbar. It reads **the charge Windows keeps itself**: no command goes to the earbuds, and a sleeping earbud is left alone.",
  "hero.download": "Download for Windows",
  "hero.portable": "Portable Zip",
  "hero.github": "View on GitHub",
  "hero.version": "v{version}",
  "hero.os": "Windows 10 / 11",
  "hero.free": "Free and open source (MIT)",

  "illustration.home":
    "An illustration of the home page: a charge ring for each earbud, with the usage record under them.",
  "illustration.connected": "Connected",
  "illustration.every": "Reads every {seconds} s",
  "illustration.usage": "Usage",
  "illustration.today": "Today {time}",
  "illustration.less": "Less",
  "illustration.more": "More",

  "tray.eyebrow": "Tray",
  "tray.title": "Look up, and know how much is left.",
  "tray.lead":
    "The icon follows the reading. Three styles, in the taskbar's own color. Under the warning line it turns red, and can post a Windows notification. This one is a demonstration: give the charge a drag.",
  "tray.example":
    "A demonstration of the tray icon. Change the charge and the style to see it move.",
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

  "tray.feature.which.title": "Which charge, your choice.",
  "tray.feature.which.text":
    "“Lowest” stands for the lowest of the earbuds' own, “Average” for their mean. A device that reports a single charge has the average alone. **It starts with the average.**",
  "tray.feature.device.title": "Which device, your choice.",
  "tray.feature.device.text":
    "Automatic is what is connected and reports a charge; one can be pinned instead, and the icon **goes faint** while it is away.",
  "tray.feature.reading.title": "No reading is told apart, too.",
  "tray.feature.reading.text":
    "Connected with nothing to read, the icon is a **green earbud**; a faint one while nothing is connected.",

  "screens.eyebrow": "Screens",
  "screens.title": "Three pages. Nothing to learn.",
  "screens.lead": "Real screenshots, shown in this page's appearance.",

  "home.eyebrow": "Home",
  "home.title": "The charge and the record, on one page.",
  "home.feature.ring.title": "The charge drawn as rings.",
  "home.feature.ring.text":
    "One ring for the left earbud and one for the right; each time the page opens, every ring sweeps round from nothing to its charge.",
  "home.feature.drag.title": "The earbud in a ring can be dragged.",
  "home.feature.drag.text": "Pull it any way; let go, and it springs back to the middle.",
  "home.feature.usage.title": "How long they were used is kept.",
  "home.feature.usage.text":
    "The time the earbuds are connected adds up by day. The heatmap shows a year in **a column of days a week**; rest the pointer on a square and a tooltip follows it, saying how long that day was used.",
  "home.feature.local.title": "The record stays on this computer.",
  "home.feature.local.text":
    "It is kept with the settings in the app's data folder, and is still there after a reinstall.",
  "home.shot.alt":
    "EarBuddy's home page: a charge ring for each earbud, and the year of use as a heatmap under them.",

  "devices.eyebrow": "Devices",
  "devices.title": "Every earbud's state, in one row.",
  "devices.feature.row.text":
    "Connected or not, its charge, and when it was last connected, by the clock of the system.",
  "devices.feature.detail.text":
    "For the detail, press “Details”: where Windows keeps its charge, and how a connection is told, are all listed.",
  "devices.shot.alt":
    "EarBuddy's Devices page: the earbuds paired with this computer, each with its connection and when it was last connected.",

  "settings.eyebrow": "Settings",
  "settings.title": "Can't find a setting? Search.",
  "settings.feature.search.text":
    "Press `Ctrl+K`, type, and Return goes to the row and lights it up.",
  "settings.feature.heatmap.text":
    "**The heatmap as you like it**: five colors, picked from how they look; the week labels, the month labels and the color indicator each switch off.",
  "settings.feature.all.text":
    "The tray's style, how often the charge is read, the warning line, the time format, starting at login, and the update. **A change takes effect at once**, and is kept on this computer.",
  "settings.shot.alt":
    "EarBuddy's Settings page: the search field at the top, the tray icon at each charge, and the switches.",

  "values.eyebrow": "Why EarBuddy",
  "values.title": "Light, quiet, and all on your computer.",
  "values.feature.read.title": "Reads only. Never asks.",
  "values.feature.read.text":
    "No command goes to the earbuds. A charge that Windows has not reported is not asked for, and a sleeping earbud is left alone.",
  "values.feature.native.title": "No Electron.",
  "values.feature.native.text":
    "Written with [nsh](https://nsh.dev): one TypeScript, built to native code. A Rust module reads the devices and charges Windows keeps.",
  "values.feature.local.title": "Nothing leaves this computer.",
  "values.feature.local.text":
    "The usage record and the settings sit in the app's data folder. The network is used for one thing: checking for updates.",
  "values.feature.update.title": "It updates itself.",
  "values.feature.update.text":
    "A look when it starts and every six hours while it runs. A version that changes the interface alone comes as an **OTA** update: a signed package of a few hundred kilobytes, run at the next start with nothing to reinstall.",

  "download.eyebrow": "Download",
  "download.title": "Put EarBuddy in your taskbar.",
  "download.lead":
    "A download of a few megabytes. It installs per user and needs no administrator rights.",
  "download.meta": "v{version} · {size}",
  "download.released": "Released {date}",
  "download.installer": "Installer",
  "download.portable": "Portable Zip",
  "download.portableHint": "No installation: unzip and run.",
  "download.releases": "All releases",
  "download.requirements": "Requires",
  "download.requirementsValue":
    "Windows 10 (1809) or Windows 11. The frosted window is on Windows 11 22H2 and later; earlier systems get the same layout in flat colors.",
  "download.upgrade":
    "Installing over an older version upgrades it; from 1.1.0 on, the app updates itself.",
  "download.smartscreen.title": "The first time, SmartScreen says “Windows protected your PC”.",
  "download.smartscreen.text":
    "The installer is not code-signed. Choose “More info”, then “Run anyway”.",

  "faq.eyebrow": "Questions",
  "faq.title": "Anything else?",
  "faq.more": "No answer here? Ask in [Issues](https://github.com/devyujie/earbuddy/issues).",

  "faq.earbuds.q": "Which earbuds does EarBuddy support?",
  "faq.earbuds.a":
    "Any Bluetooth earbuds that report a charge, over Classic and LE alike. Windows keeps the charge; EarBuddy only reads. Some report a single charge, and some only after a few seconds of sound; the charging case's charge is not read.",
  "faq.disturb.q": "Does reading the charge disturb the earbuds?",
  "faq.disturb.a":
    "No. EarBuddy sends no command to the earbuds; it reads the charge Windows keeps itself. A sleeping earbud is left alone.",
  "faq.smartscreen.q": "Why does SmartScreen show a warning?",
  "faq.smartscreen.a":
    "The installer is not code-signed, and Windows says so once for every such program. Choose “More info”, then “Run anyway”. The code is public on GitHub, and can be read there.",
  "faq.data.q": "Is my data uploaded anywhere?",
  "faq.data.a":
    "No. The usage record and the settings are kept only in the app's data folder on this computer. EarBuddy uses the network for one thing: checking for and downloading updates from GitHub.",
  "faq.platforms.q": "Is there a version for macOS or Linux?",
  "faq.platforms.a":
    "Not yet: Windows 10 (1809) and Windows 11 only. EarBuddy reads the charge Windows itself keeps, so it is a Windows app.",
  "faq.languages.q": "Which languages is the interface in?",
  "faq.languages.a":
    "Simplified Chinese, English, Japanese, and Korean. It follows the system, or can be chosen in the settings.",
  "faq.price.q": "Is EarBuddy free?",
  "faq.price.a":
    "Yes. EarBuddy is open source under the MIT license, free to use, with the code on GitHub.",

  "changelog.eyebrow": "Changelog",
  "changelog.title": "What every version changed.",
  "changelog.lead": "Read from the EarBuddy repository's changelog as it is published.",
  "changelog.synced": "Synced {date}",
  "changelog.viewAll": "Read the full changelog on GitHub",
  "changelog.compare": "Compare with {version}",
  "changelog.release": "Release notes",
  "changelog.prerelease": "Pre-release",
  "changelog.noNotes": "This version has no changelog entry. Its release notes are on GitHub.",
  "changelog.count": "{count} changes",
  "changelog.viewRelease": "View on GitHub",
  "changelog.fallback": "This version’s notes are only in {language} so far.",
  "changelog.newer": "Latest",
  "changelog.more": "Show {count} earlier releases",
  "changelog.loading": "Loading…",
  "changelog.failed": "They didn’t load. Try once more.",
  "changelog.kind.features": "New Features",
  "changelog.kind.improvements": "Improvements",
  "changelog.kind.fixes": "Bug Fixes",
  "changelog.kind.chores": "Chores",
  "changelog.kind.other": "Changes",
  "changelog.updates.show": "Show what changed in {version}",
  "changelog.updates.hide": "Hide what changed in {version}",

  "notice.newVersion": "v{version} is out. The download button points to it now.",

  "footer.siteSource": "Website source",
  "footer.credit":
    "The earbud in the rings is “airpods pro” by Jerry Cannary, from Noun Project (CC BY 3.0).",
  "footer.tagline": "Your earbuds' battery, at a glance.",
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
  "footer.rights": "{owner}. All rights reserved.",
  "footer.licenseNote": "EarBuddy is released under the [MIT license]({url}).",

  "notFound.title": "That page can't be found.",
  "notFound.text": "The page you asked for doesn't exist, or has moved.",
  "notFound.home": "Back to the home page",
};
