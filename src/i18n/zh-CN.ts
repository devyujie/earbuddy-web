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
    "常驻 Windows 任务栏的蓝牙耳机电量监控，免费开源。只读 Windows 记下的电量，不打扰耳机。",

  "a11y.skipToContent": "跳到主要内容",
  "a11y.githubWindow": "在 GitHub 上打开",
  "a11y.newTab": "在新标签页打开",
  "a11y.toTop": "回到顶部",

  "nav.features": "功能",
  "nav.screens": "界面",
  "nav.download": "下载",
  "nav.changelog": "更新日志",
  "nav.language": "语言",
  "nav.theme.toDark": "切换到深色外观",
  "nav.theme.toLight": "切换到浅色外观",
  "nav.menu.open": "打开菜单",
  "nav.menu.close": "关闭菜单",

  "hero.version": "v{version}",
  "hero.title": "耳机电量，一\u2060眼\u2060就\u2060知\u2060道。",
  "hero.typed":
    "常驻任务栏，不打扰耳机|电量低了，变红提醒|一年的使用，一张热力图|读的是 Windows 记下的电量",
  "hero.lead": "一款蓝牙耳机电量监控。只读 **Windows 记下的电量**，不向耳机发指令。",
  "hero.download": "下载 Windows 版",
  "hero.free": "免费 · 开源 · MIT",

  "tray.eyebrow": "托盘图标",
  "tray.title": "抬\u2060一\u2060眼，\u2060就\u2060知\u2060道还\u2060剩多少。",
  "tray.lead": "三种图标样式，跟随任务栏的深浅色；电量低于提醒线时变红提醒。",
  "tray.example": "托盘图标演示：随电量和样式变化。",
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

  "tray.feature.notify.title": "低了，通知一条。",
  "tray.feature.notify.text":
    "电量降到提醒线时，图标变红，还可以发一条 Windows 通知；充电或断开后才会再次通知。",
  "tray.feature.device.title": "自动跟随，或固定",
  "tray.feature.device.text": "默认跟随当前连接的设备，也可以固定一台，它离线时**图标变淡**。",
  "tray.feature.reading.title": "没读数也看得出来",
  "tray.feature.reading.text": "已连接但没有读数时是**绿色耳机**，未连接时变淡。",

  "screens.eyebrow": "界面",
  "screens.title": "每个页面，都不用学。",
  "screens.lead": "真实截图，跟随页面的深浅色。",

  "home.feature.ring.title": "电量画成环。",
  "home.feature.ring.text": "回到首页时，环从空转到当前的电量。",
  "home.feature.volume.title": "连上耳机，右边多出音量。",
  "home.feature.volume.text":
    "正在播放的声音画成 24 根竖条，低音在左、高音在右，偏响时变黄；不碰麦克风。",
  "home.feature.drag.title": "环里的耳机可以拖。",
  "home.feature.drag.text": "往任意方向拖出去，松手后弹回中间。",
  "home.feature.usage.title": "用了多久，都有记录。",
  "home.feature.usage.text": "连接时长按天累加，一年的使用画成热力图。",
  "home.shot.alt": "EarBuddy 首页：左边是电量环，右边是耳机音量，下方是一年的使用记录。",

  "devices.title": "每台耳机，一行看完。",
  "devices.feature.row.text": "连接状态、电量、上次连接时间。",
  "devices.feature.empty.text": "一台都没配对时，页面只剩居中的一句“暂无连接设备”。",
  "devices.shot.alt": "EarBuddy 设备页：配对过的耳机、连接状态和上次连接时间。",

  "settings.title": "找不到哪一项，搜一下。",
  "settings.feature.search.text": "`Ctrl+K` 搜索，回车直达那一项。",
  "settings.feature.heatmap.text": "**热力图可换主题色**：五种任选，标签和图例可以单独隐藏。",
  "settings.feature.all.text":
    "托盘样式、读取间隔、提醒线、开机自启、在线更新，都在这里，**改了立即生效**。",
  "settings.shot.alt": "EarBuddy 设置页：搜索框、托盘图标预览和各项开关。",

  "values.title": "轻、安静，只在本机。",
  "values.feature.read.title": "只读，不问。",
  "values.feature.read.text": "不向耳机发指令，也不叫醒休眠的耳机。",
  "values.feature.native.title": "不是 Electron。",
  "values.feature.native.text":
    "用 [nsh](https://nsh.dev) 写成，TypeScript 直接编译成原生代码，所以安装包才十几 MB。",
  "values.feature.local.title": "数据不出本机。",
  "values.feature.local.text": "记录和设置都在本机，联网只为检查更新。",
  "values.feature.update.title": "自己更新。",
  "values.feature.update.text": "启动时查一次，之后每 3 小时一次；多数更新不用重装。",

  "download.title": "把 EarBuddy 放\u2060进任务栏。",
  "download.lead": "按用户安装，不需要管理员权限。",
  "download.meta": "v{version} · {size} · {date}",
  "download.installer": "安装包",
  "download.portable": "便携版",
  "download.portableHint": "解压即用",
  "download.requirements": "系统要求",
  "download.requirementsValue": "Windows 10（1809）或 Windows 11",

  "faq.eyebrow": "常见问题",
  "faq.title": "还有想问的？",
  "faq.more": "没找到答案？到 [Issues](https://github.com/devyujie/earbuddy/issues) 提问。",

  "faq.earbuds.q": "支持哪些耳机？",
  "faq.earbuds.a":
    "会上报电量的蓝牙耳机都行。电量由 Windows 记下，EarBuddy 只读不问；充电盒的电量不读。",
  "faq.disturb.q": "读取电量会打扰耳机吗？",
  "faq.disturb.a": "不会。它不向耳机发指令，只读 Windows 记下的电量，也不叫醒休眠的耳机。",
  "faq.smartscreen.q": "为什么 SmartScreen 会弹出警告？",
  "faq.smartscreen.a":
    "安装包没有数字签名，所以 Windows 会提示一次。点“更多信息”，再点“仍要运行”。",
  "faq.data.q": "我的数据会被上传吗？",
  "faq.data.a": "不会。记录和设置只保存在本机，联网只为检查更新。",
  "faq.platforms.q": "支持 macOS 或 Linux 吗？",
  "faq.platforms.a": "目前只有 Windows 10（1809）和 Windows 11。",
  "faq.languages.q": "界面有哪些语言？",
  "faq.languages.a": "简体中文、English、日本語、한국어，可以跟随系统。",
  "faq.price.q": "EarBuddy 是免费的吗？",
  "faq.price.a": "免费。以 MIT 许可开源，源码在 GitHub。",

  "changelog.title": "最新版本改了什么。",
  "changelog.synced": "同步于 {date}",
  "changelog.release": "发布说明",
  "changelog.prerelease": "预发布",
  "changelog.noNotes": "这个版本没有写更新日志。",
  "changelog.count": "{count} 处改动",
  "changelog.fallback": "这一版的日志暂时只有{language}。",
  "changelog.earlier": "查看更多版本的更新日志",
  "changelog.expand": "展开其余 {count} 条",
  "changelog.collapse": "收起",
  "changelog.kind.features": "新增功能",
  "changelog.kind.improvements": "体验优化",
  "changelog.kind.fixes": "问题修复",
  "changelog.kind.chores": "其他变更",
  "changelog.kind.other": "变更",

  "notice.newVersion": "新版本 v{version} 已发布。",

  "footer.siteSource": "本站源码",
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
  "footer.rights": "，保留所有权利。",
  "footer.licenseNote": "EarBuddy 以 [MIT 许可]({url})发布。",

  "notFound.title": "找不到这个页面。",
  "notFound.text": "你要找的页面不存在，或者已经换了位置。",
  "notFound.home": "回到首页",
} as const;

/** Every key a locale has to translate. */
export type MessageKey = keyof typeof zhCN;
