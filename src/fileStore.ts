import { create } from "zustand";

export const useFileStore = create<{
  file: File | null;
  setFile: (file: File | null) => void;
}>((set) => ({
  file: null,
  setFile: (file) => set({ file }),
}));
