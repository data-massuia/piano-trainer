import { useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { useGameStore } from '../stores/gameStore';

const TICK_INTERVAL_MS = 50;

/**
 * Drives `elapsedSeconds` in the game store from Tone.js Transport.
 * Only ticks while game state is 'playing'.
 */
export function useGameClock() {
  const gameState = useGameStore((s) => s.gameState);
  const setElapsed = useGameStore((s) => s.setElapsed);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (gameState === 'playing') {
      intervalRef.current = setInterval(() => {
        setElapsed(Tone.getTransport().seconds);
      }, TICK_INTERVAL_MS);
    } else {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [gameState, setElapsed]);
}
