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

export function parseMidi(midiData: ArrayBuffer, trackIndex: number): NoteEvent[] {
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
