interface Props {
  level: number; // 0.0 – 1.0 normalized
}

export function LevelMeter({ level }: Props) {
  const pct = Math.max(0, Math.min(1, level)) * 100;

  let fillColor: string;
  if (pct < 40) {
    fillColor = "#30d158";
  } else if (pct < 70) {
    fillColor = "#ffd60a";
  } else {
    fillColor = "#ff453a";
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
