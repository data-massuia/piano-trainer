interface Props {
  level: number; // 0.0 – 1.0 normalized
}

export function LevelMeter({ level }: Props) {
  const pct = Math.max(0, Math.min(1, level)) * 100;

  let fillColor: string;
  if (pct < 40) {
    fillColor = "#4ade80";
  } else if (pct < 70) {
    fillColor = "#facc15";
  } else {
    fillColor = "#f87171";
  }

  return (
    <div className="level-meter">
      <span className="level-meter__label">Input level</span>
      <div className="level-meter__bar">
        <div
          className="level-meter__fill"
          style={{ width: `${pct}%`, background: fillColor }}
        />
      </div>
    </div>
  );
}
