import { Midi } from '@tonejs/midi';
import type { NoteEvent, Hand, HandMode } from '../types/song';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiNoteToName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const note = NOTE_NAMES[midi % 12];
  return `${note}${octave}`;
}

export function flattenChords(notes: NoteEvent[]): NoteEvent[] {
  const grouped = new Map<number, NoteEvent[]>();

  for (const note of notes) {
    const timeKey = Math.round(note.time * 1000);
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

/**
 * Parse a single track from MIDI data, tagging each note with a hand.
 */
export function parseMidi(midiData: ArrayBuffer, trackIndex: number, hand: Hand = 'right'): NoteEvent[] {
  const midi = new Midi(midiData);

  if (midi.tracks.length === 0) {
    throw new Error('MIDI file has no tracks');
  }

  // Fall back to track 0 if requested index is out of range
  const idx = trackIndex < midi.tracks.length ? trackIndex : 0;
  const track = midi.tracks[idx];
  const notes: NoteEvent[] = track.notes.map((note) => ({
    midi: note.midi,
    name: midiNoteToName(note.midi),
    time: note.time,
    duration: note.duration,
    hand,
  }));

  return flattenChords(notes);
}

/**
 * Parse notes for scoring based on hand mode selection.
 * In "both" mode, simultaneous cross-hand notes are offset so the user
 * plays them sequentially (monophonic pitch detection constraint).
 */
export function parseMidiMultiTrack(
  midiData: ArrayBuffer,
  rightTrack: number,
  leftTrack: number | null,
  handMode: HandMode
): NoteEvent[] {
  if (handMode === 'right' || leftTrack === null) {
    return parseMidi(midiData, rightTrack, 'right');
  }

  if (handMode === 'left') {
    return parseMidi(midiData, leftTrack, 'left');
  }

  // Both hands: merge and offset simultaneous cross-hand notes
  const right = parseMidi(midiData, rightTrack, 'right');
  const left = parseMidi(midiData, leftTrack, 'left');
  const merged = [...right, ...left].sort((a, b) => a.time - b.time);

  // Offset left-hand notes that collide with right-hand notes (within 5ms)
  const COLLISION_THRESHOLD = 0.005; // 5ms
  const OFFSET = 0.030; // 30ms

  for (let i = 0; i < merged.length; i++) {
    for (let j = i + 1; j < merged.length; j++) {
      if (merged[j].time - merged[i].time > COLLISION_THRESHOLD) break;
      // Two notes at same time from different hands — offset the left one
      if (merged[i].hand !== merged[j].hand) {
        const leftIdx = merged[i].hand === 'left' ? i : j;
        merged[leftIdx] = { ...merged[leftIdx], time: merged[leftIdx].time + OFFSET };
      }
    }
  }

  return merged.sort((a, b) => a.time - b.time);
}

/**
 * Parse all tracks for audio playback (always both hands, no offset).
 */
export function parseMidiAllTracks(
  midiData: ArrayBuffer,
  rightTrack: number,
  leftTrack: number | null
): NoteEvent[] {
  const right = parseMidi(midiData, rightTrack, 'right');
  if (leftTrack === null) return right;
  const left = parseMidi(midiData, leftTrack, 'left');
  return [...right, ...left].sort((a, b) => a.time - b.time);
}

export function getMidiTempo(midiData: ArrayBuffer): number {
  const midi = new Midi(midiData);
  return midi.header.tempos.length > 0 ? midi.header.tempos[0].bpm : 120;
}

export function getMidiDuration(midiData: ArrayBuffer): number {
  const midi = new Midi(midiData);
  return midi.duration;
}
