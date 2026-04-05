import type { ScoredNote } from '../types/song';
import { useSettingsStore } from '../stores/settingsStore';

export function matchNote(
  scoredNote: ScoredNote,
  detectedNoteName: string,
  currentTimeSec: number
): ScoredNote {
  if (scoredNote.result !== 'pending') {
    return scoredNote;
  }

  const timingToleranceMs = useSettingsStore.getState().timingToleranceMs;
  const toleranceSec = timingToleranceMs / 1000;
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
  const timingToleranceMs = useSettingsStore.getState().timingToleranceMs;
  const toleranceSec = timingToleranceMs / 1000;

  return scoredNotes.map((sn) => {
    if (sn.result !== 'pending') return sn;

    const windowEnd = sn.expected.time + toleranceSec;
    if (currentTimeSec > windowEnd) {
      return { ...sn, result: 'miss' };
    }

    return sn;
  });
}
