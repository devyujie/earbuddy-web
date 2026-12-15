/**
 * The site's words, in Simplified Chinese. This file is the source of truth for the keys: the English file has to
 * name every one of them, so a string cannot go missing in one language.
 *
 * `{name}` is filled in by `t()`. `**word**` makes a word bold and `` `word` `` sets it in code.
 */
export const zhCN = {
  // `\u2060` is a word joiner: a nothing-to-see character that keeps a headline from breaking in the middle
  // of a word, so that it breaks where a reader would pause.
  "meta.title": "EarBuddy — 耳机电量，看一眼就知道",
  "meta.description":
    "免费开源的 Windows 任务栏蓝牙耳机电量查看工具。直接读取 Windows 系统记录的电量，不向耳机发送额外指令。",

  "a11y.skipToContent": "跳到主要内容",
  "a11y.githubWindow": "在 GitHub 上打开",
  "a11y.newTab": "在新标签页打开",
  "a11y.toTop": "回到顶部",

  "nav.features": "功能",
  "nav.screens": "界面预览",
  "nav.download": "下载",
  "nav.changelog": "更新日志",
  "nav.language": "语言",
  "nav.theme.toDark": "切换到深色模式",
  "nav.theme.toLight": "切换到浅色模式",
  "nav.menu.open": "打开菜单",
  "nav.menu.close": "关闭菜单",

  "hero.version": "v{version}",
  "hero.title": "耳机电量，看\u2060一\u2060眼\u2060就\u2060知\u2060道",
  "hero.typed":
    "常驻任务栏，安静不打扰耳机|电量偏低时，图标变红提醒|记录一整年使用时长，生成热力图|直接读取系统电量，不额外耗电",
  "hero.lead":
    "一款常驻任务栏的蓝牙耳机电量查看工具。直接读取 **Windows 系统记录的电量**，不向耳机发送额外指令。",
  "hero.download": "下载 Windows 版本",
  "hero.free": "免费 · 开源 · MIT 开源协议",

  "tray.eyebrow": "托盘图标",
  "tray.title": "瞄\u2060一\u2060眼\u2060任务栏，就知道还剩多少电",
  "tray.lead": "提供三种图标样式，自动适配任务栏深浅色；电量低于提醒线时，图标会变红提醒。",
  "tray.example": "托盘图标交互演示：拖动滑块或切换样式即可预览效果。",
  "tray.style": "图标样式",
  "tray.style.percent": "百分比",
  "tray.style.battery": "电量条",
  "tray.style.signal": "信号塔",
  "tray.taskbar": "任务栏",
  "tray.taskbar.dark": "深色",
  "tray.taskbar.light": "浅色",
  "tray.charge": "电量",
  "tray.warningLine": "低电量提醒线 {level}%",
  "tray.below": "已低于提醒线",
  "tray.toast.title": "EarBuddy",
  "tray.toast.body": "当前电量 {level}%，已低于低电量提醒线。",

  "tray.feature.notify.title": "低电量弹窗提醒",
  "tray.feature.notify.text":
    "电量降到提醒线以下时，图标变红并可发送 Windows 系统通知；充电或断开重连后才会再次提醒。",
  "tray.feature.device.title": "自动切换或固定设备",
  "tray.feature.device.text":
    "默认自动显示当前连接的耳机，也可以固定某一台设备；断开连接时**图标会变淡**。",
  "tray.feature.reading.title": "没有电量数据时也能分辨状态",
  "tray.feature.reading.text": "已连接但暂未获取到电量时显示为**绿色耳机图标**，未连接时图标变淡。",

  "screens.eyebrow": "界面预览",
  "screens.title": "界面简单直观，上手就能用",
  "screens.lead": "以下均为软件真实截图，随页面深浅色模式自动切换。",

  "home.feature.ring.title": "环形电量进度",
  "home.feature.ring.text": "回到首页时，电量圆环会从零平滑转到当前电量。",
  "home.feature.volume.title": "实时播放音量条",
  "home.feature.volume.text":
    "连上耳机后，右侧用 24 根竖条实时显示播放音量，低音在左、高音在右，偏大时变黄，不会调用麦克风。",
  "home.feature.drag.title": "电量环里的耳机可以拖拽",
  "home.feature.drag.text": "可以把圆环中间的耳机往任意方向拉出来，松手后自动弹回原位。",
  "home.feature.usage.title": "每日使用时长记录",
  "home.feature.usage.text": "按天累计耳机连接时长，一整年的使用情况汇成一张热力图。",
  "home.shot.alt": "EarBuddy 首页：左边是电量环，右边是耳机音量，下方是一年的使用记录。",

  "devices.title": "所有配对耳机，一页看清",
  "devices.feature.row.text": "每台耳机占一行，列出连接状态、剩余电量和上次连接时间。",
  "devices.feature.empty.text": "还没有配对任何耳机时，页面只会居中提示“暂无连接设备”。",
  "devices.shot.alt": "EarBuddy 设备页：配对过的耳机、连接状态和上次连接时间。",

  "settings.title": "想找哪个设置，直接搜",
  "settings.feature.search.text": "按下 `Ctrl+K` 搜索设置项，回车直接定位。",
  "settings.feature.heatmap.text":
    "**热力图支持自定义配色**：五种主题色任选，标签和图例可以单独隐藏。",
  "settings.feature.all.text":
    "托盘图标样式、电量读取间隔、低电量提醒线、开机自启动和自动更新都在这里，**修改后立即生效**。",
  "settings.shot.alt": "EarBuddy 设置页：搜索框、托盘图标预览和各项开关。",

  "values.title": "轻量、安静，数据全部留在本地",
  "values.feature.read.title": "只读取记录，不打扰耳机",
  "values.feature.read.text":
    "只从 Windows 系统读取已有电量，不向耳机发指令，也不唤醒休眠中的耳机。",
  "values.feature.native.title": "原生构建，小巧不占内存",
  "values.feature.native.text":
    "基于 [nsh](https://nsh.dev) 开发，将 TypeScript 直接编译为原生程序，安装包只有十几 MB。",
  "values.feature.local.title": "所有数据只存在本地",
  "values.feature.local.text": "使用记录和个人设置都保存在本地电脑，联网仅用于检查新版本。",
  "values.feature.update.title": "支持自动检查更新",
  "values.feature.update.text": "启动时自动检查一次更新，之后每 3 小时检查一次。",

  "download.title": "下载 EarBuddy，放\u2060进任务栏",
  "download.lead": "直接安装到当前用户目录，不需要管理员权限。",
  "download.meta": "v{version} · {size} · {date}",
  "download.installer": "安装包",
  "download.portable": "便携版",
  "download.portableHint": "免安装，解压即可运行",
  "download.requirements": "系统要求",
  "download.requirementsValue": "Windows 10（1809）或 Windows 11",

  "faq.eyebrow": "常见问题",
  "faq.title": "你可能还想了解",
  "faq.more":
    "没有找到想要的答案？欢迎前往 [GitHub 问题反馈](https://github.com/devyujie/earbuddy/issues) 提问。",

  "faq.earbuds.q": "支持哪些耳机？",
  "faq.earbuds.a":
    "只要支持向 Windows 系统上报电量的蓝牙耳机都可以。EarBuddy 只读取系统已记录的电量，不主动请求耳机；暂不支持读取充电盒电量。",
  "faq.disturb.q": "读取电量会打扰耳机吗？",
  "faq.disturb.a":
    "不会。软件不向耳机发送指令，只读取 Windows 系统保存的电量记录，也不会唤醒休眠中的耳机。",
  "faq.smartscreen.q": "为什么 Windows SmartScreen 会弹出安全警告？",
  "faq.smartscreen.a":
    "安装包没有购买商业数字签名，首次运行时 Windows 会提示一次。点击弹窗中的“更多信息”，再点击“仍要运行”即可。",
  "faq.data.q": "我的数据会被上传吗？",
  "faq.data.a": "不会。所有使用记录和设置都保存在本地电脑，联网仅用于检查新版本。",
  "faq.platforms.q": "支持 macOS 或 Linux 吗？",
  "faq.platforms.a": "目前仅支持 Windows 10（1809 及以上版本）和 Windows 11。",
  "faq.languages.q": "界面有哪些语言？",
  "faq.languages.a": "支持简体中文、英文、日文和韩文四种语言，默认自动跟随系统语言。",
  "faq.price.q": "EarBuddy 是免费的吗？",
  "faq.price.a": "完全免费，基于 MIT 开源协议发布，源代码托管在 GitHub。",

  "changelog.title": "最新版本更新内容",
  "changelog.synced": "同步于 {date}",
  "changelog.release": "发布说明",
  "changelog.prerelease": "预览版本",
  "changelog.noNotes": "该版本暂未提供更新说明。",
  "changelog.count": "{count} 处改动",
  "changelog.fallback": "该版本的更新日志目前仅提供{language}版本。",
  "changelog.earlier": "查看更多版本的更新日志",
  "changelog.expand": "展开剩余 {count} 条内容",
  "changelog.collapse": "收起内容",
  "changelog.kind.features": "新增功能",
  "changelog.kind.improvements": "体验优化",
  "changelog.kind.fixes": "问题修复",
  "changelog.kind.chores": "其他变更",
  "changelog.kind.other": "变更",

  "notice.newVersion": "检测到新版本 v{version} 已发布",

  "footer.siteSource": "网站源码",
  "footer.product": "关于软件",
  "footer.develop": "参与项目",
  "footer.legal": "协议与源码",
  "footer.changelog": "更新日志",
  "footer.releases": "全部版本",
  "footer.github": "GitHub",
  "footer.issues": "问题反馈",
  "footer.contributing": "参与贡献",
  "footer.license": "MIT 开源协议",
  "footer.icons": "界面图标来自 Lucide",
  "footer.rights": "，保留所有权利。",
  "footer.licenseNote": "EarBuddy 基于 [MIT 开源协议]({url}) 发布",

  "notFound.title": "找不到这个页面",
  "notFound.text": "你访问的页面不存在，或者链接地址已经变更。",
  "notFound.home": "返回首页",
} as const;

/** Every key a locale has to translate. */
export type MessageKey = keyof typeof zhCN;
