import { create } from 'zustand';
import type { CapFinishId, CaskId, CustomizationConfig, LabelThemeId } from '@/lib/types';

interface SceneState {
  activeSection: number;
  setActiveSection: (index: number) => void;
  reduceMotion: boolean;
  setReduceMotion: (reduce: boolean) => void;
  isSceneReady: boolean;
  setIsSceneReady: (ready: boolean) => void;
  hoveredPart: string | null;
  setHoveredPart: (part: string | null) => void;
  forceExploded: boolean;
  setForceExploded: (exploded: boolean) => void;
  toggleExploded: () => void;
  capPopCount: number;
  triggerCapPop: () => void;
  resetViewCount: number;
  triggerResetView: () => void;
  customization: CustomizationConfig;
  setCask: (caskId: CaskId) => void;
  setCapFinish: (capId: CapFinishId) => void;
  setLabelTheme: (labelTheme: LabelThemeId) => void;
  setCustomName: (customName: string) => void;
  setBottleNumber: (bottleNumber: number) => void;
}

/**
 * High-frequency scroll value shared outside React state so ScrollTrigger
 * never triggers 60fps component re-renders.
 */
export const scrollState = {
  progress: 0,
  sectionProgress: 0,
  userYaw: 0,
  userPitch: 0,
  isDragging: false,
};

export const useSceneStore = create<SceneState>((set) => ({
  activeSection: 0,
  setActiveSection: (index) => set({ activeSection: index }),
  reduceMotion: false,
  setReduceMotion: (reduce) => set({ reduceMotion: reduce }),
  isSceneReady: false,
  setIsSceneReady: (ready) => set({ isSceneReady: ready }),
  hoveredPart: null,
  setHoveredPart: (part) => set({ hoveredPart: part }),
  forceExploded: false,
  setForceExploded: (exploded) => set({ forceExploded: exploded }),
  toggleExploded: () => set((state) => ({ forceExploded: !state.forceExploded })),
  capPopCount: 0,
  triggerCapPop: () => set((state) => ({ capPopCount: state.capPopCount + 1 })),
  resetViewCount: 0,
  triggerResetView: () => {
    scrollState.userYaw = 0;
    scrollState.userPitch = 0;
    set((state) => ({ resetViewCount: state.resetViewCount + 1 }));
  },
  customization: {
    caskId: 'amber',
    capId: 'gold',
    labelTheme: 'obsidian',
    customName: '',
    bottleNumber: 47,
  },
  setCask: (caskId) =>
    set((state) => ({ customization: { ...state.customization, caskId } })),
  setCapFinish: (capId) =>
    set((state) => ({ customization: { ...state.customization, capId } })),
  setLabelTheme: (labelTheme) =>
    set((state) => ({ customization: { ...state.customization, labelTheme } })),
  setCustomName: (customName) =>
    set((state) => ({
      customization: { ...state.customization, customName: customName.slice(0, 22) },
    })),
  setBottleNumber: (bottleNumber) =>
    set((state) => ({
      customization: {
        ...state.customization,
        bottleNumber: Math.max(1, Math.min(247, Math.round(bottleNumber))),
      },
    })),
}));
