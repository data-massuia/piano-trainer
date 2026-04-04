import type { Score, ScoredNote } from '../types/song';

export function calculateScore(songId: string, scoredNotes: ScoredNote[]): Score {
  const hits = scoredNotes.filter((n) => n.result === 'hit').length;
  const wrongs = scoredNotes.filter((n) => n.result === 'wrong').length;
  const misses = scoredNotes.filter((n) => n.result === 'miss').length;
  const total = scoredNotes.length;
  const accuracy = total > 0 ? Math.round((hits / total) * 100) : 0;

  return { songId, hits, wrongs, misses, total, accuracy };
}
