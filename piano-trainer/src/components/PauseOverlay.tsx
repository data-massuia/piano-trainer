
interface Props {
  onResume: () => void;
  onQuit: () => void;
}

export function PauseOverlay({ onResume, onQuit }: Props) {
  return (
    <div className="pause-overlay">
      <div className="pause-overlay__card">
        <h2 className="pause-overlay__title">Paused</h2>
        <div className="pause-overlay__actions">
          <button className="btn btn--primary" onClick={onResume}>
            Resume
          </button>
          <button className="btn btn--secondary" onClick={onQuit}>
            Quit
          </button>
        </div>
      </div>
    </div>
  );
}
