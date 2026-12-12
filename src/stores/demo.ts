import { create } from "zustand";

/** What the tray icon says with its shape: the charge as a number, a battery, or signal bars. */
export type TrayStyle = "percent" | "battery" | "signal";

interface Demo {
  style: TrayStyle;
  /** The charge shown, from 0 to 100. The warning line of the illustration is 20. */
  charge: number;
  /** The appearance of the taskbar the icon sits on, which is the system's and may differ from this page's. */
  taskbar: "dark" | "light";
  setStyle: (style: TrayStyle) => void;
  setCharge: (charge: number) => void;
  setTaskbar: (taskbar: "dark" | "light") => void;
}

/** The state of the tray demonstration. The first values are also the ones the page is pre-rendered with. */
export const useDemo = create<Demo>((set) => ({
  style: "percent",
  charge: 72,
  taskbar: "dark",
  setStyle: (style) => set({ style }),
  setCharge: (charge) => set({ charge: Math.max(0, Math.min(100, Math.round(charge))) }),
  setTaskbar: (taskbar) => set({ taskbar }),
}));

/** Below this the icon turns red, as the app does under its (default) warning line. */
export const WARNING_LINE = 20;
