import type { ScoredNote } from '../types/song';

/** Timing tolerance: 300ms window centered on note time (150ms each side) */
export const TIMING_TOLERANCE_MS = 150;

export function matchNote(
  scoredNote: ScoredNote,
  detectedNoteName: string,
  currentTimeSec: number
): ScoredNote {
  if (scoredNote.result !== 'pending') {
    return scoredNote;
  }

  const toleranceSec = TIMING_TOLERANCE_MS / 1000;
  const noteTime = scoredNote.expected.time;
  const windowStart = noteTime - toleranceSec;
  const windowEnd = noteTime + toleranceSec;

  if (currentTimeSec < windowStart || currentTimeSec > windowEnd) {
    return scoredNote;
  }

  if (detectedNoteName === scoredNote.expected.name) {
    return { ...scoredNote, result: 'hit' };
  }

  return { ...scoredNote, result: 'wrong' };
}

export function markMissedNotes(
  scoredNotes: ScoredNote[],
  currentTimeSec: number
): ScoredNote[] {
  const toleranceSec = TIMING_TOLERANCE_MS / 1000;

  return scoredNotes.map((sn) => {
    if (sn.result !== 'pending') return sn;

    const windowEnd = sn.expected.time + toleranceSec;
    if (currentTimeSec > windowEnd) {
      return { ...sn, result: 'miss' };
    }

    return sn;
  });
}
