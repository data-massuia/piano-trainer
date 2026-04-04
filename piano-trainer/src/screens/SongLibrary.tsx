import type { SongMeta, Difficulty } from '../types/song';
import songsData from '../assets/songs.json';

const songs = songsData as SongMeta[];

const DIFFICULTIES: Difficulty[] = ['beginner', 'intermediate', 'advanced'];

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

interface Props {
  onSelectSong: (song: SongMeta) => void;
}

export function SongLibrary({ onSelectSong }: Props) {
  return (
    <div className="song-library">
      <h1 className="song-library__title">Piano Trainer</h1>
      <p className="song-library__subtitle">Choose a song to play</p>

      {DIFFICULTIES.map((difficulty) => {
        const group = songs.filter((s) => s.difficulty === difficulty);
        if (group.length === 0) return null;

        return (
          <section key={difficulty} className="song-library__group">
            <h2 className="song-library__group-title">{DIFFICULTY_LABEL[difficulty]}</h2>
            <ul className="song-library__list">
              {group.map((song) => (
                <li key={song.id} className="song-library__item">
                  <button
                    className="song-library__song-btn"
                    onClick={() => onSelectSong(song)}
                  >
                    <span className="song-library__song-title">{song.title}</span>
                    <span className="song-library__song-artist">{song.artist}</span>
                    <span className="song-library__song-meta">
                      {song.noteCount} notes · {Math.round(song.durationSeconds)}s
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
