import { useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { useGameStore } from '../stores/gameStore';

const TICK_INTERVAL_MS = 50;

/**
 * Drives `elapsedSeconds` in the game store from Tone.js Transport.
 * Only ticks while game state is 'playing'.
 * In practice mode, skips the update when waitingForNote is true (clock freezes).
 */
export function useGameClock() {
  const gameState = useGameStore((s) => s.gameState);
  const setElapsed = useGameStore((s) => s.setElapsed);
  const playMode = useGameStore((s) => s.playMode);
  const waitingForNote = useGameStore((s) => s.waitingForNote);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Keep refs so the interval callback reads current values without stale closures
  const playModeRef = useRef(playMode);
  const waitingRef = useRef(waitingForNote);
  useEffect(() => { playModeRef.current = playMode; }, [playMode]);
  useEffect(() => { waitingRef.current = waitingForNote; }, [waitingForNote]);

  useEffect(() => {
    if (gameState === 'playing') {
      intervalRef.current = setInterval(() => {
        // In practice mode, freeze the clock while waiting for user input
        if (playModeRef.current === 'practice' && waitingRef.current) return;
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
