import { useSettingsStore } from '../stores/settingsStore';

interface Props {
  onClose: () => void;
}

export function Settings({ onClose }: Props) {
  const { timingToleranceMs, volume, scrollSpeed, setTimingToleranceMs, setVolume, setScrollSpeed } =
    useSettingsStore();

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-card" onClick={(e) => e.stopPropagation()}>
        <div className="settings-card__header">
          <h2 className="settings-card__title">Settings</h2>
          <button className="btn btn--icon settings-card__close" onClick={onClose} aria-label="Close settings">
            ✕
          </button>
        </div>

        <div className="settings-row">
          <label className="settings-row__label">Timing Tolerance</label>
          <div className="settings-row__control">
            <input
              type="range"
              min={50}
              max={400}
              step={25}
              value={timingToleranceMs}
              onChange={(e) => setTimingToleranceMs(Number(e.target.value))}
              className="settings-row__slider"
            />
            <span className="settings-row__value">{timingToleranceMs}ms</span>
          </div>
        </div>

        <div className="settings-row">
          <label className="settings-row__label">Playback Volume</label>
          <div className="settings-row__control">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(volume * 100)}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              className="settings-row__slider"
            />
            <span className="settings-row__value">{Math.round(volume * 100)}%</span>
          </div>
        </div>

        <div className="settings-row">
          <label className="settings-row__label">Scroll Speed</label>
          <div className="settings-row__control">
            <input
              type="range"
              min={60}
              max={200}
              step={10}
              value={scrollSpeed}
              onChange={(e) => setScrollSpeed(Number(e.target.value))}
              className="settings-row__slider"
            />
            <span className="settings-row__value">
              {scrollSpeed === 130 ? 'Normal' : `${scrollSpeed} px/s`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
