import { create } from "zustand";

interface EditorStore {
  selectedMinionId?: string;
  editingMinionId?: string;
  activeDragId?: string;
  inspectorTab: "editor" | "logs" | "presets";
  selectMinion: (id?: string) => void;
  openEditor: (id?: string) => void;
  setActiveDrag: (id?: string) => void;
  setInspectorTab: (tab: EditorStore["inspectorTab"]) => void;
}

export const useEditorStore = create<EditorStore>((set) => ({
  inspectorTab: "editor",
  selectMinion: (id) => set({ selectedMinionId: id }),
  openEditor: (id) => set({ editingMinionId: id, selectedMinionId: id, inspectorTab: "editor" }),
  setActiveDrag: (id) => set({ activeDragId: id }),
  setInspectorTab: (tab) => set({ inspectorTab: tab })
}));
