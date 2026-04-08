# Piano Trainer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a desktop piano trainer app that plays songs with scrolling staff notation while detecting notes via microphone and scoring accuracy in real-time.

**Architecture:** Tauri v2 desktop app with a React/TypeScript frontend handling UI, MIDI parsing, game logic, and a thin Rust backend for microphone audio capture and pitch detection. VexFlow renders staff notation on Canvas. Tone.js handles audio playback.

**Tech Stack:** Tauri v2, React 18+, TypeScript, VexFlow (notation), Tone.js (audio), @tonejs/midi (MIDI parsing), Zustand (state), Rust with cpal (audio capture) and pitch-detection (YIN algorithm), Vite, pnpm

**Spec:** `docs/superpowers/specs/2026-04-03-piano-trainer-design.md`

---

## File Structure

```
piano-trainer/
├── src-tauri/
│   ├── Cargo.toml
│   ├── src/
│   │   ├── main.rs                  # Tauri entry point, register commands
│   │   ├── audio_capture.rs         # Microphone capture via cpal
│   │   ├── pitch_detector.rs        # YIN pitch detection + note mapping
│   │   └── lib.rs                   # Module declarations
│   └── tauri.conf.json
├── src/
│   ├── main.tsx                     # React entry point
│   ├── App.tsx                      # Router / top-level layout
│   ├── stores/
│   │   └── gameStore.ts             # Zustand store: game state, score, detected notes
│   ├── types/
│   │   └── song.ts                  # TypeScript types: Song, NoteEvent, GameState, Score
│   ├── lib/
│   │   ├── midiParser.ts            # Parse MIDI -> NoteEvent[] using @tonejs/midi
│   │   ├── noteMatching.ts          # Compare detected notes vs expected notes
│   │   └── scoring.ts               # Calculate accuracy from hits/wrongs/misses
│   ├── screens/
│   │   ├── SongLibrary.tsx          # Song list with difficulty tabs
│   │   ├── PlayAlong.tsx            # Main play-along screen (orchestrator)
│   │   ├── ScoreScreen.tsx          # End-of-song score display
│   │   └── MicOnboarding.tsx        # Mic permission + test screen
│   ├── components/
│   │   ├── StaffRenderer.tsx        # VexFlow staff notation with scrolling playhead
│   │   ├── VirtualKeyboard.tsx      # Piano keyboard visualization
│   │   ├── Countdown.tsx            # 3-2-1 countdown overlay
│   │   └── PauseOverlay.tsx         # Pause menu (resume/restart/quit)
│   ├── hooks/
│   │   ├── usePitchDetection.ts     # Subscribe to Tauri pitch events
│   │   ├── useGameClock.ts          # Sync game timing with Tone.js Transport
│   │   └── useAudioPlayback.ts      # Tone.js MIDI playback control
│   └── assets/
│       ├── songs.json               # Song catalog metadata
│       └── midi/                    # Bundled MIDI files
│           ├── beginner/
│           ├── intermediate/
│           └── advanced/
├── tests/
│   ├── midiParser.test.ts           # MIDI parsing + chord flattening tests
│   ├── noteMatching.test.ts         # Note matching logic tests
│   └── scoring.test.ts             # Score calculation tests
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `piano-trainer/` (entire project scaffold via Tauri CLI)
- Modify: `piano-trainer/package.json` (add dependencies)
- Modify: `piano-trainer/src-tauri/Cargo.toml` (add Rust dependencies)

- [ ] **Step 1: Scaffold Tauri v2 project**

```bash
cd /Users/data-massuia/Documents/GitHub
pnpm create tauri-app piano-trainer --template react-ts
```

When prompted: select TypeScript, pnpm, React.

- [ ] **Step 2: Install frontend dependencies**

```bash
cd /Users/data-massuia/Documents/GitHub/piano-trainer
pnpm add vexflow tone @tonejs/midi zustand
pnpm add -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Add Rust dependencies**

Edit `src-tauri/Cargo.toml`, add under `[dependencies]`:

```toml
cpal = "0.15"
pitch-detection = "0.3"
```

- [ ] **Step 4: Configure Vitest**

Create `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});
```

Add to `package.json` scripts:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Create directory structure**

```bash
mkdir -p src/stores src/types src/lib src/screens src/components src/hooks src/assets/midi/beginner src/assets/midi/intermediate src/assets/midi/advanced tests
```

- [ ] **Step 6: Verify project builds and runs**

```bash
pnpm tauri dev
```

Expected: Tauri window opens with default React template.

- [ ] **Step 7: Commit**

```bash
git add piano-trainer/
git commit -m "feat: scaffold Tauri v2 project with React/TypeScript and dependencies"
```

---

## Task 2: TypeScript Types

**Files:**
- Create: `src/types/song.ts`

- [ ] **Step 1: Define all shared types**

```typescript
// src/types/song.ts

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface SongMeta {
  id: string;
  title: string;
  artist: string;
  difficulty: Difficulty;
  midiFile: string;
  trackIndex: number;
  durationSeconds: number;
  noteCount: number;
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
```

- [ ] **Step 2: Commit**

```bash
git add src/types/song.ts
git commit -m "feat: add TypeScript types for song, notes, scoring, and game state"
```

---

## Task 3: MIDI Parser

**Files:**
- Create: `src/lib/midiParser.ts`
- Create: `tests/midiParser.test.ts`

- [ ] **Step 1: Write failing tests for MIDI parsing**

```typescript
// tests/midiParser.test.ts
import { describe, it, expect } from 'vitest';
import { parseMidi, flattenChords, midiNoteToName } from '../src/lib/midiParser';

describe('midiNoteToName', () => {
  it('converts MIDI number 60 to C4', () => {
    expect(midiNoteToName(60)).toBe('C4');
  });

  it('converts MIDI number 69 to A4', () => {
    expect(midiNoteToName(69)).toBe('A4');
  });

  it('converts MIDI number 61 to C#4', () => {
    expect(midiNoteToName(61)).toBe('C#4');
  });
});

describe('flattenChords', () => {
  it('keeps single notes unchanged', () => {
    const notes = [
      { midi: 60, name: 'C4', time: 0, duration: 0.5 },
      { midi: 64, name: 'E4', time: 0.5, duration: 0.5 },
    ];
    expect(flattenChords(notes)).toEqual(notes);
  });

  it('keeps only highest note when notes overlap at same time', () => {
    const notes = [
      { midi: 60, name: 'C4', time: 0, duration: 0.5 },
      { midi: 64, name: 'E4', time: 0, duration: 0.5 },
      { midi: 67, name: 'G4', time: 0, duration: 0.5 },
    ];
    const result = flattenChords(notes);
    expect(result).toHaveLength(1);
    expect(result[0].midi).toBe(67);
  });

  it('handles mixed chords and single notes', () => {
    const notes = [
      { midi: 60, name: 'C4', time: 0, duration: 0.5 },
      { midi: 64, name: 'E4', time: 0, duration: 0.5 },
      { midi: 72, name: 'C5', time: 1.0, duration: 0.5 },
    ];
    const result = flattenChords(notes);
    expect(result).toHaveLength(2);
    expect(result[0].midi).toBe(64);
    expect(result[1].midi).toBe(72);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /Users/data-massuia/Documents/GitHub/piano-trainer
pnpm test
```

Expected: FAIL -- modules not found.

- [ ] **Step 3: Implement MIDI parser**

```typescript
// src/lib/midiParser.ts
import { Midi } from '@tonejs/midi';
import type { NoteEvent } from '../types/song';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiNoteToName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const note = NOTE_NAMES[midi % 12];
  return `${note}${octave}`;
}

export function flattenChords(notes: NoteEvent[]): NoteEvent[] {
  const grouped = new Map<number, NoteEvent[]>();

  for (const note of notes) {
    const timeKey = Math.round(note.time * 1000); // group by ms
    const group = grouped.get(timeKey) ?? [];
    group.push(note);
    grouped.set(timeKey, group);
  }

  const result: NoteEvent[] = [];
  for (const group of grouped.values()) {
    const highest = group.reduce((a, b) => (a.midi > b.midi ? a : b));
    result.push(highest);
  }

  return result.sort((a, b) => a.time - b.time);
}

export function parseMidi(midiData: ArrayBuffer, trackIndex: number): NoteEvent[] {
  const midi = new Midi(midiData);

  if (trackIndex >= midi.tracks.length) {
    throw new Error(`Track index ${trackIndex} out of range (${midi.tracks.length} tracks)`);
  }

  const track = midi.tracks[trackIndex];
  const notes: NoteEvent[] = track.notes.map((note) => ({
    midi: note.midi,
    name: midiNoteToName(note.midi),
    time: note.time,
    duration: note.duration,
  }));

  return flattenChords(notes);
}

export function getMidiTempo(midiData: ArrayBuffer): number {
  const midi = new Midi(midiData);
  return midi.header.tempos.length > 0 ? midi.header.tempos[0].bpm : 120;
}

export function getMidiDuration(midiData: ArrayBuffer): number {
  const midi = new Midi(midiData);
  return midi.duration;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
pnpm test
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/midiParser.ts tests/midiParser.test.ts
git commit -m "feat: add MIDI parser with chord flattening and note name conversion"
```

---

## Task 4: Note Matching Logic

**Files:**
- Create: `src/lib/noteMatching.ts`
- Create: `tests/noteMatching.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// tests/noteMatching.test.ts
import { describe, it, expect } from 'vitest';
import { matchNote, TIMING_TOLERANCE_MS } from '../src/lib/noteMatching';
import type { NoteEvent, ScoredNote } from '../src/types/song';

describe('matchNote', () => {
  const makeNote = (name: string, time: number): NoteEvent => ({
    midi: 60,
    name,
    time,
    duration: 0.5,
  });

  it('returns hit when correct note played within window', () => {
    const expected: ScoredNote = { expected: makeNote('C4', 1.0), result: 'pending' };
    const result = matchNote(expected, 'C4', 1.05);
    expect(result.result).toBe('hit');
  });

  it('returns wrong when incorrect note played within window', () => {
    const expected: ScoredNote = { expected: makeNote('C4', 1.0), result: 'pending' };
    const result = matchNote(expected, 'D4', 1.05);
    expect(result.result).toBe('wrong');
  });

  it('returns pending when note played outside window', () => {
    const expected: ScoredNote = { expected: makeNote('C4', 1.0), result: 'pending' };
    const result = matchNote(expected, 'C4', 2.0);
    expect(result.result).toBe('pending');
  });

  it('does not overwrite already scored notes', () => {
    const expected: ScoredNote = { expected: makeNote('C4', 1.0), result: 'hit' };
    const result = matchNote(expected, 'D4', 1.05);
    expect(result.result).toBe('hit');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
pnpm test
```

Expected: FAIL -- module not found.

- [ ] **Step 3: Implement note matching**

```typescript
// src/lib/noteMatching.ts
import type { ScoredNote } from '../types/song';

/** Timing tolerance: 300ms window centered on note time (150ms each side) */
export const TIMING_TOLERANCE_MS = 150;

export function matchNote(
  scoredNote: ScoredNote,
  detectedNoteName: string,
  currentTimeSec: number
): ScoredNote {
  // Don't overwrite already-scored notes
  if (scoredNote.result !== 'pending') {
    return scoredNote;
  }

  const toleranceSec = TIMING_TOLERANCE_MS / 1000;
  const noteTime = scoredNote.expected.time;
  const windowStart = noteTime - toleranceSec;
  const windowEnd = noteTime + toleranceSec;

  // Outside the hit window -- no change
  if (currentTimeSec < windowStart || currentTimeSec > windowEnd) {
    return scoredNote;
  }

  // Inside the window -- check pitch
  if (detectedNoteName === scoredNote.expected.name) {
    return { ...scoredNote, result: 'hit' };
  }

  return { ...scoredNote, result: 'wrong' };
}

export function markMissedNotes(
  scoredNotes: ScoredNote[],
  currentTimeSec: number
): ScoredNote[] {
  const toleranceSec = TIMING_TOLERANCE_MS / 1000;

  return scoredNotes.map((sn) => {
    if (sn.result !== 'pending') return sn;

    const windowEnd = sn.expected.time + toleranceSec;
    if (currentTimeSec > windowEnd) {
      return { ...sn, result: 'miss' };
    }

    return sn;
  });
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
pnpm test
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/noteMatching.ts tests/noteMatching.test.ts
git commit -m "feat: add note matching logic with timing tolerance window"
```

---

## Task 5: Scoring Logic

**Files:**
- Create: `src/lib/scoring.ts`
- Create: `tests/scoring.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// tests/scoring.test.ts
import { describe, it, expect } from 'vitest';
import { calculateScore } from '../src/lib/scoring';
import type { ScoredNote, NoteEvent } from '../src/types/song';

describe('calculateScore', () => {
  const makeScored = (result: 'hit' | 'wrong' | 'miss'): ScoredNote => ({
    expected: { midi: 60, name: 'C4', time: 0, duration: 0.5 },
    result,
  });

  it('calculates 100% accuracy when all notes hit', () => {
    const notes = [makeScored('hit'), makeScored('hit'), makeScored('hit')];
    const score = calculateScore('test-song', notes);
    expect(score.accuracy).toBe(100);
    expect(score.hits).toBe(3);
    expect(score.total).toBe(3);
  });

  it('calculates 0% accuracy when all notes missed', () => {
    const notes = [makeScored('miss'), makeScored('miss')];
    const score = calculateScore('test-song', notes);
    expect(score.accuracy).toBe(0);
    expect(score.misses).toBe(2);
  });

  it('calculates mixed results correctly', () => {
    const notes = [makeScored('hit'), makeScored('wrong'), makeScored('miss'), makeScored('hit')];
    const score = calculateScore('test-song', notes);
    expect(score.hits).toBe(2);
    expect(score.wrongs).toBe(1);
    expect(score.misses).toBe(1);
    expect(score.total).toBe(4);
    expect(score.accuracy).toBe(50);
  });

  it('handles empty note list', () => {
    const score = calculateScore('test-song', []);
    expect(score.accuracy).toBe(0);
    expect(score.total).toBe(0);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
pnpm test
```

Expected: FAIL -- module not found.

- [ ] **Step 3: Implement scoring**

```typescript
// src/lib/scoring.ts
import type { Score, ScoredNote } from '../types/song';

export function calculateScore(songId: string, scoredNotes: ScoredNote[]): Score {
  const hits = scoredNotes.filter((n) => n.result === 'hit').length;
  const wrongs = scoredNotes.filter((n) => n.result === 'wrong').length;
  const misses = scoredNotes.filter((n) => n.result === 'miss').length;
  const total = scoredNotes.length;
  const accuracy = total > 0 ? Math.round((hits / total) * 100) : 0;

  return { songId, hits, wrongs, misses, total, accuracy };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
pnpm test
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/scoring.ts tests/scoring.test.ts
git commit -m "feat: add score calculation from scored notes"
```

---

## Task 6: Zustand Game Store

**Files:**
- Create: `src/stores/gameStore.ts`

- [ ] **Step 1: Implement game store**

```typescript
// src/stores/gameStore.ts
import { create } from 'zustand';
import type { GameState, SongMeta, NoteEvent, ScoredNote, Score } from '../types/song';

interface GameStore {
  // State
  gameState: GameState;
  currentSong: SongMeta | null;
  expectedNotes: ScoredNote[];
  score: Score | null;
  songStartTime: number;

  // Actions
  loadSong: (song: SongMeta, notes: NoteEvent[]) => void;
  setGameState: (state: GameState) => void;
  setSongStartTime: (time: number) => void;
  updateNote: (index: number, result: ScoredNote) => void;
  updateNotes: (notes: ScoredNote[]) => void;
  setScore: (score: Score) => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  gameState: 'loading',
  currentSong: null,
  expectedNotes: [],
  score: null,
  songStartTime: 0,

  loadSong: (song, notes) =>
    set({
      currentSong: song,
      expectedNotes: notes.map((n) => ({ expected: n, result: 'pending' })),
      gameState: 'loading',
      score: null,
    }),

  setGameState: (gameState) => set({ gameState }),

  setSongStartTime: (songStartTime) => set({ songStartTime }),

  updateNote: (index, result) =>
    set((state) => {
      const expectedNotes = [...state.expectedNotes];
      expectedNotes[index] = result;
      return { expectedNotes };
    }),

  updateNotes: (expectedNotes) => set({ expectedNotes }),

  setScore: (score) => set({ score }),

  reset: () =>
    set({
      gameState: 'loading',
      currentSong: null,
      expectedNotes: [],
      score: null,
      songStartTime: 0,
    }),
}));
```

- [ ] **Step 2: Commit**

```bash
git add src/stores/gameStore.ts
git commit -m "feat: add Zustand game store for state management"
```

---

## Task 7: Rust Audio Capture

**Files:**
- Create: `src-tauri/src/audio_capture.rs`
- Modify: `src-tauri/src/lib.rs`

- [ ] **Step 1: Implement audio capture module**

```rust
// src-tauri/src/audio_capture.rs
use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use cpal::{SampleFormat, Stream};
use std::sync::{Arc, Mutex};

pub struct AudioCapture {
    stream: Option<Stream>,
}

impl AudioCapture {
    pub fn new() -> Self {
        Self { stream: None }
    }

    pub fn start(&mut self, buffer_sender: Arc<Mutex<Vec<f32>>>) -> Result<(), String> {
        let host = cpal::default_host();
        let device = host
            .default_input_device()
            .ok_or("No input device found")?;

        let config = device
            .default_input_config()
            .map_err(|e| format!("Failed to get input config: {}", e))?;

        let stream = match config.sample_format() {
            SampleFormat::F32 => self.build_stream::<f32>(&device, &config.into(), buffer_sender),
            SampleFormat::I16 => self.build_stream::<i16>(&device, &config.into(), buffer_sender),
            SampleFormat::U16 => self.build_stream::<u16>(&device, &config.into(), buffer_sender),
            _ => Err("Unsupported sample format".to_string()),
        }?;

        stream.play().map_err(|e| format!("Failed to play stream: {}", e))?;
        self.stream = Some(stream);
        Ok(())
    }

    fn build_stream<T: cpal::Sample + cpal::SizedSample + Send + 'static>(
        &self,
        device: &cpal::Device,
        config: &cpal::StreamConfig,
        buffer_sender: Arc<Mutex<Vec<f32>>>,
    ) -> Result<Stream, String>
    where
        f32: cpal::FromSample<T>,
    {
        let stream = device
            .build_input_stream(
                config,
                move |data: &[T], _: &cpal::InputCallbackInfo| {
                    let samples: Vec<f32> = data
                        .iter()
                        .map(|s| cpal::Sample::from_sample(*s))
                        .collect();
                    if let Ok(mut buf) = buffer_sender.lock() {
                        buf.extend_from_slice(&samples);
                    }
                },
                |err| eprintln!("Audio stream error: {}", err),
                None,
            )
            .map_err(|e| format!("Failed to build stream: {}", e))?;

        Ok(stream)
    }

    pub fn stop(&mut self) {
        self.stream = None;
    }
}
```

- [ ] **Step 2: Commit**

```bash
git add src-tauri/src/audio_capture.rs
git commit -m "feat: add Rust audio capture module using cpal"
```

---

## Task 8: Rust Pitch Detector

**Files:**
- Create: `src-tauri/src/pitch_detector.rs`

- [ ] **Step 1: Implement pitch detection + note mapping**

```rust
// src-tauri/src/pitch_detector.rs
use pitch_detection::detector::mcleod::McLeodDetector;
use pitch_detection::detector::PitchDetector;

const NOTE_NAMES: [&str; 12] = [
    "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
];

pub struct PitchResult {
    pub note: String,
    pub frequency: f64,
    pub confidence: f64,
}

pub fn detect_pitch(samples: &[f32], sample_rate: usize) -> Option<PitchResult> {
    let size = samples.len();
    let padding = size / 2;

    let mut detector = McLeodDetector::new(size, padding);

    let pitch = detector.get_pitch(
        samples,
        sample_rate,
        0.1,  // power threshold
        0.5,  // clarity threshold
    )?;

    let note = frequency_to_note(pitch.frequency as f64);
    Some(PitchResult {
        note,
        frequency: pitch.frequency as f64,
        confidence: pitch.clarity as f64,
    })
}

fn frequency_to_note(freq: f64) -> String {
    // A4 = 440Hz = MIDI 69
    let midi_number = 69.0 + 12.0 * (freq / 440.0).log2();
    let midi_rounded = midi_number.round() as i32;

    let octave = (midi_rounded / 12) - 1;
    let note_index = (midi_rounded % 12) as usize;

    format!("{}{}", NOTE_NAMES[note_index], octave)
}
```

- [ ] **Step 2: Commit**

```bash
git add src-tauri/src/pitch_detector.rs
git commit -m "feat: add Rust pitch detection with frequency-to-note mapping"
```

---

## Task 9: Tauri Commands (Wire Rust to Frontend)

**Files:**
- Modify: `src-tauri/src/lib.rs`
- Modify: `src-tauri/src/main.rs`

- [ ] **Step 1: Implement Tauri commands and event loop**

```rust
// src-tauri/src/lib.rs
mod audio_capture;
mod pitch_detector;

use audio_capture::AudioCapture;
use cpal::traits::HostTrait;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};

struct AudioState {
    capture: Mutex<AudioCapture>,
    is_listening: Mutex<bool>,
}

#[derive(Clone, serde::Serialize)]
struct NoteDetectedPayload {
    note: String,
    timestamp: f64,
    confidence: f64,
}

#[tauri::command]
fn check_microphone() -> Result<bool, String> {
    let host = cpal::default_host();
    Ok(host.default_input_device().is_some())
}

#[tauri::command]
fn start_listening(app: AppHandle) -> Result<(), String> {
    let state = app.state::<AudioState>();
    let mut is_listening = state.is_listening.lock().map_err(|e| e.to_string())?;
    if *is_listening {
        return Ok(());
    }

    let buffer = Arc::new(Mutex::new(Vec::<f32>::new()));
    let buffer_clone = Arc::clone(&buffer);

    let mut capture = state.capture.lock().map_err(|e| e.to_string())?;
    capture.start(buffer_clone)?;
    *is_listening = true;

    // Spawn thread to process audio buffers
    let app_clone = app.clone();
    thread::spawn(move || {
        let sample_rate = 44100;
        let buffer_size = 2048;

        loop {
            {
                let listening = app_clone.state::<AudioState>();
                if let Ok(is_on) = listening.is_listening.lock() {
                    if !*is_on {
                        break;
                    }
                }
            }

            thread::sleep(Duration::from_millis(46));

            let samples: Vec<f32> = {
                if let Ok(mut buf) = buffer.lock() {
                    if buf.len() >= buffer_size {
                        let s: Vec<f32> = buf.drain(..buffer_size).collect();
                        s
                    } else {
                        continue;
                    }
                } else {
                    continue;
                }
            };

            if let Some(result) = pitch_detector::detect_pitch(&samples, sample_rate) {
                let timestamp = std::time::SystemTime::now()
                    .duration_since(std::time::UNIX_EPOCH)
                    .unwrap_or_default()
                    .as_millis() as f64;

                let _ = app_clone.emit(
                    "note-detected",
                    NoteDetectedPayload {
                        note: result.note,
                        timestamp,
                        confidence: result.confidence,
                    },
                );
            }
        }
    });

    Ok(())
}

#[tauri::command]
fn stop_listening(app: AppHandle) -> Result<(), String> {
    let state = app.state::<AudioState>();
    let mut is_listening = state.is_listening.lock().map_err(|e| e.to_string())?;
    *is_listening = false;

    let mut capture = state.capture.lock().map_err(|e| e.to_string())?;
    capture.stop();
    Ok(())
}

pub fn run() {
    tauri::Builder::default()
        .manage(AudioState {
            capture: Mutex::new(AudioCapture::new()),
            is_listening: Mutex::new(false),
        })
        .invoke_handler(tauri::generate_handler![
            check_microphone,
            start_listening,
            stop_listening,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

Update `src-tauri/src/main.rs`:

```rust
// src-tauri/src/main.rs
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    piano_trainer_lib::run();
}
```

Note: The crate name in `main.rs` depends on the `[lib]` name in `Cargo.toml`. Check and adjust accordingly (e.g., it may be `piano_trainer` instead of `piano_trainer_lib`).

- [ ] **Step 2: Build to verify Rust compiles**

```bash
cd /Users/data-massuia/Documents/GitHub/piano-trainer
pnpm tauri build --debug
```

Expected: Compiles without errors (warnings OK).

- [ ] **Step 3: Commit**

```bash
git add src-tauri/src/
git commit -m "feat: wire Rust audio capture and pitch detection to Tauri commands"
```

---

## Task 10: Frontend Hook -- Pitch Detection Events

**Files:**
- Create: `src/hooks/usePitchDetection.ts`

- [ ] **Step 1: Implement Tauri event listener hook**

```typescript
// src/hooks/usePitchDetection.ts
import { useEffect, useCallback, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen, type UnlistenFn } from '@tauri-apps/api/event';
import type { DetectedNote } from '../types/song';

interface UsePitchDetectionOptions {
  onNoteDetected: (note: DetectedNote) => void;
  enabled: boolean;
}

export function usePitchDetection({ onNoteDetected, enabled }: UsePitchDetectionOptions) {
  const callbackRef = useRef(onNoteDetected);
  callbackRef.current = onNoteDetected;

  useEffect(() => {
    if (!enabled) return;

    let unlisten: UnlistenFn | null = null;

    const setup = async () => {
      unlisten = await listen<DetectedNote>('note-detected', (event) => {
        callbackRef.current(event.payload);
      });
      await invoke('start_listening');
    };

    setup();

    return () => {
      invoke('stop_listening').catch(console.error);
      unlisten?.();
    };
  }, [enabled]);

  const checkMicrophone = useCallback(async (): Promise<boolean> => {
    return invoke<boolean>('check_microphone');
  }, []);

  return { checkMicrophone };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/usePitchDetection.ts
git commit -m "feat: add usePitchDetection hook for Tauri audio events"
```

---

## Task 11: Audio Playback Hook (Tone.js)

**Files:**
- Create: `src/hooks/useAudioPlayback.ts`

- [ ] **Step 1: Implement Tone.js playback hook**

```typescript
// src/hooks/useAudioPlayback.ts
import { useRef, useCallback } from 'react';
import * as Tone from 'tone';
import { Midi } from '@tonejs/midi';

interface UseAudioPlaybackOptions {
  /** Track index of the melody (will be muted) */
  melodyTrackIndex: number;
}

export function useAudioPlayback({ melodyTrackIndex }: UseAudioPlaybackOptions) {
  const synthsRef = useRef<Tone.PolySynth[]>([]);

  const loadAndSchedule = useCallback(
    (midiData: ArrayBuffer) => {
      const midi = new Midi(midiData);

      // Clear any previously scheduled events
      Tone.getTransport().cancel();
      synthsRef.current.forEach((s) => s.dispose());
      synthsRef.current = [];

      midi.tracks.forEach((track, index) => {
        // Skip the melody track (user plays it)
        if (index === melodyTrackIndex) return;
        // Skip tracks with no notes
        if (track.notes.length === 0) return;

        const synth = new Tone.PolySynth().toDestination();
        synthsRef.current.push(synth);

        track.notes.forEach((note) => {
          Tone.getTransport().schedule((time) => {
            synth.triggerAttackRelease(note.name, note.duration, time, note.velocity);
          }, note.time);
        });
      });

      // Set tempo from MIDI
      if (midi.header.tempos.length > 0) {
        Tone.getTransport().bpm.value = midi.header.tempos[0].bpm;
      }
    },
    [melodyTrackIndex]
  );

  const play = useCallback(async () => {
    await Tone.start();
    Tone.getTransport().start();
  }, []);

  const pause = useCallback(() => {
    Tone.getTransport().pause();
  }, []);

  const resume = useCallback(() => {
    Tone.getTransport().start();
  }, []);

  const stop = useCallback(() => {
    Tone.getTransport().stop();
    Tone.getTransport().cancel();
    synthsRef.current.forEach((s) => s.dispose());
    synthsRef.current = [];
  }, []);

  const getCurrentTime = useCallback((): number => {
    return Tone.getTransport().seconds;
  }, []);

  return { loadAndSchedule, play, pause, resume, stop, getCurrentTime };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useAudioPlayback.ts
git commit -m "feat: add Tone.js audio playback hook with transport control"
```

---

## Task 12: Game Clock Hook

**Files:**
- Create: `src/hooks/useGameClock.ts`

- [ ] **Step 1: Implement game clock synced to Tone.js Transport**

```typescript
// src/hooks/useGameClock.ts
import { useRef, useCallback, useEffect } from 'react';
import * as Tone from 'tone';
import { useGameStore } from '../stores/gameStore';
import { matchNote, markMissedNotes } from '../lib/noteMatching';
import { calculateScore } from '../lib/scoring';
import type { DetectedNote } from '../types/song';

export function useGameClock() {
  const rafRef = useRef<number>(0);

  const handleDetectedNote = useCallback((detected: DetectedNote) => {
    const { expectedNotes, gameState } = useGameStore.getState();
    if (gameState !== 'playing') return;

    const currentTime = Tone.getTransport().seconds;

    const updated = expectedNotes.map((sn) =>
      matchNote(sn, detected.note, currentTime)
    );
    useGameStore.getState().updateNotes(updated);
  }, []);

  const startGameLoop = useCallback(() => {
    const loop = () => {
      const { expectedNotes, gameState, currentSong } = useGameStore.getState();
      if (gameState !== 'playing') return;

      const currentTime = Tone.getTransport().seconds;

      // Mark missed notes
      const updated = markMissedNotes(expectedNotes, currentTime);
      useGameStore.getState().updateNotes(updated);

      // Check if song is finished (all notes scored)
      const allScored = updated.every((n) => n.result !== 'pending');
      if (allScored && updated.length > 0) {
        const score = calculateScore(currentSong?.id ?? '', updated);
        useGameStore.getState().setScore(score);
        useGameStore.getState().setGameState('finished');
        return;
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  }, []);

  const stopGameLoop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return { handleDetectedNote, startGameLoop, stopGameLoop };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useGameClock.ts
git commit -m "feat: add game clock hook synced to Tone.js Transport"
```

---

## Task 13: Song Library Screen

**Files:**
- Create: `src/screens/SongLibrary.tsx`
- Create: `src/assets/songs.json`

- [ ] **Step 1: Create song catalog with placeholder data**

```json
[
  {
    "id": "ode-to-joy",
    "title": "Ode to Joy",
    "artist": "Beethoven",
    "difficulty": "beginner",
    "midiFile": "beginner/ode-to-joy.mid",
    "trackIndex": 0,
    "durationSeconds": 60,
    "noteCount": 48
  },
  {
    "id": "twinkle-twinkle",
    "title": "Twinkle Twinkle Little Star",
    "artist": "Traditional",
    "difficulty": "beginner",
    "midiFile": "beginner/twinkle-twinkle.mid",
    "trackIndex": 0,
    "durationSeconds": 45,
    "noteCount": 42
  },
  {
    "id": "fur-elise",
    "title": "Fur Elise",
    "artist": "Beethoven",
    "difficulty": "intermediate",
    "midiFile": "intermediate/fur-elise.mid",
    "trackIndex": 0,
    "durationSeconds": 180,
    "noteCount": 342
  }
]
```

Note: Actual MIDI files will be added in Task 22. This catalog will be updated with real metadata then.

- [ ] **Step 2: Implement SongLibrary screen**

```typescript
// src/screens/SongLibrary.tsx
import { useState } from 'react';
import type { Difficulty, SongMeta } from '../types/song';
import songCatalog from '../assets/songs.json';

interface SongLibraryProps {
  onSelectSong: (song: SongMeta) => void;
}

const TABS: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

export function SongLibrary({ onSelectSong }: SongLibraryProps) {
  const [activeTab, setActiveTab] = useState<Difficulty>('beginner');

  const songs = (songCatalog as SongMeta[]).filter(
    (s) => s.difficulty === activeTab
  );

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>
        Piano Trainer
      </h1>

      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '2rem',
          justifyContent: 'center',
        }}
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.5rem 1.5rem',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: activeTab === tab ? 'bold' : 'normal',
              backgroundColor: activeTab === tab ? '#4f46e5' : '#e5e7eb',
              color: activeTab === tab ? 'white' : '#374151',
              textTransform: 'capitalize',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {songs.map((song) => (
          <button
            key={song.id}
            onClick={() => onSelectSong(song)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem 1.5rem',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              cursor: 'pointer',
              backgroundColor: 'white',
              textAlign: 'left',
            }}
          >
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                {song.title}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                {song.artist}
              </div>
            </div>
            <div
              style={{
                color: '#6b7280',
                fontSize: '0.85rem',
                textAlign: 'right',
              }}
            >
              <div>
                {Math.floor(song.durationSeconds / 60)}:
                {String(song.durationSeconds % 60).padStart(2, '0')}
              </div>
              <div>{song.noteCount} notes</div>
            </div>
          </button>
        ))}
        {songs.length === 0 && (
          <p style={{ textAlign: 'center', color: '#9ca3af' }}>
            No songs available for this level yet.
          </p>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/screens/SongLibrary.tsx src/assets/songs.json
git commit -m "feat: add song library screen with difficulty tabs"
```

---

## Task 14: Virtual Keyboard Component

**Files:**
- Create: `src/components/VirtualKeyboard.tsx`

- [ ] **Step 1: Implement virtual keyboard with highlight support**

```typescript
// src/components/VirtualKeyboard.tsx
import { useRef, useEffect } from 'react';

interface KeyHighlight {
  note: string;
  color: 'green' | 'red' | 'blue';
}

interface VirtualKeyboardProps {
  startNote: number; // MIDI number
  endNote: number; // MIDI number
  highlights: KeyHighlight[];
}

const WHITE_KEY_WIDTH = 40;
const WHITE_KEY_HEIGHT = 150;
const BLACK_KEY_WIDTH = 24;
const BLACK_KEY_HEIGHT = 95;

const NOTE_NAMES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
];
const BLACK_NOTE_INDICES = [1, 3, 6, 8, 10];

function isBlackKey(midi: number): boolean {
  return BLACK_NOTE_INDICES.includes(midi % 12);
}

function midiToNoteName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[midi % 12]}${octave}`;
}

export function VirtualKeyboard({
  startNote,
  endNote,
  highlights,
}: VirtualKeyboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Count white keys
    let whiteKeyCount = 0;
    for (let m = startNote; m <= endNote; m++) {
      if (!isBlackKey(m)) whiteKeyCount++;
    }

    canvas.width = whiteKeyCount * WHITE_KEY_WIDTH;
    canvas.height = WHITE_KEY_HEIGHT;

    const highlightMap = new Map<string, string>();
    for (const h of highlights) {
      highlightMap.set(h.note, h.color);
    }

    // Draw white keys
    let x = 0;
    for (let m = startNote; m <= endNote; m++) {
      if (isBlackKey(m)) continue;
      const name = midiToNoteName(m);
      const color = highlightMap.get(name);

      ctx.fillStyle = color ?? 'white';
      ctx.fillRect(x, 0, WHITE_KEY_WIDTH, WHITE_KEY_HEIGHT);
      ctx.strokeStyle = '#999';
      ctx.strokeRect(x, 0, WHITE_KEY_WIDTH, WHITE_KEY_HEIGHT);

      // Label
      ctx.fillStyle = '#666';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(name, x + WHITE_KEY_WIDTH / 2, WHITE_KEY_HEIGHT - 10);

      x += WHITE_KEY_WIDTH;
    }

    // Draw black keys
    x = 0;
    for (let m = startNote; m <= endNote; m++) {
      if (isBlackKey(m)) {
        const name = midiToNoteName(m);
        const color = highlightMap.get(name);

        const blackX = x - BLACK_KEY_WIDTH / 2;
        ctx.fillStyle = color ?? '#333';
        ctx.fillRect(blackX, 0, BLACK_KEY_WIDTH, BLACK_KEY_HEIGHT);
        ctx.strokeStyle = '#000';
        ctx.strokeRect(blackX, 0, BLACK_KEY_WIDTH, BLACK_KEY_HEIGHT);
      } else {
        x += WHITE_KEY_WIDTH;
      }
    }
  }, [startNote, endNote, highlights]);

  return (
    <canvas ref={canvasRef} style={{ display: 'block', margin: '0 auto' }} />
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/VirtualKeyboard.tsx
git commit -m "feat: add virtual keyboard component with note highlighting"
```

---

## Task 15: Staff Notation Renderer (VexFlow)

**Files:**
- Create: `src/components/StaffRenderer.tsx`

- [ ] **Step 1: Implement scrolling staff notation with VexFlow**

This is an MVP renderer that positions notes on a staff with colored feedback. It uses VexFlow for the staff lines and clef, and overlays colored note indicators.

```typescript
// src/components/StaffRenderer.tsx
import { useRef, useEffect } from 'react';
import { Renderer, Stave } from 'vexflow';
import type { ScoredNote } from '../types/song';

interface StaffRendererProps {
  scoredNotes: ScoredNote[];
  currentTime: number;
  pixelsPerSecond?: number;
}

const RESULT_COLORS: Record<string, string> = {
  hit: '#22c55e',
  wrong: '#ef4444',
  miss: '#ef4444',
  pending: '#000000',
};

// Map note name to approximate Y position on treble clef staff
// Staff top line (F5) = 0, each step = ~5px
function noteToStaffY(name: string, staffTop: number): number {
  const NOTE_ORDER: Record<string, number> = {
    C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6,
  };
  const match = name.match(/^([A-G])#?(\d+)$/);
  if (!match) return staffTop + 40;

  const [, letter, octaveStr] = match;
  const octave = parseInt(octaveStr, 10);

  // Middle C (C4) is on the first ledger line below treble staff
  // Each step (letter) is ~3.5px on a standard staff
  const stepsFromC4 = (octave - 4) * 7 + NOTE_ORDER[letter];
  // Higher notes = lower Y; C4 baseline at staffTop + 62
  return staffTop + 62 - stepsFromC4 * 3.5;
}

export function StaffRenderer({
  scoredNotes,
  currentTime,
  pixelsPerSecond = 120,
}: StaffRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear previous render safely
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    if (scoredNotes.length === 0) return;

    const width = container.clientWidth || 900;
    const height = 200;

    const renderer = new Renderer(container, Renderer.Backends.SVG);
    renderer.resize(width, height);
    const context = renderer.getContext();

    // Draw stave
    const staveTop = 40;
    const stave = new Stave(10, staveTop, width - 20);
    stave.addClef('treble');
    stave.setContext(context).draw();

    // Calculate visible window
    const viewWindowSec = 8;
    const viewStart = currentTime - 2;
    const viewEnd = currentTime + viewWindowSec - 2;
    const staveLeft = 10;
    const staveWidth = width - 20;

    // Draw playhead line
    const playheadX =
      staveLeft +
      ((currentTime - viewStart) / (viewEnd - viewStart)) * staveWidth;

    const svg = container.querySelector('svg');
    if (!svg) return;

    // Playhead
    const playhead = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'line'
    );
    playhead.setAttribute('x1', String(playheadX));
    playhead.setAttribute('y1', String(staveTop));
    playhead.setAttribute('x2', String(playheadX));
    playhead.setAttribute('y2', String(staveTop + 80));
    playhead.setAttribute('stroke', '#4f46e5');
    playhead.setAttribute('stroke-width', '2');
    svg.appendChild(playhead);

    // Render visible notes
    const visibleNotes = scoredNotes.filter(
      (sn) => sn.expected.time >= viewStart && sn.expected.time <= viewEnd
    );

    for (const sn of visibleNotes) {
      const noteX =
        staveLeft +
        ((sn.expected.time - viewStart) / (viewEnd - viewStart)) * staveWidth;
      const noteY = noteToStaffY(sn.expected.name, staveTop);
      const color = RESULT_COLORS[sn.result];

      // Note circle
      const circle = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'ellipse'
      );
      circle.setAttribute('cx', String(noteX));
      circle.setAttribute('cy', String(noteY));
      circle.setAttribute('rx', '7');
      circle.setAttribute('ry', '5');
      circle.setAttribute('fill', color);
      svg.appendChild(circle);

      // Note label
      const text = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'text'
      );
      text.setAttribute('x', String(noteX));
      text.setAttribute('y', String(noteY + 20));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '9');
      text.setAttribute('fill', color);
      text.textContent = sn.expected.name;
      svg.appendChild(text);
    }
  }, [scoredNotes, currentTime, pixelsPerSecond]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '200px',
        overflow: 'hidden',
        backgroundColor: '#fafafa',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
      }}
    />
  );
}
```

Note: This is an MVP implementation using VexFlow for the staff framework with custom SVG note overlays. The positioning of notes on the staff uses an approximation. Full VexFlow StaveNote rendering with proper beams, stems, and rests can be added iteratively once the core loop works.

- [ ] **Step 2: Commit**

```bash
git add src/components/StaffRenderer.tsx
git commit -m "feat: add staff notation renderer with VexFlow and colored note feedback"
```

---

## Task 16: Countdown and Pause Components

**Files:**
- Create: `src/components/Countdown.tsx`
- Create: `src/components/PauseOverlay.tsx`

- [ ] **Step 1: Implement countdown overlay**

```typescript
// src/components/Countdown.tsx
import { useState, useEffect } from 'react';

interface CountdownProps {
  onComplete: () => void;
}

export function Countdown({ onComplete }: CountdownProps) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (count === 0) {
      onComplete();
      return;
    }
    const timer = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(timer);
  }, [count, onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        zIndex: 100,
      }}
    >
      <span
        style={{ fontSize: '8rem', fontWeight: 'bold', color: 'white' }}
      >
        {count > 0 ? count : 'Go!'}
      </span>
    </div>
  );
}
```

- [ ] **Step 2: Implement pause overlay**

```typescript
// src/components/PauseOverlay.tsx

interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

export function PauseOverlay({
  onResume,
  onRestart,
  onQuit,
}: PauseOverlayProps) {
  const buttonStyle = {
    padding: '0.75rem 2rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1.1rem',
    fontWeight: 'bold' as const,
    minWidth: '200px',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        backgroundColor: 'rgba(0,0,0,0.7)',
        zIndex: 100,
      }}
    >
      <h2 style={{ color: 'white', marginBottom: '1rem', fontSize: '2rem' }}>
        Paused
      </h2>
      <button
        onClick={onResume}
        style={{
          ...buttonStyle,
          backgroundColor: '#4f46e5',
          color: 'white',
        }}
      >
        Resume
      </button>
      <button
        onClick={onRestart}
        style={{
          ...buttonStyle,
          backgroundColor: '#f59e0b',
          color: 'white',
        }}
      >
        Restart
      </button>
      <button
        onClick={onQuit}
        style={{
          ...buttonStyle,
          backgroundColor: '#6b7280',
          color: 'white',
        }}
      >
        Quit to Library
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/Countdown.tsx src/components/PauseOverlay.tsx
git commit -m "feat: add countdown and pause overlay components"
```

---

## Task 17: Microphone Onboarding Screen

**Files:**
- Create: `src/screens/MicOnboarding.tsx`

- [ ] **Step 1: Implement mic onboarding screen**

```typescript
// src/screens/MicOnboarding.tsx
import { useState } from 'react';
import { usePitchDetection } from '../hooks/usePitchDetection';
import type { DetectedNote } from '../types/song';

interface MicOnboardingProps {
  onComplete: () => void;
}

export function MicOnboarding({ onComplete }: MicOnboardingProps) {
  const [status, setStatus] = useState<
    'initial' | 'testing' | 'success' | 'error'
  >('initial');
  const [detectedNote, setDetectedNote] = useState<string | null>(null);

  const { checkMicrophone } = usePitchDetection({
    onNoteDetected: (note: DetectedNote) => {
      setDetectedNote(note.note);
      setStatus('success');
    },
    enabled: status === 'testing',
  });

  const startTest = async () => {
    const hasMic = await checkMicrophone();
    if (!hasMic) {
      setStatus('error');
      return;
    }
    setStatus('testing');
  };

  return (
    <div
      style={{
        padding: '2rem',
        maxWidth: '600px',
        margin: '0 auto',
        textAlign: 'center',
      }}
    >
      <h1>Microphone Setup</h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
        Piano Trainer needs microphone access to hear you play. We will do
        a quick test to make sure everything works.
      </p>

      {status === 'initial' && (
        <button
          onClick={startTest}
          style={{
            padding: '1rem 2rem',
            backgroundColor: '#4f46e5',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1.1rem',
            cursor: 'pointer',
          }}
        >
          Test Microphone
        </button>
      )}

      {status === 'testing' && (
        <div>
          <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
            Play any note on your piano...
          </p>
        </div>
      )}

      {status === 'success' && (
        <div>
          <p
            style={{
              fontSize: '1.5rem',
              color: '#22c55e',
              fontWeight: 'bold',
            }}
          >
            Detected: {detectedNote}
          </p>
          <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
            Your microphone is working!
          </p>
          <p
            style={{
              color: '#f59e0b',
              marginBottom: '1.5rem',
              fontSize: '0.9rem',
            }}
          >
            Tip: Use headphones for the best experience. They prevent the
            backing track from interfering with note detection.
          </p>
          <button
            onClick={onComplete}
            style={{
              padding: '1rem 2rem',
              backgroundColor: '#22c55e',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1.1rem',
              cursor: 'pointer',
            }}
          >
            Start Playing
          </button>
        </div>
      )}

      {status === 'error' && (
        <div>
          <p
            style={{
              color: '#ef4444',
              fontSize: '1.2rem',
              fontWeight: 'bold',
            }}
          >
            No microphone found
          </p>
          <p style={{ color: '#6b7280' }}>
            Please connect a microphone and grant permission in your system
            settings, then restart the app.
          </p>
          <button
            onClick={startTest}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/MicOnboarding.tsx
git commit -m "feat: add microphone onboarding screen with test flow"
```

---

## Task 18: Score Screen

**Files:**
- Create: `src/screens/ScoreScreen.tsx`

- [ ] **Step 1: Implement score screen**

```typescript
// src/screens/ScoreScreen.tsx
import type { Score } from '../types/song';

interface ScoreScreenProps {
  songTitle: string;
  score: Score;
  onPlayAgain: () => void;
  onBackToLibrary: () => void;
}

export function ScoreScreen({
  songTitle,
  score,
  onPlayAgain,
  onBackToLibrary,
}: ScoreScreenProps) {
  const accuracyColor =
    score.accuracy >= 80
      ? '#22c55e'
      : score.accuracy >= 50
        ? '#f59e0b'
        : '#ef4444';

  const buttonStyle = {
    padding: '0.75rem 2rem',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1.1rem',
    fontWeight: 'bold' as const,
    minWidth: '200px',
  };

  return (
    <div
      style={{
        padding: '2rem',
        maxWidth: '500px',
        margin: '0 auto',
        textAlign: 'center',
      }}
    >
      <h2 style={{ color: '#6b7280', marginBottom: '0.5rem' }}>
        {songTitle}
      </h2>

      <div
        style={{
          fontSize: '5rem',
          fontWeight: 'bold',
          color: accuracyColor,
          margin: '1rem 0',
        }}
      >
        {score.accuracy}%
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '1rem',
          marginBottom: '2rem',
          padding: '1rem',
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color: '#22c55e',
            }}
          >
            {score.hits}
          </div>
          <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Hits</div>
        </div>
        <div>
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color: '#ef4444',
            }}
          >
            {score.wrongs}
          </div>
          <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Wrong</div>
        </div>
        <div>
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color: '#9ca3af',
            }}
          >
            {score.misses}
          </div>
          <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Missed</div>
        </div>
      </div>

      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
        {score.hits} / {score.total} notes
      </p>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          alignItems: 'center',
        }}
      >
        <button
          onClick={onPlayAgain}
          style={{
            ...buttonStyle,
            backgroundColor: '#4f46e5',
            color: 'white',
          }}
        >
          Play Again
        </button>
        <button
          onClick={onBackToLibrary}
          style={{
            ...buttonStyle,
            backgroundColor: '#e5e7eb',
            color: '#374151',
          }}
        >
          Back to Library
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/ScoreScreen.tsx
git commit -m "feat: add score screen with accuracy display"
```

---

## Task 19: Play-Along Screen (Orchestrator)

**Files:**
- Create: `src/screens/PlayAlong.tsx`

- [ ] **Step 1: Implement play-along screen that wires everything together**

```typescript
// src/screens/PlayAlong.tsx
import { useEffect, useCallback, useState } from 'react';
import * as Tone from 'tone';
import type { SongMeta } from '../types/song';
import { parseMidi } from '../lib/midiParser';
import { useGameStore } from '../stores/gameStore';
import { useAudioPlayback } from '../hooks/useAudioPlayback';
import { useGameClock } from '../hooks/useGameClock';
import { usePitchDetection } from '../hooks/usePitchDetection';
import { StaffRenderer } from '../components/StaffRenderer';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import { Countdown } from '../components/Countdown';
import { PauseOverlay } from '../components/PauseOverlay';
import { ScoreScreen } from './ScoreScreen';

interface PlayAlongProps {
  song: SongMeta;
  midiData: ArrayBuffer;
  onBackToLibrary: () => void;
}

export function PlayAlong({
  song,
  midiData,
  onBackToLibrary,
}: PlayAlongProps) {
  const [currentTime, setCurrentTime] = useState(0);

  const { gameState, expectedNotes, score, loadSong, setGameState, reset } =
    useGameStore();
  const { loadAndSchedule, play, pause, resume, stop, getCurrentTime } =
    useAudioPlayback({ melodyTrackIndex: song.trackIndex });
  const { handleDetectedNote, startGameLoop, stopGameLoop } = useGameClock();

  const isPlaying = gameState === 'playing';

  usePitchDetection({
    onNoteDetected: handleDetectedNote,
    enabled: isPlaying,
  });

  // Load song on mount
  useEffect(() => {
    const notes = parseMidi(midiData, song.trackIndex);
    loadSong(song, notes);
    loadAndSchedule(midiData);
    setGameState('countdown');

    return () => {
      stop();
      stopGameLoop();
      reset();
    };
  }, [song, midiData]);

  // Update currentTime for rendering
  useEffect(() => {
    if (gameState !== 'playing') return;

    let raf: number;
    const tick = () => {
      setCurrentTime(getCurrentTime());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [gameState, getCurrentTime]);

  const handleCountdownComplete = useCallback(async () => {
    setGameState('playing');
    await play();
    startGameLoop();
  }, [setGameState, play, startGameLoop]);

  const handlePause = useCallback(() => {
    setGameState('paused');
    pause();
    stopGameLoop();
  }, [setGameState, pause, stopGameLoop]);

  const handleResume = useCallback(() => {
    setGameState('playing');
    resume();
    startGameLoop();
  }, [setGameState, resume, startGameLoop]);

  const handleRestart = useCallback(() => {
    stop();
    stopGameLoop();
    const notes = parseMidi(midiData, song.trackIndex);
    loadSong(song, notes);
    loadAndSchedule(midiData);
    setGameState('countdown');
  }, [song, midiData, stop, stopGameLoop, loadSong, loadAndSchedule, setGameState]);

  // Listen for Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (gameState === 'playing') handlePause();
        else if (gameState === 'paused') handleResume();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, handlePause, handleResume]);

  // Calculate keyboard range from song notes
  const notesMidi = expectedNotes.map((n) => n.expected.midi);
  const minMidi =
    notesMidi.length > 0 ? Math.max(36, Math.min(...notesMidi) - 5) : 48;
  const maxMidi =
    notesMidi.length > 0 ? Math.min(96, Math.max(...notesMidi) + 5) : 84;

  // Build keyboard highlights
  const highlights = expectedNotes
    .filter((sn) => {
      const diff = Math.abs(sn.expected.time - currentTime);
      return diff < 0.3 && sn.result !== 'pending';
    })
    .map((sn) => ({
      note: sn.expected.name,
      color: sn.result === 'hit' ? ('green' as const) : ('red' as const),
    }));

  // Show expected note highlight
  const nextPending = expectedNotes.find(
    (sn) =>
      sn.result === 'pending' && sn.expected.time >= currentTime - 0.15
  );
  if (nextPending) {
    highlights.push({ note: nextPending.expected.name, color: 'blue' });
  }

  if (gameState === 'finished' && score) {
    return (
      <ScoreScreen
        songTitle={song.title}
        score={score}
        onPlayAgain={handleRestart}
        onBackToLibrary={onBackToLibrary}
      />
    );
  }

  return (
    <div
      style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}
    >
      {/* Header */}
      <div
        style={{
          padding: '0.5rem 1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h3 style={{ margin: 0 }}>
          {song.title} -- {song.artist}
        </h3>
        <button
          onClick={handlePause}
          style={{
            padding: '0.25rem 1rem',
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            cursor: 'pointer',
            backgroundColor: 'white',
          }}
        >
          Pause
        </button>
      </div>

      {/* Staff */}
      <div style={{ flex: 1, padding: '0 1rem' }}>
        <StaffRenderer
          scoredNotes={expectedNotes}
          currentTime={currentTime}
        />
      </div>

      {/* Keyboard */}
      <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb' }}>
        <VirtualKeyboard
          startNote={minMidi}
          endNote={maxMidi}
          highlights={highlights}
        />
      </div>

      {/* Overlays */}
      {gameState === 'countdown' && (
        <Countdown onComplete={handleCountdownComplete} />
      )}
      {gameState === 'paused' && (
        <PauseOverlay
          onResume={handleResume}
          onRestart={handleRestart}
          onQuit={onBackToLibrary}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/screens/PlayAlong.tsx
git commit -m "feat: add play-along screen orchestrating all components"
```

---

## Task 20: App Router and Entry Point

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: Implement App with screen routing**

```typescript
// src/App.tsx
import { useState } from 'react';
import type { SongMeta } from './types/song';
import { MicOnboarding } from './screens/MicOnboarding';
import { SongLibrary } from './screens/SongLibrary';
import { PlayAlong } from './screens/PlayAlong';

type Screen =
  | { type: 'onboarding' }
  | { type: 'library' }
  | { type: 'playing'; song: SongMeta; midiData: ArrayBuffer };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ type: 'onboarding' });

  const handleOnboardingComplete = () => {
    setScreen({ type: 'library' });
  };

  const handleSelectSong = async (song: SongMeta) => {
    try {
      const response = await fetch(`/midi/${song.midiFile}`);
      if (!response.ok) throw new Error(`Failed to load ${song.midiFile}`);
      const midiData = await response.arrayBuffer();
      setScreen({ type: 'playing', song, midiData });
    } catch (err) {
      console.error('Failed to load MIDI file:', err);
    }
  };

  const handleBackToLibrary = () => {
    setScreen({ type: 'library' });
  };

  switch (screen.type) {
    case 'onboarding':
      return <MicOnboarding onComplete={handleOnboardingComplete} />;
    case 'library':
      return <SongLibrary onSelectSong={handleSelectSong} />;
    case 'playing':
      return (
        <PlayAlong
          song={screen.song}
          midiData={screen.midiData}
          onBackToLibrary={handleBackToLibrary}
        />
      );
  }
}
```

- [ ] **Step 2: Verify main.tsx renders App**

Ensure `src/main.tsx` contains:

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 3: Commit**

```bash
git add src/App.tsx src/main.tsx
git commit -m "feat: add app router with onboarding, library, and play-along screens"
```

---

## Task 21: Configure Static Assets for MIDI Files

**Files:**
- Create: `public/midi/beginner/.gitkeep`
- Create: `public/midi/intermediate/.gitkeep`
- Create: `public/midi/advanced/.gitkeep`

- [ ] **Step 1: Create public MIDI directories**

Vite serves files from `public/` as static assets. MIDI files go here so they can be fetched at runtime.

```bash
mkdir -p public/midi/beginner public/midi/intermediate public/midi/advanced
touch public/midi/beginner/.gitkeep public/midi/intermediate/.gitkeep public/midi/advanced/.gitkeep
```

- [ ] **Step 2: Commit**

```bash
git add public/
git commit -m "feat: add public MIDI directories for song files"
```

---

## Task 22: Curate and Add MIDI Songs

**Files:**
- Create: `public/midi/beginner/*.mid` (3-5 files)
- Create: `public/midi/intermediate/*.mid` (3-5 files)
- Create: `public/midi/advanced/*.mid` (3-5 files)
- Modify: `src/assets/songs.json`

- [ ] **Step 1: Find and download free MIDI files**

Sources for royalty-free piano MIDI files:
- https://www.mutopiaproject.org/ (public domain classical)
- https://freemidi.org/ (various genres)
- https://www.midiworld.com/ (classical collection)

Download ~10-15 piano MIDI files. Prioritize well-known pieces:

**Beginner** (slow, single hand, narrow range):
- Ode to Joy (Beethoven)
- Twinkle Twinkle Little Star (Traditional)
- Mary Had a Little Lamb (Traditional)
- Happy Birthday (Traditional)

**Intermediate** (moderate tempo, wider range):
- Fur Elise (Beethoven)
- Minuet in G (Bach)
- Canon in D (Pachelbel) -- melody line

**Advanced** (fast, complex):
- Moonlight Sonata 1st Movement (Beethoven)
- Rondo Alla Turca (Mozart)
- Prelude in C Major (Bach)

- [ ] **Step 2: Inspect each MIDI file and determine the correct trackIndex**

For each downloaded file, write a quick inspection script:

```bash
npx ts-node -e "
const { Midi } = require('@tonejs/midi');
const fs = require('fs');
const midi = new Midi(fs.readFileSync('public/midi/beginner/ode-to-joy.mid'));
midi.tracks.forEach((t, i) => console.log('Track ' + i + ': ' + t.name + ' (' + t.notes.length + ' notes)'));
"
```

Pick the track that contains the melody.

- [ ] **Step 3: Update songs.json with real metadata**

Update `src/assets/songs.json` with accurate data for each curated song (correct trackIndex, noteCount, durationSeconds).

- [ ] **Step 4: Commit**

```bash
git add public/midi/ src/assets/songs.json
git commit -m "feat: add curated MIDI song library (beginner/intermediate/advanced)"
```

---

## Task 23: Integration Test -- Full Flow

- [ ] **Step 1: Run the app end-to-end**

```bash
cd /Users/data-massuia/Documents/GitHub/piano-trainer
pnpm tauri dev
```

- [ ] **Step 2: Verify each screen**

Walk through the full flow:
1. Mic onboarding: test mic, success
2. Song library: see tabs, see songs
3. Select a beginner song: countdown 3-2-1
4. Play-along: staff renders, playhead moves, audio plays
5. Play notes on piano: green/red feedback appears
6. Song ends: score screen with accuracy
7. "Play Again": restarts
8. Escape: pause overlay, resume/quit

- [ ] **Step 3: Fix any issues found during integration**

Debug and fix wiring issues, timing problems, rendering glitches.

- [ ] **Step 4: Commit fixes**

```bash
git add -A
git commit -m "fix: integration fixes from end-to-end testing"
```

---

## Task 24: Run All Tests

- [ ] **Step 1: Run the full test suite**

```bash
cd /Users/data-massuia/Documents/GitHub/piano-trainer
pnpm test
```

Expected: All tests pass (midiParser, noteMatching, scoring).

- [ ] **Step 2: Fix any failing tests**

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "chore: all tests passing, MVP complete"
```

---

## Task Summary

| # | Task | Key Files | Complexity |
|---|---|---|---|
| 1 | Project scaffolding | Tauri + React + deps | Low |
| 2 | TypeScript types | `types/song.ts` | Low |
| 3 | MIDI parser (TDD) | `lib/midiParser.ts` | Medium |
| 4 | Note matching (TDD) | `lib/noteMatching.ts` | Medium |
| 5 | Scoring (TDD) | `lib/scoring.ts` | Low |
| 6 | Zustand game store | `stores/gameStore.ts` | Low |
| 7 | Rust audio capture | `audio_capture.rs` | Medium |
| 8 | Rust pitch detector | `pitch_detector.rs` | Medium |
| 9 | Tauri commands (wire) | `lib.rs`, `main.rs` | Medium |
| 10 | Pitch detection hook | `usePitchDetection.ts` | Low |
| 11 | Audio playback hook | `useAudioPlayback.ts` | Medium |
| 12 | Game clock hook | `useGameClock.ts` | Medium |
| 13 | Song library screen | `SongLibrary.tsx` | Low |
| 14 | Virtual keyboard | `VirtualKeyboard.tsx` | Medium |
| 15 | Staff renderer | `StaffRenderer.tsx` | High |
| 16 | Countdown + pause | `Countdown.tsx`, `PauseOverlay.tsx` | Low |
| 17 | Mic onboarding | `MicOnboarding.tsx` | Low |
| 18 | Score screen | `ScoreScreen.tsx` | Low |
| 19 | Play-along screen | `PlayAlong.tsx` | High |
| 20 | App router | `App.tsx` | Low |
| 21 | Static asset config | `public/midi/` | Low |
| 22 | Curate MIDI songs | MIDI files + songs.json | Medium |
| 23 | Integration test | Full app | High |
| 24 | Run all tests | Tests | Low |
