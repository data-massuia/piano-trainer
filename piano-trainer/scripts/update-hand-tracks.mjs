/**
 * update-hand-tracks.mjs
 *
 * Reads already-downloaded MIDI files from public/midi/ and updates
 * songs.json with rightHandTrack and leftHandTrack fields.
 * Does NOT re-download anything.
 *
 * Usage:  node scripts/update-hand-tracks.mjs
 */

import { writeFileSync, readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MIDI_DIR  = join(__dirname, '../public/midi');
const SONGS_JSON = join(__dirname, '../src/assets/songs.json');

// ─── Find the track with the most notes (melody track) ───────────
function findMelodyTrack(data) {
  let pos = 0;

  function read8()  { return data[pos++]; }
  function read16() { return (read8() << 8) | read8(); }
  function read32() { return (read16() << 16) | read16(); }
  function readVar() {
    let v = 0, b;
    do { b = read8(); v = (v << 7) | (b & 0x7f); } while (b & 0x80);
    return v;
  }

  if (read32() !== 0x4D546864) return 0;
  read32();
  read16(); // format
  const numTracks = read16();
  read16(); // ticks

  let bestTrack = 0, bestCount = 0;
  for (let t = 0; t < numTracks; t++) {
    if (pos + 8 > data.length || read32() !== 0x4D54726B) break;
    const trackLen = read32();
    const trackEnd = pos + trackLen;
    let notes = 0;

    while (pos < trackEnd) {
      readVar();
      const b = data[pos++];
      if ((b & 0xf0) === 0x90) { read8(); const v = read8(); if (v > 0) notes++; }
      else if ((b & 0xf0) === 0x80 || (b & 0xf0) === 0xa0 || (b & 0xf0) === 0xb0 || (b & 0xf0) === 0xe0) { read8(); read8(); }
      else if ((b & 0xf0) === 0xc0 || (b & 0xf0) === 0xd0) { read8(); }
      else if (b === 0xff) { read8(); const len = readVar(); pos += len; }
      else if (b === 0xf0 || b === 0xf7) { const len = readVar(); pos += len; }
    }
    pos = trackEnd;
    if (notes > bestCount) { bestCount = notes; bestTrack = t; }
  }
  return bestTrack;
}

// ─── Find the best left-hand track ───────────────────────────────
function findLeftHandTrack(data, melodyTrackIndex) {
  let pos = 0;

  function read8()  { return data[pos++]; }
  function read16() { return (read8() << 8) | read8(); }
  function read32() { return (read16() << 16) | read16(); }
  function readVar() {
    let v = 0, b;
    do { b = read8(); v = (v << 7) | (b & 0x7f); } while (b & 0x80);
    return v;
  }

  if (read32() !== 0x4D546864) return null;
  read32();
  read16(); // format
  const numTracks = read16();
  read16(); // ticks

  const trackStats = [];
  for (let t = 0; t < numTracks; t++) {
    if (pos + 8 > data.length || read32() !== 0x4D54726B) break;
    const trackLen = read32();
    const trackEnd = pos + trackLen;
    let notes = 0, pitchSum = 0;

    while (pos < trackEnd) {
      readVar();
      const b = data[pos++];
      if ((b & 0xf0) === 0x90) {
        const note = read8(); const vel = read8();
        if (vel > 0) { notes++; pitchSum += note; }
      } else if ((b & 0xf0) === 0x80 || (b & 0xf0) === 0xa0 || (b & 0xf0) === 0xb0 || (b & 0xf0) === 0xe0) { read8(); read8(); }
      else if ((b & 0xf0) === 0xc0 || (b & 0xf0) === 0xd0) { read8(); }
      else if (b === 0xff) { read8(); const len = readVar(); pos += len; }
      else if (b === 0xf0 || b === 0xf7) { const len = readVar(); pos += len; }
    }
    pos = trackEnd;
    trackStats.push({ index: t, notes, avgPitch: notes > 0 ? pitchSum / notes : 0 });
  }

  const melody = trackStats[melodyTrackIndex];
  if (!melody || melody.notes === 0) return null;

  const minNotes = Math.max(5, melody.notes * 0.2);
  let best = null;

  for (const track of trackStats) {
    if (track.index === melodyTrackIndex) continue;
    if (track.notes < minNotes) continue;
    if (track.avgPitch >= melody.avgPitch) continue;
    if (!best || track.notes > best.notes) best = track;
  }

  return best ? best.index : null;
}

// ─── Main ─────────────────────────────────────────────────────────
const songs = JSON.parse(readFileSync(SONGS_JSON, 'utf8'));
let updated = 0, missing = 0, withLeft = 0;

for (const song of songs) {
  const midiPath = join(MIDI_DIR, song.midiFile);
  if (!existsSync(midiPath)) {
    console.log(`  SKIP  ${song.midiFile} (file not found)`);
    missing++;
    continue;
  }

  const buf = new Uint8Array(readFileSync(midiPath));
  const melodyTrack = findMelodyTrack(buf);
  const leftTrack   = findLeftHandTrack(buf, melodyTrack);

  song.trackIndex     = melodyTrack;
  song.rightHandTrack = melodyTrack;
  song.leftHandTrack  = leftTrack ?? null;

  const lhStr = leftTrack !== null ? `lh=${leftTrack}` : 'lh=none';
  console.log(`  OK    ${song.midiFile.padEnd(40)} rh=${melodyTrack}, ${lhStr}`);
  updated++;
  if (leftTrack !== null) withLeft++;
}

writeFileSync(SONGS_JSON, JSON.stringify(songs, null, 2) + '\n');
console.log(`\n─────────────────────────────────────────`);
console.log(`Updated: ${updated}  Missing: ${missing}  With left-hand track: ${withLeft}`);
console.log('songs.json updated.');
