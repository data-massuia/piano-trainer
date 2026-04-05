import { create } from 'zustand';

const SETTINGS_KEY = 'piano-trainer-settings';

interface Settings {
  timingToleranceMs: number; // default 150
  volume: number;             // 0–1, default 0.8
  scrollSpeed: number;        // pixels/sec, default 130
}

interface SettingsStore extends Settings {
  setTimingToleranceMs: (v: number) => void;
  setVolume: (v: number) => void;
  setScrollSpeed: (v: number) => void;
}

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...defaultSettings, ...JSON.parse(raw) } as Settings;
    }
  } catch {
    // ignore
  }
  return defaultSettings;
}

const defaultSettings: Settings = {
  timingToleranceMs: 150,
  volume: 0.8,
  scrollSpeed: 130,
};

function persist(settings: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

const initialSettings = loadSettings();

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...initialSettings,

  setTimingToleranceMs: (v) => {
    set({ timingToleranceMs: v });
    persist({ timingToleranceMs: v, volume: get().volume, scrollSpeed: get().scrollSpeed });
  },

  setVolume: (v) => {
    set({ volume: v });
    persist({ timingToleranceMs: get().timingToleranceMs, volume: v, scrollSpeed: get().scrollSpeed });
  },

  setScrollSpeed: (v) => {
    set({ scrollSpeed: v });
    persist({ timingToleranceMs: get().timingToleranceMs, volume: get().volume, scrollSpeed: v });
  },
}));
