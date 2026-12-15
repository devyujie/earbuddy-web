import type { MessageKey } from "./zh-CN";

/**
 * The site's words, in English. Every key of the Chinese file has to be here, and no other: the type fails the
 * build otherwise.
 */
export const en: Record<MessageKey, string> = {
  "meta.title": "EarBuddy — Check your earbuds' battery at a glance",
  "meta.description":
    "A free, open-source Windows taskbar battery monitor for Bluetooth earbuds. Reads the battery level Windows already records without sending extra commands.",

  "a11y.skipToContent": "Skip to content",
  "a11y.githubWindow": "Open on GitHub",
  "a11y.newTab": "opens in a new tab",
  "a11y.toTop": "Back to top",

  "nav.features": "Features",
  "nav.screens": "Screenshots",
  "nav.download": "Download",
  "nav.changelog": "Changelog",
  "nav.language": "Language",
  "nav.theme.toDark": "Switch to dark mode",
  "nav.theme.toLight": "Switch to light mode",
  "nav.menu.open": "Open menu",
  "nav.menu.close": "Close menu",

  "hero.version": "v{version}",
  "hero.title": "Your earbuds' battery, at a glance",
  "hero.typed":
    "Lives in your taskbar, never disturbs your earbuds|Turns red when battery runs low|Tracks a full year of usage on one heatmap|Reads Windows records with zero extra drain",
  "hero.lead":
    "A Bluetooth earbud battery monitor for your taskbar. Reads **the battery level Windows already records** without sending extra commands.",
  "hero.download": "Download for Windows",
  "hero.free": "Free · Open Source · MIT License",

  "tray.eyebrow": "Tray Icon",
  "tray.title": "Glance at the taskbar to see what's left",
  "tray.lead":
    "Three icon styles that match your taskbar theme, turning red when battery drops below your threshold.",
  "tray.example": "Interactive tray icon preview: drag the slider or switch styles.",
  "tray.style": "Icon style",
  "tray.style.percent": "Percentage",
  "tray.style.battery": "Battery Bar",
  "tray.style.signal": "Signal Bars",
  "tray.taskbar": "Taskbar",
  "tray.taskbar.dark": "Dark",
  "tray.taskbar.light": "Light",
  "tray.charge": "Battery",
  "tray.warningLine": "Alert threshold {level}%",
  "tray.below": "Below threshold",
  "tray.toast.title": "EarBuddy",
  "tray.toast.body": "Battery at {level}%, below your alert threshold.",

  "tray.feature.notify.title": "Low-battery alerts",
  "tray.feature.notify.text":
    "When battery drops below your threshold, the icon turns red and can send a Windows notification—only alerting again after charging or reconnecting.",
  "tray.feature.device.title": "Auto-follow or pin a device",
  "tray.feature.device.text":
    "Follows the active headset automatically, or lets you pin one device; **the icon dims** when it disconnects.",
  "tray.feature.reading.title": "Clear even without a reading",
  "tray.feature.reading.text":
    "Shows a **green earbud icon** when connected without a battery reading, and dims when disconnected.",

  "screens.eyebrow": "Screenshots",
  "screens.title": "Clean, intuitive interface",
  "screens.lead": "Real app screenshots that follow your page theme automatically.",

  "home.feature.ring.title": "Circular battery ring",
  "home.feature.ring.text":
    "Opening the home view smoothly sweeps the ring from zero to your current charge.",
  "home.feature.volume.title": "Live playback volume bars",
  "home.feature.volume.text":
    "When connected, 24 bars show live playback volume—bass on the left, treble on the right, yellow when loud—without touching your microphone.",
  "home.feature.drag.title": "Interactive earbud icon",
  "home.feature.drag.text":
    "Drag the earbud inside the ring in any direction and watch it spring back to center.",
  "home.feature.usage.title": "Daily usage heatmap",
  "home.feature.usage.text":
    "Logs connected time each day and visualizes a full year of listening as a heatmap.",
  "home.shot.alt":
    "EarBuddy home screen showing the battery ring, live volume bars, and yearly usage heatmap.",

  "devices.title": "All paired earbuds on one page",
  "devices.feature.row.text":
    "One row per device showing connection status, battery level, and last connected time.",
  "devices.feature.empty.text":
    "With no devices paired, the page stays clean with a centered “No devices connected yet” message.",
  "devices.shot.alt":
    "EarBuddy devices screen listing paired earbuds with connection status and last connected time.",

  "settings.title": "Find any setting with search",
  "settings.feature.search.text":
    "Press `Ctrl+K` to search settings and hit Enter to jump right to it.",
  "settings.feature.heatmap.text":
    "**Customizable heatmap colors**: pick from five color themes and toggle labels or legend independently.",
  "settings.feature.all.text":
    "Tray style, polling interval, low-battery threshold, startup launch, and updates are all here—**changes apply instantly**.",
  "settings.shot.alt": "EarBuddy settings screen with search bar, tray icon preview, and toggles.",

  "values.title": "Lightweight, quiet, and completely local",
  "values.feature.read.title": "Read-only, never wakes earbuds",
  "values.feature.read.text":
    "Reads existing battery data from Windows without sending commands or waking sleeping earbuds.",
  "values.feature.native.title": "Native build, tiny footprint",
  "values.feature.native.text":
    "Built with [nsh](https://nsh.dev), compiling TypeScript straight to native code—the installer is only a dozen megabytes.",
  "values.feature.local.title": "All data stays on your PC",
  "values.feature.local.text":
    "Usage history and preferences remain local; network access is only used to check for updates.",
  "values.feature.update.title": "Automatic update checks",
  "values.feature.update.text": "Checks once on launch, then every three hours.",

  "download.title": "Put EarBuddy in your taskbar",
  "download.lead": "Installs to your user folder—no administrator privileges required.",
  "download.meta": "v{version} · {size} · {date}",
  "download.installer": "Installer",
  "download.portable": "Portable Zip",
  "download.portableHint": "No install needed, unzip and run",
  "download.requirements": "Requires",
  "download.requirementsValue": "Windows 10 (1809) or Windows 11",

  "faq.eyebrow": "FAQ",
  "faq.title": "Good to know",
  "faq.more":
    "Still have a question? Open a thread on [GitHub Issues](https://github.com/devyujie/earbuddy/issues).",

  "faq.earbuds.q": "Which earbuds are supported?",
  "faq.earbuds.a":
    "Any Bluetooth earbuds that report battery level to Windows. EarBuddy only reads what Windows records and does not read charging case battery.",
  "faq.disturb.q": "Does reading battery disturb my earbuds?",
  "faq.disturb.a":
    "No. It never sends commands to your earbuds, only reads Windows records, and never wakes sleeping earbuds.",
  "faq.smartscreen.q": "Why does Windows SmartScreen show a warning?",
  "faq.smartscreen.a":
    "The installer isn't commercially code-signed, so Windows prompts once on first run. Click “More info”, then “Run anyway”.",
  "faq.data.q": "Is any of my data uploaded?",
  "faq.data.a":
    "No. History and settings stay strictly on your PC; network access is only used to check for updates.",
  "faq.platforms.q": "Is macOS or Linux supported?",
  "faq.platforms.a": "Windows 10 (1809 or later) and Windows 11 only for now.",
  "faq.languages.q": "Which languages are supported?",
  "faq.languages.a":
    "Simplified Chinese, English, Japanese, and Korean, matching your system language automatically.",
  "faq.price.q": "Is EarBuddy free?",
  "faq.price.a": "Yes, completely free and open source under the MIT License on GitHub.",

  "changelog.title": "What's new in the latest release",
  "changelog.synced": "Synced {date}",
  "changelog.release": "Release notes",
  "changelog.prerelease": "Pre-release",
  "changelog.noNotes": "No release notes available for this version.",
  "changelog.count": "{count} changes",
  "changelog.fallback": "Notes for this release are currently available in {language} only.",
  "changelog.earlier": "View changelog for earlier versions",
  "changelog.expand": "Show {count} more",
  "changelog.collapse": "Show less",
  "changelog.kind.features": "New Features",
  "changelog.kind.improvements": "Improvements",
  "changelog.kind.fixes": "Bug Fixes",
  "changelog.kind.chores": "Chores",
  "changelog.kind.other": "Changes",

  "notice.newVersion": "Version v{version} is now available",

  "footer.siteSource": "Website Source",
  "footer.product": "Software",
  "footer.develop": "Project",
  "footer.legal": "License & Source",
  "footer.changelog": "Changelog",
  "footer.releases": "All Releases",
  "footer.github": "GitHub",
  "footer.issues": "Report an Issue",
  "footer.contributing": "Contributing",
  "footer.license": "MIT License",
  "footer.icons": "Icons by Lucide",
  "footer.rights": ". All rights reserved.",
  "footer.licenseNote": "EarBuddy is released under the [MIT License]({url})",

  "notFound.title": "Page not found",
  "notFound.text": "The page you're looking for doesn't exist or has moved.",
  "notFound.home": "Back to Home",
};
