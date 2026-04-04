import { describe, it, expect } from 'vitest';
import { flattenChords, midiNoteToName } from '../src/lib/midiParser';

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
