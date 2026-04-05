import { create } from 'zustand';
import type { GameState, ScoredNote, SongMeta, Score, HandMode } from '../types/song';

interface GameStore {
  // Current state
  gameState: GameState;
  currentSong: SongMeta | null;
  scoredNotes: ScoredNote[];
  currentScore: Score | null;
  elapsedSeconds: number;
  playMode: 'continuous' | 'practice';
  handMode: HandMode;
  waitingForNote: boolean;

  showNoteNames: boolean;

  // Actions
  selectSong: (song: SongMeta) => void;
  startCountdown: () => void;
  startPlaying: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  finishGame: (score: Score) => void;
  resetGame: () => void;
  updateScoredNotes: (notes: ScoredNote[]) => void;
  setElapsed: (seconds: number) => void;
  setPlayMode: (mode: 'continuous' | 'practice') => void;
  setHandMode: (mode: HandMode) => void;
  setWaitingForNote: (waiting: boolean) => void;
  toggleNoteNames: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  gameState: 'loading',
  currentSong: null,
  scoredNotes: [],
  currentScore: null,
  elapsedSeconds: 0,
  playMode: 'continuous',
  handMode: 'right',
  waitingForNote: false,
  showNoteNames: true,

  selectSong: (song) =>
    set({ currentSong: song, gameState: 'loading', scoredNotes: [], currentScore: null, elapsedSeconds: 0 }),

  startCountdown: () => set({ gameState: 'countdown' }),

  startPlaying: () => set({ gameState: 'playing' }),

  pauseGame: () => set((state) => (state.gameState === 'playing' ? { gameState: 'paused' } : state)),

  resumeGame: () => set((state) => (state.gameState === 'paused' ? { gameState: 'playing' } : state)),

  finishGame: (score) => set({ gameState: 'finished', currentScore: score }),

  resetGame: () =>
    set({ gameState: 'loading', scoredNotes: [], currentScore: null, elapsedSeconds: 0, waitingForNote: false }),

  updateScoredNotes: (notes) => set({ scoredNotes: notes }),

  setElapsed: (seconds) => set({ elapsedSeconds: seconds }),

  setPlayMode: (mode) => set({ playMode: mode }),

  setHandMode: (mode) => set({ handMode: mode }),

  setWaitingForNote: (waiting) => set({ waitingForNote: waiting }),

  toggleNoteNames: () => set((state) => ({ showNoteNames: !state.showNoteNames })),
}));
