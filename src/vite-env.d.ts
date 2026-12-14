/// <reference types="vite/client" />

declare module "virtual:shots-runtime" {
  export interface RuntimeShot {
    width: number;
    height: number;
    tint: string;
    lqip: string;
    hash: string;
  }
  export interface RuntimeShotManifest {
    widths: readonly number[];
    shots: Record<string, RuntimeShot | undefined>;
  }
  export const shotsRuntime: RuntimeShotManifest;
}

declare module "virtual:latest-changelog/zh-CN" {
  import type { LatestChangelog } from "@/data/changelog";
  export const latestChangelog: LatestChangelog;
}

declare module "virtual:latest-changelog/en" {
  import type { LatestChangelog } from "@/data/changelog";
  export const latestChangelog: LatestChangelog;
}
