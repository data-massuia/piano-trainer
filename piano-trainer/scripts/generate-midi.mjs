/**
 * Generates simple MIDI files for the song library.
 * Uses raw MIDI bytes — no external dependencies.
 */

import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '../public/midi');
mkdirSync(OUT, { recursive: true });

// MIDI note numbers
const NOTE = {
  C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71,
  C5: 72, D5: 74, E5: 76,
  B3: 59, A3: 57, G3: 55,
};

const BPM = 120;
const TICKS_PER_BEAT = 480;
const QUARTER = TICKS_PER_BEAT;        // 1 beat
const EIGHTH = TICKS_PER_BEAT / 2;
const HALF = TICKS_PER_BEAT * 2;

// ── Helpers ──────────────────────────────────────────────────────────

function varLen(value) {
  const bytes = [];
  bytes.push(value & 0x7f);
  value >>= 7;
  while (value > 0) {
    bytes.unshift((value & 0x7f) | 0x80);
    value >>= 7;
  }
  return bytes;
}

function uint32BE(v) {
  return [(v >> 24) & 0xff, (v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff];
}

function uint16BE(v) {
  return [(v >> 8) & 0xff, v & 0xff];
}

/** Build a MIDI track from an array of { note, duration } objects.
 *  duration is in ticks. */
function buildTrack(noteSeq) {
  const events = [];

  // Tempo event: µs per beat
  const usPerBeat = Math.round(60_000_000 / BPM);
  events.push(...[0x00, 0xFF, 0x51, 0x03, ...uint32BE(usPerBeat).slice(1)]); // meta: set tempo (3 bytes)

  for (const { note, duration } of noteSeq) {
    // note on
    events.push(...varLen(0), 0x90, note, 80);
    // note off after duration
    events.push(...varLen(duration), 0x80, note, 0);
  }

  // End of track
  events.push(0x00, 0xFF, 0x2F, 0x00);

  const len = events.length;
  return [
    0x4D, 0x54, 0x72, 0x6B, // "MTrk"
    ...uint32BE(len),
    ...events,
  ];
}

function buildMidi(track) {
  const header = [
    0x4D, 0x54, 0x68, 0x64, // "MThd"
    0x00, 0x00, 0x00, 0x06, // chunk length = 6
    0x00, 0x00,             // format 0 (single track)
    0x00, 0x01,             // 1 track
    ...uint16BE(TICKS_PER_BEAT),
  ];
  return Buffer.from([...header, ...track]);
}

function save(filename, noteSeq) {
  const track = buildTrack(noteSeq);
  const midi = buildMidi(track);
  writeFileSync(join(OUT, filename), midi);
  console.log(`  wrote ${filename} (${noteSeq.length} notes)`);
}

// ── Songs ────────────────────────────────────────────────────────────

// Ode to Joy – main theme (32 notes, simplified)
save('ode-to-joy.mid', [
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.C4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER * 3 / 2 }, { note: NOTE.D4, duration: EIGHTH },
  { note: NOTE.D4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.C4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER * 3 / 2 }, { note: NOTE.C4, duration: EIGHTH },
  { note: NOTE.C4, duration: HALF },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
]);

// Mary Had a Little Lamb
save('mary-had-a-little-lamb.mid', [
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: HALF },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.D4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.G4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: HALF },
]);

// Twinkle Twinkle
save('twinkle-twinkle.mid', [
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.C4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.A4, duration: QUARTER }, { note: NOTE.A4, duration: QUARTER },
  { note: NOTE.G4, duration: HALF },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.D4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.D4, duration: HALF },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.C4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.A4, duration: QUARTER }, { note: NOTE.A4, duration: QUARTER },
  { note: NOTE.G4, duration: HALF },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: HALF },
]);

// Für Elise – opening (simplified monophonic melody)
save('fur-elise.mid', [
  { note: NOTE.E5, duration: EIGHTH }, { note: NOTE['D#5'] ?? 75, duration: EIGHTH },
  { note: NOTE.E5, duration: EIGHTH }, { note: NOTE['D#5'] ?? 75, duration: EIGHTH },
  { note: NOTE.E5, duration: EIGHTH }, { note: NOTE.B4, duration: EIGHTH },
  { note: NOTE.D5, duration: EIGHTH }, { note: NOTE.C5, duration: EIGHTH },
  { note: NOTE.A4, duration: QUARTER },
  { note: NOTE.C4, duration: EIGHTH }, { note: NOTE.E4, duration: EIGHTH },
  { note: NOTE.A4, duration: EIGHTH }, { note: NOTE.B4, duration: QUARTER },
  { note: NOTE.E4, duration: EIGHTH }, { note: NOTE.G4 + 1, duration: EIGHTH },
  { note: NOTE.B4, duration: EIGHTH }, { note: NOTE.C5, duration: QUARTER },
  { note: NOTE.E4, duration: EIGHTH }, { note: NOTE.E5, duration: EIGHTH },
  { note: NOTE['D#5'] ?? 75, duration: EIGHTH }, { note: NOTE.E5, duration: EIGHTH },
  { note: NOTE['D#5'] ?? 75, duration: EIGHTH }, { note: NOTE.E5, duration: EIGHTH },
  { note: NOTE.B4, duration: EIGHTH }, { note: NOTE.D5, duration: EIGHTH },
  { note: NOTE.C5, duration: EIGHTH }, { note: NOTE.A4, duration: QUARTER },
]);

// Minuet in G – simplified right-hand melody
save('minuet-g-major.mid', [
  { note: NOTE.D5, duration: QUARTER }, { note: NOTE.G4, duration: EIGHTH },
  { note: NOTE.A4, duration: EIGHTH }, { note: NOTE.B4, duration: EIGHTH },
  { note: NOTE.C5, duration: EIGHTH }, { note: NOTE.D5, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.E5, duration: QUARTER }, { note: NOTE.C5, duration: EIGHTH },
  { note: NOTE.D5, duration: EIGHTH }, { note: NOTE.E5, duration: EIGHTH },
  { note: NOTE.NOTE ?? NOTE.F4, duration: EIGHTH }, { note: NOTE.C5, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.D5, duration: QUARTER }, { note: NOTE.G4, duration: EIGHTH },
  { note: NOTE.A4, duration: EIGHTH }, { note: NOTE.B4, duration: EIGHTH },
  { note: NOTE.C5, duration: EIGHTH }, { note: NOTE.D5, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.C5, duration: QUARTER }, { note: NOTE.D5, duration: EIGHTH },
  { note: NOTE.C5, duration: EIGHTH }, { note: NOTE.B4, duration: EIGHTH },
  { note: NOTE.A4, duration: EIGHTH }, { note: NOTE.G4, duration: HALF },
]);

console.log('Done.');
