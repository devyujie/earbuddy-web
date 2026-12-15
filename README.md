<div align="center">

<img src="public/mark.svg" width="76" alt="" />

# earbuddy-web

[EarBuddy](https://github.com/devyujie/earbuddy) 的官网。  
The website of EarBuddy, a Bluetooth earbud battery monitor for the Windows taskbar.

</div>

中英双语，适配手机、平板和桌面，支持浅色与深色外观。  
In Chinese and English, on phones, tablets and desktops, in a light and a dark appearance.

![打开的页面：标题、下载按钮，和应用的真实界面](docs/opening.png)

<details>
<summary>再看两张 · Two more</summary>

![托盘图标演示](docs/tray.png)

![更新日志（深色外观）](docs/changelog.png)

</details>

## 技术栈 · Built with

|            |                                                                                                                                          |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 框架       | [React 19](https://react.dev) · [React Router](https://reactrouter.com) · [zustand](https://zustand.docs.pmnd.rs)                        |
| 样式       | [Tailwind CSS 4](https://tailwindcss.com)                                                                                                |
| 组件       | [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com) · [Magic UI](https://magicui.design) · [Lucide](https://lucide.dev) |
| 内容       | [markstream-react](https://www.npmjs.com/package/markstream-react) 把更新日志渲染成 HTML                                                 |
| 构建与检查 | [Vite 8](https://vite.dev) · TypeScript · oxlint · oxfmt                                                                                 |

页面在构建时预渲染成完整的 HTML，样式内联；只有会变化的部分由浏览器接管。

发布说明与截图随 App 仓库自动更新：每 2 小时拉取一次（北京时间双数小时的 23 分）。GitHub 的定时可能延后，偶尔也会漏掉一次，漏了也只晚两小时。

## 许可 · License

[MIT](LICENSE)。第三方组件见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
