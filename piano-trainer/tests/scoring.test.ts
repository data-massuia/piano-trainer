import { describe, it, expect } from 'vitest';
import { calculateScore } from '../src/lib/scoring';
import type { ScoredNote } from '../src/types/song';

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
