import type { Score } from '../types/song';

const STORAGE_KEY = 'piano-trainer-scores';
const MAX_RECORDS_PER_SONG = 50;

export interface ScoreRecord {
  accuracy: number;
  hits: number;
  wrongs: number;
  misses: number;
  total: number;
  timestamp: number;
}

interface StoredScores {
  [songId: string]: ScoreRecord[];
}

function readAll(): StoredScores {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredScores) : {};
  } catch {
    return {};
  }
}

function writeAll(data: StoredScores): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function saveScore(songId: string, score: Score): void {
  const data = readAll();
  const record: ScoreRecord = {
    accuracy: score.accuracy,
    hits: score.hits,
    wrongs: score.wrongs,
    misses: score.misses,
    total: score.total,
    timestamp: Date.now(),
  };

  const existing = data[songId] ?? [];
  existing.push(record);

  // Keep only the most recent MAX_RECORDS_PER_SONG entries
  if (existing.length > MAX_RECORDS_PER_SONG) {
    existing.splice(0, existing.length - MAX_RECORDS_PER_SONG);
  }

  data[songId] = existing;
  writeAll(data);
}

export function getBestScore(songId: string): ScoreRecord | null {
  const data = readAll();
  const records = data[songId];
  if (!records || records.length === 0) return null;

  return records.reduce((best, r) => (r.accuracy > best.accuracy ? r : best));
}

export function getAllBestScores(): Record<string, ScoreRecord> {
  const data = readAll();
  const result: Record<string, ScoreRecord> = {};

  for (const songId of Object.keys(data)) {
    const records = data[songId];
    if (records && records.length > 0) {
      result[songId] = records.reduce((best, r) =>
        r.accuracy > best.accuracy ? r : best,
      );
    }
  }

  return result;
}

export function getScoreHistory(songId: string): ScoreRecord[] {
  const data = readAll();
  const records = data[songId] ?? [];
  return [...records].sort((a, b) => b.timestamp - a.timestamp);
}
