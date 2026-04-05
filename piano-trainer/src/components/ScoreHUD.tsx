import { useEffect, useRef, useState } from 'react';
import type { ScoredNote } from '../types/song';

interface Props {
  scoredNotes: ScoredNote[];
}

function deriveStats(scoredNotes: ScoredNote[]) {
  let hits = 0;
  let wrongs = 0;
  let misses = 0;

  for (const sn of scoredNotes) {
    if (sn.result === 'hit') hits++;
    else if (sn.result === 'wrong') wrongs++;
    else if (sn.result === 'miss') misses++;
  }

  const scored = hits + wrongs + misses;
  const accuracy = scored === 0 ? 100 : Math.round((hits / scored) * 100);

  // Streak: count consecutive 'hit' from the end (skip pending)
  let streak = 0;
  for (let i = scoredNotes.length - 1; i >= 0; i--) {
    const r = scoredNotes[i].result;
    if (r === 'pending') continue;
    if (r === 'hit') streak++;
    else break;
  }

  return { accuracy, streak, hits };
}

type MilestoneText = string | null;

function getMilestone(streak: number, prevStreak: number, hits: number, prevHits: number): MilestoneText {
  // Check streak milestones (highest first)
  if (streak >= 25 && prevStreak < 25) return '\u26A1 PERFECT STREAK!';
  if (streak >= 10 && prevStreak < 10) return '\uD83D\uDD25 Combo x10!';
  if (streak >= 5 && prevStreak < 5) return '\uD83D\uDD25 Combo x5!';
  // Any new hit
  if (hits > prevHits && streak > 0) return 'Nice!';
  return null;
}

export function ScoreHUD({ scoredNotes }: Props) {
  const { accuracy, streak, hits } = deriveStats(scoredNotes);

  const prevStreakRef = useRef(0);
  const prevHitsRef = useRef(0);
  const [popText, setPopText] = useState<string | null>(null);
  const popTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [popKey, setPopKey] = useState(0);

  useEffect(() => {
    const milestone = getMilestone(streak, prevStreakRef.current, hits, prevHitsRef.current);
    prevStreakRef.current = streak;
    prevHitsRef.current = hits;

    if (milestone) {
      // Clear any existing timer
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
      setPopText(milestone);
      setPopKey((k) => k + 1);
      popTimerRef.current = setTimeout(() => {
        setPopText(null);
        popTimerRef.current = null;
      }, 600);
    }
  }, [streak, hits]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
    };
  }, []);

  return (
    <div className="score-hud">
      <div className="score-hud__stats">
        <span className="score-hud__stat">
          <span className="score-hud__label">{'\uD83C\uDFAF'}</span>
          <span className="score-hud__value">{accuracy}%</span>
        </span>
        <span className="score-hud__stat">
          <span className="score-hud__label">{streak >= 5 ? '\uD83D\uDD25' : '\uD83C\uDFB9'}</span>
          <span className="score-hud__value">{streak}</span>
          <span className="score-hud__sublabel">streak</span>
        </span>
      </div>
      {popText && (
        <span key={popKey} className="score-hud__pop">
          {popText}
        </span>
      )}
    </div>
  );
}
