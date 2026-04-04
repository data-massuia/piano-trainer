import { useCallback, useEffect, useRef } from "react";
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

    async function load() {
      const url = `/midi/${currentSong!.midiFile}`;
      const res = await fetch(url);
      const buf = await res.arrayBuffer();
      const notes = parseMidi(buf, currentSong!.trackIndex);
      notesRef.current = notes;
      scoredRef.current = notes.map((n) => ({ expected: n, result: 'pending' as const }));
      updateScoredNotes(scoredRef.current);
      startCountdown();
    }

    load().catch(console.error);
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
    const bpm = 120; // default; could use getMidiTempo from parsed MIDI
    startPlaying();
    await start(notesRef.current, bpm);
  }, [start, startPlaying]);

  // Pause/resume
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
