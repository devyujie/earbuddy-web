/**
 * The site's words, in Simplified Chinese. This file is the source of truth for the keys: the English file has to
 * name every one of them, so a string cannot go missing in one language.
 *
 * `{name}` is filled in by `t()`. `**word**` makes a word bold and `` `word` `` sets it in code.
 */
export const zhCN = {
  // `\u2060` is a word joiner: a nothing-to-see character that keeps a headline from breaking in the middle
  // of a word, so that it breaks where a reader would pause.
  "meta.title": "EarBuddy — 耳机电量，一眼就知道。",
  "meta.description":
    "EarBuddy 是一款常驻 Windows 任务栏的蓝牙耳机电量监控。免费、开源，读的是 Windows 自己记下的电量，不向耳机发指令，耳机休眠时也不去打扰它。",

  "a11y.skipToContent": "跳到主要内容",
  "a11y.home": "EarBuddy 首页",
  "a11y.githubWindow": "在 GitHub 上打开",
  "a11y.switchLanguage": "切换到{language}",

  "nav.features": "功能",
  "nav.screens": "界面",
  "nav.download": "下载",
  "nav.changelog": "更新日志",
  "nav.language": "语言",
  "nav.theme.toDark": "切换到深色外观",
  "nav.theme.toLight": "切换到浅色外观",
  "nav.menu.open": "打开菜单",
  "nav.menu.close": "关闭菜单",

  "hero.badge": "新版本 · v{version}",
  "hero.title": "耳机电量，一\u2060眼\u2060就\u2060知\u2060道。",
  "hero.typed":
    "读的是 Windows 记下的电量|常驻任务栏，不打扰耳机|电量低了，变红提醒你|一年的使用，一张热力图",
  "hero.lead":
    "EarBuddy 是一款常驻 Windows 任务栏的蓝牙耳机电量监控。它读的是 **Windows 自己记下的电量**，不向耳机发指令，耳机休眠时也不去打扰它。",
  "hero.download": "下载 Windows 版",
  "hero.portable": "便携版",
  "hero.github": "在 GitHub 上查看",
  "hero.version": "v{version}",
  "hero.os": "Windows 10 / 11",
  "hero.free": "免费、开源（MIT）",

  "illustration.home": "首页示意：左右耳两个电量环，下方是使用记录。",
  "illustration.connected": "已连接",
  "illustration.every": "每 {seconds} 秒读取",
  "illustration.usage": "使用记录",
  "illustration.today": "今天 {time}",
  "illustration.less": "少",
  "illustration.more": "多",

  "tray.eyebrow": "托盘",
  "tray.title": "抬\u2060一\u2060眼，\u2060就\u2060知\u2060道还\u2060剩多少。",
  "tray.lead":
    "图标跟着读数变。三种样式，颜色跟随任务栏的深浅；电量低于提醒线时变红，还可以发一条 Windows 通知。下面是示意，拖一下试试。",
  "tray.example": "托盘图标示意。改变电量和样式，看图标怎么变。",
  "tray.style": "图标样式",
  "tray.style.percent": "百分比",
  "tray.style.battery": "电量条",
  "tray.style.signal": "信号塔",
  "tray.taskbar": "任务栏",
  "tray.taskbar.dark": "深色",
  "tray.taskbar.light": "浅色",
  "tray.charge": "电量",
  "tray.warningLine": "提醒线 {level}%",
  "tray.below": "低于提醒线",
  "tray.toast.title": "EarBuddy",
  "tray.toast.body": "电量 {level}%，低于提醒线。",

  "tray.feature.which.title": "显示哪块电量，你来定。",
  "tray.feature.which.text":
    "“最低”取各只耳机里最低的那块，“平均”取它们的平均。设备只报一个电量时，只有“平均”可选。**默认显示平均。**",
  "tray.feature.device.title": "跟着哪台设备，你来定。",
  "tray.feature.device.text":
    "默认是当前连着、会上报电量那一台；也可以固定一台，它没连着时**图标变淡**。",
  "tray.feature.reading.title": "没读数，也看得出来。",
  "tray.feature.reading.text": "连着但没有读数时，图标是一只**绿色的耳机**；没连着时是淡色的。",

  "screens.eyebrow": "界面",
  "screens.title": "三个页面，不用学。",
  "screens.lead": "下面的截图都是真实界面，并且跟随这一页的深浅色。",

  "home.eyebrow": "首页",
  "home.title": "电量和记录，画在首页。",
  "home.feature.ring.title": "电量画成环。",
  "home.feature.ring.text": "左耳、右耳各一个环，每次回到首页，环从空转到当前电量。",
  "home.feature.drag.title": "环里的耳机可以拖。",
  "home.feature.drag.text": "往任意方向拖出去，松手后带一点弹性回到中间。",
  "home.feature.usage.title": "用了多久，都有记录。",
  "home.feature.usage.text":
    "耳机连着电脑的时长按天累加。热力图按年看，**每周一列格子**，鼠标停在格子上，气泡跟着指针，写着那一天用了多久。",
  "home.feature.local.title": "记录只存在本机。",
  "home.feature.local.text": "和设置一起放在应用的数据目录里，卸载重装也还在。",
  "home.shot.alt": "EarBuddy 首页：电量环，下方是一年的使用记录热力图。",

  "devices.eyebrow": "设备页",
  "devices.title": "每台耳机的状态，一行看完。",
  "devices.feature.row.text": "连没连着、电量多少、上次什么时候连的，按系统的时区写。",
  "devices.feature.detail.text":
    "想看细的，点“查看详情”：Windows 把它的电量记在哪里、靠什么判断已连接，都列在里面。",
  "devices.shot.alt": "EarBuddy 设备页：这台电脑配对过的耳机、各自的连接状态和上次连接时间。",

  "settings.eyebrow": "设置页",
  "settings.title": "找不到哪一项，搜一下。",
  "settings.feature.search.text": "按 `Ctrl+K`，输入名字，回车就跳到那一行并高亮。",
  "settings.feature.heatmap.text":
    "**热力图随你调**：五种主题色，照样子选；周标签、月份标签和颜色指示器各自可以关掉。",
  "settings.feature.all.text":
    "托盘样式、读取间隔、提醒线、时间格式、开机自启、在线更新，都在这里。**改了立即生效**，并保存在本机。",
  "settings.shot.alt": "EarBuddy 设置页：顶部的搜索框、托盘图标在各档电量下的样子，以及各项开关。",

  "values.eyebrow": "为什么是 EarBuddy",
  "values.title": "轻、安静，只在本机。",
  "values.feature.read.title": "只读，不问。",
  "values.feature.read.text":
    "不向耳机发指令，读的是 Windows 自己记下的电量。耳机在休眠，EarBuddy 不去叫醒它。",
  "values.feature.native.title": "不用 Electron。",
  "values.feature.native.text":
    "用 [nsh](https://nsh.dev) 写成，一份 TypeScript 编译成原生代码；Rust 模块负责读 Windows 记下的设备和电量。",
  "values.feature.local.title": "数据不出这台电脑。",
  "values.feature.local.text": "使用记录和设置都放在应用的数据目录里。联网只为一件事：检查更新。",
  "values.feature.update.title": "自己更新。",
  "values.feature.update.text":
    "启动时查一次，之后每 6 小时查一次。只改了界面的版本走 **OTA**：几百 KB 的签名包，下次启动直接用，不用重装。",

  "download.eyebrow": "下载",
  "download.title": "把 EarBuddy 放\u2060进任务栏。",
  "download.lead": "安装包十几 MB，按用户安装，不需要管理员权限。",
  "download.meta": "v{version} · {size}",
  "download.released": "发布于 {date}",
  "download.installer": "安装包",
  "download.portable": "便携版",
  "download.portableHint": "免安装，解压即用。",
  "download.releases": "全部版本",
  "download.requirements": "系统要求",
  "download.requirementsValue":
    "Windows 10（1809）或 Windows 11。毛玻璃窗体要 Windows 11 22H2 及以上，更早的系统上是同样布局的纯色版。",
  "download.upgrade": "覆盖安装即可升级；1.1.0 及以后的版本会自己更新。",
  "download.smartscreen.title": "第一次运行时，SmartScreen 会提示“已保护你的电脑”。",
  "download.smartscreen.text": "安装包没有数字签名。点“更多信息”，再点“仍要运行”就可以了。",

  "faq.eyebrow": "常见问题",
  "faq.title": "还有想问的？",
  "faq.more": "没找到答案？到 [Issues](https://github.com/devyujie/earbuddy/issues) 提问。",

  "faq.earbuds.q": "支持哪些耳机？",
  "faq.earbuds.a":
    "会上报电量的蓝牙耳机都行，经典蓝牙和低功耗蓝牙都可以。电量由 Windows 记下，EarBuddy 只读不问。有的耳机只报一个电量，有的要连上并播放几秒声音后才报；充电盒的电量不读。",
  "faq.disturb.q": "读取电量会打扰耳机吗？",
  "faq.disturb.a":
    "不会。EarBuddy 不向耳机发指令，只读 Windows 自己记下的电量。耳机在休眠，它不去叫醒。",
  "faq.smartscreen.q": "为什么 SmartScreen 会弹出警告？",
  "faq.smartscreen.a":
    "安装包没有数字签名，Windows 对这类程序都会提示一次。点“更多信息”，再点“仍要运行”。代码在 GitHub 上公开，可以自己查看。",
  "faq.data.q": "我的数据会被上传吗？",
  "faq.data.a":
    "不会。使用记录和设置只保存在这台电脑的应用数据目录里。EarBuddy 联网只做一件事：去 GitHub 检查和下载更新。",
  "faq.platforms.q": "支持 macOS 或 Linux 吗？",
  "faq.platforms.a":
    "目前只支持 Windows 10（1809）和 Windows 11。EarBuddy 读的是 Windows 自己记下的电量，所以只有 Windows 版本。",
  "faq.languages.q": "界面有哪些语言？",
  "faq.languages.a": "简体中文、English、日本語、한국어。可以跟随系统，也可以在设置里自选。",
  "faq.price.q": "EarBuddy 是免费的吗？",
  "faq.price.a": "是。EarBuddy 以 MIT 许可开源，免费使用，源码在 GitHub 上。",

  "changelog.eyebrow": "更新日志",
  "changelog.title": "每个版本改了什么。",
  "changelog.lead": "自动读取 EarBuddy 仓库的 CHANGELOG，每个版本先列中文、再列英文。",
  "changelog.synced": "同步于 {date}",
  "changelog.viewAll": "在 GitHub 上查看完整更新日志",
  "changelog.compare": "与 {version} 对比",
  "changelog.release": "发布说明",
  "changelog.prerelease": "预发布",
  "changelog.noNotes": "这个版本没有写更新日志，可以在 GitHub 上查看发布说明。",
  "changelog.count": "{count} 处改动",
  "changelog.viewRelease": "在 GitHub 上查看",
  "changelog.fallback": "这一版的更新日志暂时只有{language}。",
  "changelog.newer": "最新版本",
  "changelog.more": "查看更早的 {count} 个版本",
  "changelog.loading": "正在加载…",
  "changelog.failed": "没有加载出来，点这里再试一次。",
  "changelog.kind.features": "新增功能",
  "changelog.kind.improvements": "体验优化",
  "changelog.kind.fixes": "问题修复",
  "changelog.kind.chores": "其他变更",
  "changelog.kind.other": "变更",
  "changelog.updates.show": "展开 {version} 的更新",
  "changelog.updates.hide": "收起 {version} 的更新",

  "notice.newVersion": "v{version} 已发布，下载按钮已指向新版本。",

  "footer.siteSource": "本站源码",
  "footer.credit": "首屏的耳机图形来自 Noun Project 上 Jerry Cannary 的作品（CC BY 3.0）。",
  "footer.tagline": "耳机电量，一眼就知道。",
  "footer.product": "产品",
  "footer.develop": "参与",
  "footer.legal": "许可",
  "footer.changelog": "更新日志",
  "footer.releases": "全部版本",
  "footer.github": "GitHub",
  "footer.issues": "问题反馈",
  "footer.contributing": "参与贡献",
  "footer.license": "MIT 许可",
  "footer.icons": "图标来自 Lucide。",
  "footer.rights": "{owner}，保留所有权利。",
  "footer.licenseNote": "EarBuddy 以 [MIT 许可]({url})发布。",

  "notFound.title": "找不到这个页面。",
  "notFound.text": "你要找的页面不存在，或者已经换了位置。",
  "notFound.home": "回到首页",
} as const;

/** Every key a locale has to translate. */
export type MessageKey = keyof typeof zhCN;
