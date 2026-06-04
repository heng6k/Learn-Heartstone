import { create } from "zustand";

interface SettingsStore {
  showDebug: boolean;
  autoSave: boolean;
  language: "zh-CN";
  toggleDebug: () => void;
  toggleAutoSave: () => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  showDebug: false,
  autoSave: true,
  language: "zh-CN",
  toggleDebug: () => set((state) => ({ showDebug: !state.showDebug })),
  toggleAutoSave: () => set((state) => ({ autoSave: !state.autoSave }))
}));
