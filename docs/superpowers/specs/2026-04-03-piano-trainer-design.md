# Piano Trainer — MVP Design Spec

A desktop app that teaches piano by letting users play along with songs using traditional staff notation, real-time microphone-based note detection, and immediate visual feedback.

Inspired by Simply Piano, scoped to an MVP that delivers the core play-along experience without lessons, courses, or theory content.

## Decisions

| Decision | Choice |
|---|---|
| Note detection | Microphone (audio recognition) |
| Note display | Traditional staff notation, scrolling horizontally |
| Platform | Desktop app (Mac/Windows) |
| Tech stack | Tauri + TypeScript/React + HTML Canvas + Rust backend |
| Song source | Free MIDI files, curated and bundled |
| Teaching model | Play-along with difficulty levels (beginner/intermediate/advanced) |
| Tempo | Fixed (original speed) |
| Real-time feedback | Green = correct note, Red = wrong/missed note |
| End of song | Simple score screen (% accuracy) |
| Architecture | Monolithic frontend + thin Rust backend for audio |

## Out of Scope (MVP)

- MIDI input support
- Adjustable tempo / wait mode
- Lessons, courses, or theory content
- Note-by-note review after song
- Historical stats / progress tracking
- Falling notes (waterfall) view
- Mobile / tablet support
- Chord detection (polyphonic)

---

## 1. System Architecture

```
Tauri Shell
├── React Frontend (TypeScript)
│   ├── Song Library Screen
│   ├── Staff Renderer (HTML Canvas)
│   ├── Score Screen
│   ├── MIDI Parser (JS library: @tonejs/midi)
│   └── Game Engine (timing, note matching, scoring)
│
│   ── Tauri IPC Commands ──
│
└── Rust Backend
    ├── Audio Capture (cpal crate)
    └── Pitch Detection (pitch-detection crate, YIN/McLeod algorithm)
```

### Data Flow

1. Mic audio → Rust captures in ~46ms buffers
2. Rust detects pitch → converts frequency to note name
3. Rust sends note event to frontend via Tauri event system
4. Frontend game engine compares detected note vs expected note from MIDI
5. Canvas renderer colors the note green (hit) or red (wrong/miss)
6. Score accumulates throughout the song

---

## 2. Song Library & Data Model

### Song Storage

MIDI files stored locally in the app's data directory, organized by difficulty. Each song has a metadata entry.

### Song Metadata (JSON)

```json
{
  "id": "fur-elise",
  "title": "Fur Elise",
  "artist": "Beethoven",
  "difficulty": "intermediate",
  "midiFile": "fur-elise.mid",
  "durationSeconds": 180,
  "noteCount": 342
}
```

### Difficulty Levels

- **Beginner** — single hand, simple melodies, limited note range (middle C area), slow tempo
- **Intermediate** — both hands possible, wider range, moderate tempo
- **Advanced** — complex pieces, fast passages, full keyboard range

### Song Library Screen

- Three tabs/filters: Beginner / Intermediate / Advanced
- Each song card shows: title, artist, duration, note count
- Click a song → navigate to play-along screen

### MVP Song Count

~10-15 curated free MIDI files (3-5 per difficulty level).

### MIDI Parsing

Extract from each MIDI file:
- Note events (pitch, start time, duration)
- Tempo / BPM
- Time signature
- Piano track only (ignore other instruments)

Library: `@tonejs/midi` for parsing MIDI files in TypeScript.

---

## 3. Staff Notation Renderer (Canvas)

### Screen Layout

- **Top ~60%**: Scrolling staff notation
- **Bottom ~40%**: Virtual keyboard reference

### Staff Rendering

- Standard treble clef (and bass clef when the song uses left hand)
- Notes rendered on the staff with correct line/space positioning
- Vertical **playhead line** moves left-to-right at the song's tempo
- Notes left of playhead = already played; right = upcoming
- Staff scrolls horizontally so the playhead stays roughly center-screen

### Real-Time Feedback Coloring

- Notes start as **black** (unplayed)
- As the playhead reaches a note, the app checks detected pitch:
  - **Green** = correct note played within timing tolerance
  - **Red** = wrong note played, or note missed entirely
- Timing tolerance window: ~300ms centered on the note's exact time (150ms before, 150ms after). Tunable.

### Virtual Keyboard

- Visual representation of ~2-3 octaves centered on the song's note range
- Highlights the **currently expected note(s)** so beginners can see where to play
- Detected notes light up the corresponding key in green or red

### Audio Playback

- Backing track / accompaniment plays from MIDI data using a synth library (Tone.js)
- The melody track the user plays is either silent or played very softly
- This prevents the mic from picking up the melody and falsely scoring it

---

## 4. Audio Detection Pipeline (Rust Backend)

### Pipeline

1. **Audio capture** — `cpal` crate opens default microphone, captures audio in buffers of ~2048 samples at 44.1kHz (~46ms per frame)
2. **Pitch detection** — each buffer processed through YIN or McLeod algorithm. Outputs frequency (Hz) and confidence level
3. **Note mapping** — frequency converted to nearest musical note (e.g., 440Hz → A4). Only accepted if confidence exceeds threshold (filters noise/silence)
4. **Event emission** — detected note sent to frontend via Tauri event system:
   ```json
   { "note": "A4", "timestamp": 1234567, "confidence": 0.92 }
   ```

### Latency Budget

| Stage | Time |
|---|---|
| Audio buffer | ~46ms |
| Pitch detection | ~5-10ms |
| IPC to frontend | ~1-2ms |
| **Total** | **~50-60ms** |

Fast enough for real-time feedback.

### Microphone Challenges & Mitigations

- **App audio bleed** — recommend headphones in UI; duck backing track volume during active listening
- **Background noise** — confidence threshold filters ambient noise
- **Polyphony** — MVP supports monophonic detection only (single note at a time). Sufficient for beginner/intermediate melodies

---

## 5. Game Engine & Scoring

### Responsibilities

- Load parsed MIDI data into a timeline of expected note events
- Start a clock when song begins, synced with audio playback
- Each frame (~60fps): determine which notes should be active
- Compare incoming detected notes against expected notes

### Note Matching Logic

- Each expected note has a **hit window**: 300ms centered on the note's exact time (150ms before, 150ms after)
- Detected note matches expected pitch within window → **hit** (green)
- Wrong pitch detected during window → **wrong** (red)
- Window passes with no detection → **miss** (red)
- Each note can only be matched once (no double-counting)

### Score Calculation

```
hits    = correctly played notes
wrongs  = wrong notes played
misses  = notes not played at all
total   = total expected notes in the song

accuracy = (hits / total) * 100
```

### Score Screen

- Song title
- Accuracy percentage (large, prominent)
- Notes hit / total notes
- Notes wrong count
- Notes missed count
- "Play Again" button
- "Back to Library" button

### Game States

```
LOADING → COUNTDOWN (3-2-1) → PLAYING → FINISHED (score screen)
```

The 3-2-1 countdown gives the user time to prepare before music starts.

---

## 6. Tech Stack Summary

### Frontend
- **Framework**: React 18+ with TypeScript
- **Rendering**: HTML Canvas (for staff notation and virtual keyboard)
- **MIDI parsing**: `@tonejs/midi`
- **Audio playback/synth**: `Tone.js`
- **State management**: React context or Zustand (lightweight)

### Backend (Rust)
- **Desktop shell**: Tauri v2
- **Audio capture**: `cpal` crate
- **Pitch detection**: `pitch-detection` crate (YIN algorithm)
- **IPC**: Tauri event system for streaming note events to frontend

### Build & Dev
- **Package manager**: pnpm
- **Bundler**: Vite (default with Tauri)
- **Target platforms**: macOS, Windows

---

## 7. Future Enhancements (Post-MVP)

- MIDI input support (USB/Bluetooth)
- Adjustable tempo (50%, 75%, 100%)
- Wait mode (pauses until correct note played)
- Chord / polyphonic detection
- Note-by-note review after song
- Score history and progress tracking over time
- Song import (user drops in their own MIDI files)
- Falling notes (waterfall) alternative view
- Mini-lessons and music theory tutorials
- Mobile / tablet support
