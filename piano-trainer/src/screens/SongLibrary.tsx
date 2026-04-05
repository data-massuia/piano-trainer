import { useEffect, useState } from 'react';
import type { SongMeta, Difficulty } from '../types/song';
import { useGameStore } from '../stores/gameStore';
import { getAllBestScores, type ScoreRecord } from '../lib/storage';
import songsData from '../assets/songs.json';

const songs = songsData as SongMeta[];

const DIFFICULTIES: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

function getRatingLetter(accuracy: number): string {
  if (accuracy >= 90) return 'S';
  if (accuracy >= 75) return 'A';
  if (accuracy >= 60) return 'B';
  if (accuracy >= 45) return 'C';
  return 'D';
}

function isSongUnlocked(song: SongMeta, bestScores: Record<string, ScoreRecord>, allSongs: SongMeta[]): boolean {
  if (song.order === 1) return true;
  const prev = allSongs.find((s) => s.order === song.order - 1);
  if (!prev) return true;
  const prevBest = bestScores[prev.id];
  return !!prevBest && prevBest.accuracy >= 60;
}

interface Props {
  onSelectSong: (song: SongMeta) => void;
  onOpenSettings: () => void;
}

export function SongLibrary({ onSelectSong, onOpenSettings }: Props) {
  const playMode = useGameStore((s) => s.playMode);
  const setPlayMode = useGameStore((s) => s.setPlayMode);
  const [bestScores, setBestScores] = useState<Record<string, ScoreRecord>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<'all' | Difficulty>('all');

  useEffect(() => {
    setBestScores(getAllBestScores());
  }, []);

  const isUnlocked = (song: SongMeta) => isSongUnlocked(song, bestScores, songs);

  const renderSongItem = (song: SongMeta) => {
    const unlocked = isUnlocked(song);
    const best = bestScores[song.id];
    const ratingLetter = best ? getRatingLetter(best.accuracy) : null;

    return (
      <li
        key={song.id}
        className="song-library__item"
        style={{ opacity: unlocked ? 1 : 0.45, pointerEvents: unlocked ? undefined : 'none' }}
      >
        <button
          className="song-library__song-btn"
          onClick={() => onSelectSong(song)}
          disabled={!unlocked}
        >
          {unlocked ? (
            <>
              <span className="song-library__song-header">
                <span className="song-library__song-title">{song.title}</span>
                {ratingLetter ? (
                  <span className={`song-badge song-badge--${ratingLetter.toLowerCase()}`}>
                    <span className="song-badge__letter">{ratingLetter}</span>
                    <span className="song-badge__accuracy">{best.accuracy}%</span>
                  </span>
                ) : (
                  <span className="song-badge song-badge--empty">&mdash;</span>
                )}
              </span>
              <span className="song-library__song-artist">{song.artist}</span>
              <span className="song-library__song-meta">
                {song.noteCount} notes · {Math.round(song.durationSeconds)}s
              </span>
            </>
          ) : (
            <span className="song-library__song-header">
              <span className="song-library__song-title song-library__song-title--locked">🔒</span>
            </span>
          )}
        </button>
      </li>
    );
  };

  // Search / filter logic
  const query = searchQuery.toLowerCase().trim();

  if (query) {
    const results = songs.filter(
      (s) =>
        s.title.toLowerCase().includes(query) || s.artist.toLowerCase().includes(query)
    );
    return (
      <div className="song-library">
        <div className="song-library__header">
          <div className="song-library__header-top">
            <div>
              <h1 className="song-library__title">Piano Trainer</h1>
              <p className="song-library__subtitle">Choose a song to play</p>
            </div>
            <button className="btn btn--icon song-library__settings-btn" onClick={onOpenSettings} title="Settings">
              ⚙️
            </button>
          </div>
          <div className="mode-toggle">
            <button
              className={`mode-toggle__btn${playMode === 'continuous' ? ' mode-toggle__btn--active' : ''}`}
              onClick={() => setPlayMode('continuous')}
            >
              Play Along
            </button>
            <button
              className={`mode-toggle__btn${playMode === 'practice' ? ' mode-toggle__btn--active' : ''}`}
              onClick={() => setPlayMode('practice')}
            >
              Practice
            </button>
          </div>
          <input
            type="text"
            placeholder="Search songs..."
            className="song-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="filter-chips">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((d) => (
              <button
                key={d}
                className={`filter-chip${filterDifficulty === d ? ' filter-chip--active' : ''}`}
                onClick={() => setFilterDifficulty(d)}
              >
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <section className="song-library__group">
          <h2 className="song-library__group-title">Results</h2>
          {results.length === 0 ? (
            <p className="song-library__no-results">No songs found</p>
          ) : (
            <ul className="song-library__list">
              {results.map((song) => renderSongItem(song))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="song-library">
      <div className="song-library__header">
        <div className="song-library__header-top">
          <div>
            <h1 className="song-library__title">Piano Trainer</h1>
            <p className="song-library__subtitle">Choose a song to play</p>
          </div>
          <button className="btn btn--icon song-library__settings-btn" onClick={onOpenSettings} title="Settings">
            ⚙️
          </button>
        </div>
        <div className="mode-toggle">
          <button
            className={`mode-toggle__btn${playMode === 'continuous' ? ' mode-toggle__btn--active' : ''}`}
            onClick={() => setPlayMode('continuous')}
          >
            Play Along
          </button>
          <button
            className={`mode-toggle__btn${playMode === 'practice' ? ' mode-toggle__btn--active' : ''}`}
            onClick={() => setPlayMode('practice')}
          >
            Practice
          </button>
        </div>
        <input
          type="text"
          placeholder="Search songs..."
          className="song-search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div className="filter-chips">
          {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((d) => (
            <button
              key={d}
              className={`filter-chip${filterDifficulty === d ? ' filter-chip--active' : ''}`}
              onClick={() => setFilterDifficulty(d)}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {DIFFICULTIES.filter((d) => filterDifficulty === 'all' || filterDifficulty === d).map((difficulty) => {
        const group = songs
          .filter((s) => s.difficulty === difficulty)
          .sort((a, b) => a.order - b.order);
        if (group.length === 0) return null;

        const unlockedCount = group.filter((s) => isUnlocked(s)).length;

        return (
          <section key={difficulty} className="song-library__group">
            <div className="song-library__group-header">
              <h2 className="song-library__group-title">{DIFFICULTY_LABEL[difficulty]}</h2>
              <span className="song-library__group-progress">{unlockedCount} / {group.length} unlocked</span>
            </div>
            <ul className="song-library__list">
              {group.map((song) => renderSongItem(song))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
