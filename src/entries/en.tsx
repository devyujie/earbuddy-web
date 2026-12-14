import "@/styles/index.css";
import { latestChangelog } from "virtual:latest-changelog/en";

import { start } from "@/app/start";
import { en } from "@/i18n/en";

// The English page: `/en`. Carries only English copy and changelog on first load; Chinese loads on demand.
start({ locale: "en", messages: en, changelog: latestChangelog });
