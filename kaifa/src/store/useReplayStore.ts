import { create } from "zustand";

interface ReplayStore {
  currentStep: number;
  playing: boolean;
  speed: number;
  setStep: (step: number) => void;
  togglePlaying: () => void;
  setSpeed: (speed: number) => void;
}

export const useReplayStore = create<ReplayStore>((set) => ({
  currentStep: 0,
  playing: false,
  speed: 1,
  setStep: (step) => set({ currentStep: Math.max(0, step) }),
  togglePlaying: () => set((state) => ({ playing: !state.playing })),
  setSpeed: (speed) => set({ speed })
}));
