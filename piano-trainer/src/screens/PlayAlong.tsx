import { useCallback, useEffect, useRef, useState } from "react";
import { useGameStore } from '../stores/gameStore';
import { usePitchDetection } from '../hooks/usePitchDetection';
import { useAudioPlayback } from '../hooks/useAudioPlayback';
import { useGameClock } from '../hooks/useGameClock';
import { matchNote, markMissedNotes } from '../lib/noteMatching';
import { calculateScore } from '../lib/scoring';
import { parseMidiMultiTrack, parseMidiAllTracks } from '../lib/midiParser';
import { Countdown } from '../components/Countdown';
import { PauseOverlay } from '../components/PauseOverlay';
import { ScoreHUD } from '../components/ScoreHUD';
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
    playMode,
    waitingForNote,
    setWaitingForNote,
    showNoteNames,
    toggleNoteNames,
  } = useGameStore();

  const notesRef = useRef<NoteEvent[]>([]);
  const allNotesForAudioRef = useRef<NoteEvent[]>([]);
  const scoredRef = useRef<ScoredNote[]>([]);
  const nextPendingIdxRef = useRef<number>(0);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Keep scoredRef in sync and update nextPendingIdxRef
  useEffect(() => {
    scoredRef.current = scoredNotes;
    // Sync nextPendingIdxRef to the first note that hasn't been scored yet
    const firstPending = scoredNotes.findIndex((sn) => sn.result === 'pending');
    nextPendingIdxRef.current = firstPending === -1 ? scoredNotes.length : firstPending;
  }, [scoredNotes]);

  const handleFinished = useCallback(() => {
    const finalScored = scoredRef.current;
    const score = calculateScore(currentSong!.id, finalScored);
    finishGame(score);
    onFinished();
  }, [currentSong, finishGame, onFinished]);

  const { start, pause, resume, stop, muted, toggleMute } = useAudioPlayback(handleFinished);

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
        const handMode = useGameStore.getState().handMode;
        const rightTrack = currentSong!.rightHandTrack ?? currentSong!.trackIndex;
        const leftTrack = currentSong!.leftHandTrack ?? null;
        notes = parseMidiMultiTrack(buf, rightTrack, leftTrack, handMode);
        allNotesForAudioRef.current = parseMidiAllTracks(buf, rightTrack, leftTrack);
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

  // Watch elapsed time to trigger wait-for-note in practice mode
  useEffect(() => {
    if (playMode !== 'practice' || gameState !== 'playing') return;

    const idx = nextPendingIdxRef.current;
    const notes = notesRef.current;
    if (idx >= notes.length) return;

    const nextNote = notes[idx];
    // If we've reached or passed the note's timestamp and still haven't frozen, freeze now
    if (elapsedSeconds >= nextNote.time && !waitingForNote) {
      setWaitingForNote(true);
      pause();
    }
  }, [elapsedSeconds, playMode, gameState, waitingForNote, setWaitingForNote, pause]);

  // Match incoming notes against scored notes
  useEffect(() => {
    if (!lastNote || gameState !== 'playing') return;

    if (playMode === 'practice') {
      const idx = nextPendingIdxRef.current;
      const notes = notesRef.current;
      if (idx >= notes.length) return;

      const nextNote = notes[idx];
      const timeUntilNote = nextNote.time - elapsedSeconds;

      if (waitingForNote) {
        // Clock is frozen — only unfreeze when the correct note is played
        const isHit = nextNote.name === lastNote.note;
        if (!isHit) return; // wrong note: keep waiting, don't score yet
        const updated = scoredRef.current.map((sn, i) => {
          if (i !== idx) return sn;
          return { ...sn, result: 'hit' as ScoredNote['result'] };
        });
        scoredRef.current = updated;
        updateScoredNotes(updated);
        setWaitingForNote(false);
        resume();
        // nextPendingIdxRef will advance via the scoredNotes sync useEffect above
      } else if (timeUntilNote > 0 && timeUntilNote <= 0.4) {
        // Early tolerance: correct note played within 400ms before it's due
        if (nextNote.name === lastNote.note) {
          const updated = scoredRef.current.map((sn, i) => {
            if (i !== idx) return sn;
            return { ...sn, result: 'hit' as ScoredNote['result'] };
          });
          scoredRef.current = updated;
          updateScoredNotes(updated);
          // Don't freeze — let clock continue naturally
        }
      }
      return;
    }

    // Continuous mode: existing logic unchanged
    const updated = scoredRef.current.map((sn) =>
      matchNote(sn, lastNote.note, elapsedSeconds)
    );
    const withMisses = markMissedNotes(updated, elapsedSeconds);
    scoredRef.current = withMisses;
    updateScoredNotes(withMisses);
  }, [lastNote, gameState, elapsedSeconds, playMode, waitingForNote, setWaitingForNote, updateScoredNotes, resume]);

  // Start audio when countdown finishes
  const onCountdownFinished = useCallback(async () => {
    startPlaying();
    await start(allNotesForAudioRef.current, currentSong?.bpm ?? 120);
  }, [start, startPlaying, currentSong]);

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

  const nextPending = scoredNotes.find(
    (sn) =>
      sn.result === 'pending' &&
      Math.abs(sn.expected.time - elapsedSeconds) < 0.15
  );
  const expectedNote = nextPending?.expected.name ?? null;
  const expectedHand = nextPending?.expected.hand ?? null;

  return (
    <div className="play-along">
      <header className="play-along__header">
        <span className="play-along__song-title">{currentSong.title}</span>
        <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          <button
            className="btn btn--icon"
            onClick={toggleNoteNames}
            title={showNoteNames ? 'Hide note names' : 'Show note names'}
            style={{ opacity: showNoteNames ? 1 : 0.4 }}
          >
            A♪
          </button>
          <button
            className="btn btn--icon"
            onClick={toggleMute}
            title={muted ? 'Unmute song' : 'Mute song'}
            style={{ opacity: muted ? 0.4 : 1 }}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button className="btn btn--icon" onClick={handlePause} title="Pause (Space)">
            ⏸
          </button>
        </div>
      </header>

      {gameState === 'playing' && (
        <ScoreHUD scoredNotes={scoredNotes} />
      )}

      <StaffRenderer
        notes={notesRef.current}
        scoredNotes={scoredNotes}
        currentTimeSec={elapsedSeconds}
        waitingNoteIndex={waitingForNote ? nextPendingIdxRef.current : null}
        showNoteNames={showNoteNames}
        bpm={currentSong?.bpm ?? 120}
      />

      <VirtualKeyboard
        activeNote={lastNote?.note ?? null}
        expectedNote={expectedNote}
        expectedHand={expectedHand}
        waitingForNote={waitingForNote}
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
