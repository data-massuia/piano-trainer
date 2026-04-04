import type { Score, SongMeta } from '../types/song';

interface Props {
  score: Score;
  song: SongMeta;
  onPlayAgain: () => void;
  onBackToLibrary: () => void;
}

function getRating(accuracy: number): string {
  if (accuracy >= 90) return 'S';
  if (accuracy >= 75) return 'A';
  if (accuracy >= 60) return 'B';
  if (accuracy >= 45) return 'C';
  return 'D';
}

export function ScoreScreen({ score, song, onPlayAgain, onBackToLibrary }: Props) {
  const rating = getRating(score.accuracy);

  return (
    <div className="score-screen">
      <h1 className="score-screen__title">Results</h1>
      <p className="score-screen__song-name">{song.title}</p>

      <div className="score-screen__rating">{rating}</div>

      <div className="score-screen__accuracy">{score.accuracy}%</div>

      <dl className="score-screen__breakdown">
        <div className="score-screen__stat score-screen__stat--hit">
          <dt>Hits</dt>
          <dd>{score.hits}</dd>
        </div>
        <div className="score-screen__stat score-screen__stat--wrong">
          <dt>Wrong</dt>
          <dd>{score.wrongs}</dd>
        </div>
        <div className="score-screen__stat score-screen__stat--miss">
          <dt>Missed</dt>
          <dd>{score.misses}</dd>
        </div>
        <div className="score-screen__stat">
          <dt>Total</dt>
          <dd>{score.total}</dd>
        </div>
      </dl>

      <div className="score-screen__actions">
        <button className="btn btn--primary" onClick={onPlayAgain}>
          Play Again
        </button>
        <button className="btn btn--secondary" onClick={onBackToLibrary}>
          Song List
        </button>
      </div>
    </div>
  );
}
