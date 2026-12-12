import "@/styles/index.css";
import { start } from "@/app/start";
import { zhCN } from "@/i18n/zh-CN";

// The Chinese page: `/`. Its entry carries this language's words and no other's.
start({ locale: "zh-CN", messages: zhCN });
