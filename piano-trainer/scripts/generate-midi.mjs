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

// Full chromatic MIDI note numbers (octaves 3–5)
const NOTE = {
  // Octave 3
  C3: 48, Cs3: 49, D3: 50, Ds3: 51, E3: 52, F3: 53, Fs3: 54,
  G3: 55, Gs3: 56, A3: 57, As3: 58, B3: 59,
  // Octave 4
  C4: 60, Cs4: 61, D4: 62, Ds4: 63, E4: 64, F4: 65, Fs4: 66,
  G4: 67, Gs4: 68, A4: 69, As4: 70, B4: 71,
  // Octave 5
  C5: 72, Cs5: 73, D5: 74, Ds5: 75, E5: 76, F5: 77, Fs5: 78,
  G5: 79, Gs5: 80, A5: 81, As5: 82, B5: 83,
};

const BPM = 120;
const TICKS_PER_BEAT = 480;
const WHOLE   = TICKS_PER_BEAT * 4;
const HALF    = TICKS_PER_BEAT * 2;
const QUARTER = TICKS_PER_BEAT;
const EIGHTH  = TICKS_PER_BEAT / 2;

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

// Ode to Joy – main theme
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
  { note: NOTE.E5,  duration: EIGHTH }, { note: NOTE.Ds5, duration: EIGHTH },
  { note: NOTE.E5,  duration: EIGHTH }, { note: NOTE.Ds5, duration: EIGHTH },
  { note: NOTE.E5,  duration: EIGHTH }, { note: NOTE.B4,  duration: EIGHTH },
  { note: NOTE.D5,  duration: EIGHTH }, { note: NOTE.C5,  duration: EIGHTH },
  { note: NOTE.A4,  duration: QUARTER },
  { note: NOTE.C4,  duration: EIGHTH }, { note: NOTE.E4,  duration: EIGHTH },
  { note: NOTE.A4,  duration: EIGHTH }, { note: NOTE.B4,  duration: QUARTER },
  { note: NOTE.E4,  duration: EIGHTH }, { note: NOTE.Gs4, duration: EIGHTH },
  { note: NOTE.B4,  duration: EIGHTH }, { note: NOTE.C5,  duration: QUARTER },
  { note: NOTE.E4,  duration: EIGHTH }, { note: NOTE.E5,  duration: EIGHTH },
  { note: NOTE.Ds5, duration: EIGHTH }, { note: NOTE.E5,  duration: EIGHTH },
  { note: NOTE.Ds5, duration: EIGHTH }, { note: NOTE.E5,  duration: EIGHTH },
  { note: NOTE.B4,  duration: EIGHTH }, { note: NOTE.D5,  duration: EIGHTH },
  { note: NOTE.C5,  duration: EIGHTH }, { note: NOTE.A4,  duration: QUARTER },
]);

// Minuet in G – simplified right-hand melody
save('minuet-g-major.mid', [
  { note: NOTE.D5, duration: QUARTER }, { note: NOTE.G4, duration: EIGHTH },
  { note: NOTE.A4, duration: EIGHTH },  { note: NOTE.B4, duration: EIGHTH },
  { note: NOTE.C5, duration: EIGHTH },  { note: NOTE.D5, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.E5, duration: QUARTER }, { note: NOTE.C5, duration: EIGHTH },
  { note: NOTE.D5, duration: EIGHTH },  { note: NOTE.E5, duration: EIGHTH },
  { note: NOTE.Fs4, duration: EIGHTH }, { note: NOTE.C5, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.D5, duration: QUARTER }, { note: NOTE.G4, duration: EIGHTH },
  { note: NOTE.A4, duration: EIGHTH },  { note: NOTE.B4, duration: EIGHTH },
  { note: NOTE.C5, duration: EIGHTH },  { note: NOTE.D5, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.C5, duration: QUARTER }, { note: NOTE.D5, duration: EIGHTH },
  { note: NOTE.C5, duration: EIGHTH },  { note: NOTE.B4, duration: EIGHTH },
  { note: NOTE.A4, duration: EIGHTH },  { note: NOTE.G4, duration: HALF },
]);

// ── New songs ────────────────────────────────────────────────────────

// Hot Cross Buns
save('hot-cross-buns.mid', [
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: HALF },
  { note: NOTE.C4, duration: EIGHTH },  { note: NOTE.C4, duration: EIGHTH },
  { note: NOTE.C4, duration: EIGHTH },  { note: NOTE.C4, duration: EIGHTH },
  { note: NOTE.D4, duration: EIGHTH },  { note: NOTE.D4, duration: EIGHTH },
  { note: NOTE.D4, duration: EIGHTH },  { note: NOTE.D4, duration: EIGHTH },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: HALF },
]);

// Jingle Bells – chorus x2
save('jingle-bells.mid', [
  // Chorus 1
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.E4, duration: WHOLE },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.F4, duration: HALF },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.D4, duration: HALF },    { note: NOTE.G4, duration: HALF },
  // Chorus 2
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.E4, duration: WHOLE },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.F4, duration: HALF },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.C4, duration: WHOLE },
]);

// Happy Birthday
save('happy-birthday.mid', [
  { note: NOTE.C4,  duration: QUARTER }, { note: NOTE.C4,  duration: EIGHTH },
  { note: NOTE.D4,  duration: QUARTER }, { note: NOTE.C4,  duration: QUARTER },
  { note: NOTE.F4,  duration: QUARTER }, { note: NOTE.E4,  duration: HALF },
  { note: NOTE.C4,  duration: QUARTER }, { note: NOTE.C4,  duration: EIGHTH },
  { note: NOTE.D4,  duration: QUARTER }, { note: NOTE.C4,  duration: QUARTER },
  { note: NOTE.G4,  duration: QUARTER }, { note: NOTE.F4,  duration: HALF },
  { note: NOTE.C4,  duration: QUARTER }, { note: NOTE.C4,  duration: EIGHTH },
  { note: NOTE.C5,  duration: QUARTER }, { note: NOTE.A4,  duration: QUARTER },
  { note: NOTE.F4,  duration: QUARTER }, { note: NOTE.E4,  duration: QUARTER },
  { note: NOTE.D4,  duration: HALF },
  { note: NOTE.As4, duration: QUARTER }, { note: NOTE.As4, duration: EIGHTH },
  { note: NOTE.A4,  duration: QUARTER }, { note: NOTE.F4,  duration: QUARTER },
  { note: NOTE.G4,  duration: QUARTER }, { note: NOTE.F4,  duration: WHOLE },
]);

// London Bridge
save('london-bridge.mid', [
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.A4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.G4, duration: HALF },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.F4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.G4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.A4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.F4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.D4, duration: QUARTER },
  { note: NOTE.G4, duration: WHOLE },
]);

// Amazing Grace (C major)
save('amazing-grace.mid', [
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.E4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.E4, duration: HALF },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.C4, duration: HALF },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.E4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.C4, duration: HALF },
  { note: NOTE.A3, duration: QUARTER }, { note: NOTE.G3, duration: HALF },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.E4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.G4, duration: HALF },
  { note: NOTE.A4, duration: QUARTER }, { note: NOTE.A4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.E4, duration: HALF },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.E4, duration: HALF },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.C4, duration: WHOLE },
]);

// When the Saints Go Marching In
save('when-the-saints.mid', [
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.G4, duration: HALF },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.G4, duration: HALF },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.F4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.E4, duration: HALF },
  { note: NOTE.C4, duration: QUARTER }, { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.C4, duration: HALF },
  { note: NOTE.E4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.G4, duration: HALF },    { note: NOTE.E4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.A4, duration: HALF },
  { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.G4, duration: QUARTER },
  { note: NOTE.G4, duration: QUARTER }, { note: NOTE.F4, duration: HALF },
  { note: NOTE.E4, duration: QUARTER }, { note: NOTE.C4, duration: QUARTER },
  { note: NOTE.D4, duration: QUARTER }, { note: NOTE.C4, duration: HALF },
]);

// Moonlight Sonata – simplified melody (Adagio sostenuto, C# minor)
// Uses HALF notes for a slow, expressive feel at BPM 120
save('moonlight-sonata.mid', [
  { note: NOTE.Cs5, duration: HALF },  { note: NOTE.As4, duration: HALF },
  { note: NOTE.Gs4, duration: HALF },  { note: NOTE.Fs4, duration: HALF },
  { note: NOTE.E4,  duration: WHOLE },
  { note: NOTE.Cs4, duration: HALF },  { note: NOTE.E4,  duration: HALF },
  { note: NOTE.Ds4, duration: HALF },  { note: NOTE.B3,  duration: HALF },
  { note: NOTE.Cs4, duration: WHOLE },
  { note: NOTE.Cs5, duration: HALF },  { note: NOTE.As4, duration: HALF },
  { note: NOTE.Gs4, duration: HALF },  { note: NOTE.Fs4, duration: HALF },
  { note: NOTE.E4,  duration: WHOLE },
  { note: NOTE.As4, duration: HALF },  { note: NOTE.Cs5, duration: HALF },
  { note: NOTE.Ds5, duration: HALF },  { note: NOTE.Cs5, duration: HALF },
  { note: NOTE.B4,  duration: WHOLE },
  { note: NOTE.Gs4, duration: HALF },  { note: NOTE.B4,  duration: HALF },
  { note: NOTE.Cs5, duration: HALF },  { note: NOTE.As4, duration: HALF },
  { note: NOTE.Gs4, duration: WHOLE },
]);

// Turkish March – simplified melody (A minor)
save('turkish-march.mid', [
  // Theme A
  { note: NOTE.A4,  duration: EIGHTH }, { note: NOTE.B4,  duration: EIGHTH },
  { note: NOTE.C5,  duration: QUARTER },
  { note: NOTE.E4,  duration: EIGHTH }, { note: NOTE.F4,  duration: EIGHTH },
  { note: NOTE.A4,  duration: QUARTER }, { note: NOTE.G4,  duration: EIGHTH },
  { note: NOTE.F4,  duration: EIGHTH }, { note: NOTE.E4,  duration: QUARTER },
  { note: NOTE.A4,  duration: EIGHTH }, { note: NOTE.B4,  duration: EIGHTH },
  { note: NOTE.C5,  duration: EIGHTH }, { note: NOTE.D5,  duration: EIGHTH },
  { note: NOTE.E5,  duration: QUARTER },
  { note: NOTE.A5,  duration: QUARTER }, { note: NOTE.Gs5, duration: QUARTER },
  { note: NOTE.A5,  duration: HALF },
  // Theme B
  { note: NOTE.A5,  duration: QUARTER }, { note: NOTE.A5,  duration: QUARTER },
  { note: NOTE.A5,  duration: QUARTER }, { note: NOTE.B5,  duration: QUARTER },
  { note: NOTE.A5,  duration: QUARTER }, { note: NOTE.Gs5, duration: QUARTER },
  { note: NOTE.A5,  duration: QUARTER },
  { note: NOTE.E5,  duration: QUARTER }, { note: NOTE.Ds5, duration: QUARTER },
  { note: NOTE.E5,  duration: HALF },
  // Theme A repeat
  { note: NOTE.A4,  duration: EIGHTH }, { note: NOTE.B4,  duration: EIGHTH },
  { note: NOTE.C5,  duration: QUARTER },
  { note: NOTE.E4,  duration: EIGHTH }, { note: NOTE.F4,  duration: EIGHTH },
  { note: NOTE.A4,  duration: QUARTER }, { note: NOTE.G4,  duration: EIGHTH },
  { note: NOTE.F4,  duration: EIGHTH }, { note: NOTE.E4,  duration: QUARTER },
  { note: NOTE.A4,  duration: EIGHTH }, { note: NOTE.B4,  duration: EIGHTH },
  { note: NOTE.C5,  duration: EIGHTH }, { note: NOTE.D5,  duration: EIGHTH },
  { note: NOTE.E5,  duration: QUARTER },
  { note: NOTE.A5,  duration: QUARTER }, { note: NOTE.Gs5, duration: QUARTER },
  { note: NOTE.A5,  duration: WHOLE },
]);

console.log('Done.');
