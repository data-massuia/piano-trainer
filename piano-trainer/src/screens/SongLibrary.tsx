import { useEffect, useState } from 'react';
import type { SongMeta, Difficulty, HandMode } from '../types/song';
import { useGameStore } from '../stores/gameStore';
import { getAllBestScores, type ScoreRecord } from '../lib/storage';
import songsData from '../assets/songs.json';

const HAND_MODES: { value: HandMode; label: string }[] = [
  { value: 'right', label: 'Right Hand' },
  { value: 'left',  label: 'Left Hand'  },
  { value: 'both',  label: 'Both Hands' },
];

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

interface Props {
  onSelectSong: (song: SongMeta) => void;
  onOpenSettings: () => void;
}

export function SongLibrary({ onSelectSong, onOpenSettings }: Props) {
  const playMode = useGameStore((s) => s.playMode);
  const setPlayMode = useGameStore((s) => s.setPlayMode);
  const handMode = useGameStore((s) => s.handMode);
  const setHandMode = useGameStore((s) => s.setHandMode);
  const [bestScores, setBestScores] = useState<Record<string, ScoreRecord>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<'all' | Difficulty>('all');

  useEffect(() => {
    setBestScores(getAllBestScores());
  }, []);

  const renderSongItem = (song: SongMeta) => {
    const best = bestScores[song.id];
    const ratingLetter = best ? getRatingLetter(best.accuracy) : null;

    return (
      <li key={song.id} className="song-library__item">
        <button
          className="song-library__song-btn"
          onClick={() => onSelectSong(song)}
        >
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
        </button>
      </li>
    );
  };

  const header = (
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
      <div className="mode-toggle mode-toggle--hand">
        {HAND_MODES.map(({ value, label }) => {
          const needsLeft = value === 'left' || value === 'both';
          return (
            <button
              key={value}
              className={`mode-toggle__btn${handMode === value ? ' mode-toggle__btn--active' : ''}${needsLeft ? ' mode-toggle__btn--hand' : ''}`}
              onClick={() => setHandMode(value)}
              title={needsLeft ? 'Requires a song with left-hand track' : undefined}
            >
              {label}
            </button>
          );
        })}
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
  );

  // Search results view
  const query = searchQuery.toLowerCase().trim();
  if (query) {
    const results = songs.filter(
      (s) =>
        s.title.toLowerCase().includes(query) || s.artist.toLowerCase().includes(query)
    );
    return (
      <div className="song-library">
        {header}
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
      {header}
      {DIFFICULTIES.filter((d) => filterDifficulty === 'all' || filterDifficulty === d).map((difficulty) => {
        const group = songs
          .filter((s) => s.difficulty === difficulty)
          .sort((a, b) => a.order - b.order);
        if (group.length === 0) return null;

        return (
          <section key={difficulty} className="song-library__group">
            <div className="song-library__group-header">
              <h2 className="song-library__group-title">{DIFFICULTY_LABEL[difficulty]}</h2>
              <span className="song-library__group-progress">{group.length} songs</span>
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
