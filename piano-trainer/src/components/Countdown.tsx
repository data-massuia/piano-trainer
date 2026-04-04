import { useState, useEffect } from "react";

interface Props {
  seconds?: number;
  onFinished: () => void;
}

export function Countdown({ seconds = 3, onFinished }: Props) {
  const [count, setCount] = useState(seconds);

  useEffect(() => {
    if (count <= 0) {
      onFinished();
      return;
    }
    const timer = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [count, onFinished]);

  return (
    <div className="countdown">
      <div className="countdown__number">{count > 0 ? count : 'Go!'}</div>
    </div>
  );
}
