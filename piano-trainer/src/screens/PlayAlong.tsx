import { useCallback, useEffect, useRef, useState } from "react";
import { useGameStore } from '../stores/gameStore';
import { usePitchDetection } from '../hooks/usePitchDetection';
import { useAudioPlayback } from '../hooks/useAudioPlayback';
import { useGameClock } from '../hooks/useGameClock';
import { matchNote, markMissedNotes } from '../lib/noteMatching';
import { calculateScore } from '../lib/scoring';
import { parseMidi } from '../lib/midiParser';
import { Countdown } from '../components/Countdown';
import { PauseOverlay } from '../components/PauseOverlay';
import { StaffRenderer } from '../components/StaffRenderer';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import type { NoteEvent, ScoredNote } from '../types/song';

interface Props {
  onFinished: () => void;
  onQuit: () => void;
}

export function PlayAlong({ onFinished, onQuit }: Props) {
  const {
    currentSong,
    gameState,
    scoredNotes,
    elapsedSeconds,
    startCountdown,
    startPlaying,
    pauseGame,
    resumeGame,
    finishGame,
    resetGame,
    updateScoredNotes,
  } = useGameStore();

  const notesRef = useRef<NoteEvent[]>([]);
  const scoredRef = useRef<ScoredNote[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Keep scoredRef in sync
  useEffect(() => {
    scoredRef.current = scoredNotes;
  }, [scoredNotes]);

  const handleFinished = useCallback(() => {
    const finalScored = scoredRef.current;
    const score = calculateScore(currentSong!.id, finalScored);
    finishGame(score);
    onFinished();
  }, [currentSong, finishGame, onFinished]);

  const { start, pause, resume, stop } = useAudioPlayback(handleFinished);

  useGameClock();

  const isPlaying = gameState === 'playing';
  const { lastNote } = usePitchDetection(isPlaying);

  // Load MIDI and init scored notes when song changes
  useEffect(() => {
    if (!currentSong) return;

    setLoadError(null);
    let cancelled = false;

    async function load() {
      const url = `/midi/${currentSong!.midiFile}`;
      let buf: ArrayBuffer;

      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
        buf = await res.arrayBuffer();
      } catch (err) {
        if (!cancelled) setLoadError(`Could not load song file: ${String(err)}`);
        return;
      }

      let notes: NoteEvent[];
      try {
        notes = parseMidi(buf, currentSong!.trackIndex);
      } catch (err) {
        if (!cancelled) setLoadError(`Could not parse MIDI: ${String(err)}`);
        return;
      }

      if (cancelled) return;

      if (notes.length === 0) {
        setLoadError('Song has no notes.');
        return;
      }

      notesRef.current = notes;
      scoredRef.current = notes.map((n) => ({ expected: n, result: 'pending' as const }));
      updateScoredNotes(scoredRef.current);
      startCountdown();
    }

    load();

    return () => { cancelled = true; };
  }, [currentSong]);

  // Match incoming notes against scored notes
  useEffect(() => {
    if (!lastNote || gameState !== 'playing') return;

    const updated = scoredRef.current.map((sn) =>
      matchNote(sn, lastNote.note, elapsedSeconds)
    );
    const withMisses = markMissedNotes(updated, elapsedSeconds);
    scoredRef.current = withMisses;
    updateScoredNotes(withMisses);
  }, [lastNote, gameState, elapsedSeconds]);

  // Start audio when countdown finishes
  const onCountdownFinished = useCallback(async () => {
    startPlaying();
    await start(notesRef.current, 120);
  }, [start, startPlaying]);

  const handlePause = useCallback(() => {
    pauseGame();
    pause();
  }, [pauseGame, pause]);

  const handleResume = useCallback(() => {
    resumeGame();
    resume();
  }, [resumeGame, resume]);

  const handleQuit = useCallback(() => {
    stop();
    resetGame();
    onQuit();
  }, [stop, resetGame, onQuit]);

  // Keyboard shortcut: Space = pause/resume
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'playing') handlePause();
        else if (gameState === 'paused') handleResume();
      }
      if (e.code === 'Escape') handleQuit();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameState, handlePause, handleResume, handleQuit]);

  if (!currentSong) return null;

  // Error state
  if (loadError) {
    return (
      <div className="play-along-error">
        <p className="play-along-error__msg">{loadError}</p>
        <button className="btn btn--secondary" onClick={handleQuit}>Back</button>
      </div>
    );
  }

  // Loading state (MIDI not yet parsed)
  if (gameState === 'loading') {
    return (
      <div className="play-along-loading">
        <p>Loading {currentSong.title}…</p>
      </div>
    );
  }

  const expectedNote = scoredNotes.find(
    (sn) =>
      sn.result === 'pending' &&
      Math.abs(sn.expected.time - elapsedSeconds) < 0.15
  )?.expected.name ?? null;

  return (
    <div className="play-along">
      <header className="play-along__header">
        <span className="play-along__song-title">{currentSong.title}</span>
        <button className="btn btn--icon" onClick={handlePause} title="Pause (Space)">
          ⏸
        </button>
      </header>

      <StaffRenderer
        notes={notesRef.current}
        scoredNotes={scoredNotes}
        currentTimeSec={elapsedSeconds}
      />

      <VirtualKeyboard
        activeNote={lastNote?.note ?? null}
        expectedNote={expectedNote}
      />

      {gameState === 'countdown' && (
        <Countdown onFinished={onCountdownFinished} />
      )}

      {gameState === 'paused' && (
        <PauseOverlay onResume={handleResume} onQuit={handleQuit} />
      )}
    </div>
  );
}
