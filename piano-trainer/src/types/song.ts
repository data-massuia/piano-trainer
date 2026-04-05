export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type Hand = 'left' | 'right';
export type HandMode = 'both' | 'right' | 'left';

export interface SongMeta {
  id: string;
  title: string;
  artist: string;
  difficulty: Difficulty;
  midiFile: string;
  trackIndex: number;            // backward compat, = rightHandTrack
  rightHandTrack: number;
  leftHandTrack: number | null;  // null = no LH track available
  durationSeconds: number;
  noteCount: number;
  bpm?: number;
  order: number;
}

export interface NoteEvent {
  /** MIDI note number (e.g., 60 = C4) */
  midi: number;
  /** Note name (e.g., "C4") */
  name: string;
  /** Start time in seconds from song start */
  time: number;
  /** Duration in seconds */
  duration: number;
  /** Which hand this note belongs to */
  hand: Hand;
}

export interface DetectedNote {
  /** Note name (e.g., "A4") */
  note: string;
  /** Timestamp from performance.now() */
  timestamp: number;
  /** Detection confidence 0-1 */
  confidence: number;
}

export type NoteResult = 'hit' | 'wrong' | 'miss' | 'pending';

export interface ScoredNote {
  expected: NoteEvent;
  result: NoteResult;
}

export interface Score {
  songId: string;
  hits: number;
  wrongs: number;
  misses: number;
  total: number;
  accuracy: number;
}

export type GameState = 'loading' | 'countdown' | 'playing' | 'paused' | 'finished';
