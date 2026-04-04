import { describe, it, expect } from 'vitest';
import { matchNote } from '../src/lib/noteMatching';
import type { NoteEvent, ScoredNote } from '../src/types/song';

describe('matchNote', () => {
  const makeNote = (name: string, time: number): NoteEvent => ({
    midi: 60,
    name,
    time,
    duration: 0.5,
  });

  it('returns hit when correct note played within window', () => {
    const scored: ScoredNote = { expected: makeNote('C4', 1.0), result: 'pending' };
    const result = matchNote(scored, 'C4', 1.05);
    expect(result.result).toBe('hit');
  });

  it('returns wrong when incorrect note played within window', () => {
    const scored: ScoredNote = { expected: makeNote('C4', 1.0), result: 'pending' };
    const result = matchNote(scored, 'D4', 1.05);
    expect(result.result).toBe('wrong');
  });

  it('returns pending when note played outside window', () => {
    const scored: ScoredNote = { expected: makeNote('C4', 1.0), result: 'pending' };
    const result = matchNote(scored, 'C4', 2.0);
    expect(result.result).toBe('pending');
  });

  it('does not overwrite already scored notes', () => {
    const scored: ScoredNote = { expected: makeNote('C4', 1.0), result: 'hit' };
    const result = matchNote(scored, 'D4', 1.05);
    expect(result.result).toBe('hit');
  });
});
