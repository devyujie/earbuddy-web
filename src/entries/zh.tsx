import "@/styles/index.css";
import { latestChangelog } from "virtual:latest-changelog/zh-CN";

import { start } from "@/app/start";
import { zhCN } from "@/i18n/zh-CN";

// The Chinese page: `/`. Carries only Chinese copy and changelog on first load; English loads on demand.
start({ locale: "zh-CN", messages: zhCN, changelog: latestChangelog });
