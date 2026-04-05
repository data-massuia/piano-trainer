import { useEffect, useRef } from "react";
import type { NoteEvent, ScoredNote, Hand, NoteResult } from '../types/song';

interface Props {
  notes: NoteEvent[];
  scoredNotes: ScoredNote[];
  currentTimeSec: number;
  waitingNoteIndex?: number | null;
  showNoteNames?: boolean;
  bpm?: number;
  width?: number;
  height?: number;
}

// Layout constants
const LINE_SPACING = 13;       // pixels between staff lines
const PIXELS_PER_SEC = 130;    // scroll speed
const PLAYHEAD_X = 160;        // fixed x of the "now" line
const NOTE_RX = 8;             // note head x-radius
const NOTE_RY = 6;             // note head y-radius
const CLEF_AREA = 48;          // left margin reserved for clef

// Chromatic semitone → diatonic position within octave (C=0 … B=6)
const CHROMATIC_TO_DIATONIC = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const BLACK_SEMITONES = new Set([1, 3, 6, 8, 10]);

// E4 absolute diatonic step (reference = bottom staff line in treble clef)
const E4_DIATONIC = 4 * 7 + 2; // octave 4 × 7 + diatonic(E)=2  →  30

function midiToDiatonicStep(midi: number): number {
  const octave = Math.floor(midi / 12) - 1;
  return octave * 7 + CHROMATIC_TO_DIATONIC[midi % 12] - E4_DIATONIC;
}

function noteColor(result: NoteResult, hand: Hand): string {
  switch (result) {
    case 'hit':     return '#30d158';
    case 'wrong':   return '#ff453a';
    case 'miss':    return '#48484a';
    default:        return hand === 'right' ? '#64d2ff' : '#ff9f0a';
  }
}

export function StaffRenderer({
  notes,
  scoredNotes,
  currentTimeSec,
  waitingNoteIndex = null,
  showNoteNames = true,
  bpm = 120,
  width = 640,
  height = 160,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Refs that the RAF loop reads so it never captures stale closures
  const timeRef = useRef(currentTimeSec);
  const notesRef = useRef(notes);
  const scoredRef = useRef(scoredNotes);
  const waitingNoteRef = useRef(waitingNoteIndex);
  const showNoteNamesRef = useRef(showNoteNames);
  const bpmRef = useRef(bpm);

  useEffect(() => { timeRef.current = currentTimeSec; }, [currentTimeSec]);
  useEffect(() => { notesRef.current = notes; }, [notes]);
  useEffect(() => { scoredRef.current = scoredNotes; }, [scoredNotes]);
  useEffect(() => { waitingNoteRef.current = waitingNoteIndex; }, [waitingNoteIndex]);
  useEffect(() => { showNoteNamesRef.current = showNoteNames; }, [showNoteNames]);
  useEffect(() => { bpmRef.current = bpm; }, [bpm]);

  // Start the RAF render loop once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    // Staff geometry — computed once from fixed dimensions
    const staffTop = height / 2 - LINE_SPACING * 2 - 4;
    const bottomLineY = staffTop + LINE_SPACING * 4; // E4 reference line

    function noteY(midi: number): number {
      const step = midiToDiatonicStep(midi);
      return bottomLineY - step * (LINE_SPACING / 2);
    }

    function drawLedgerLines(x: number, midi: number, color: string) {
      const step = midiToDiatonicStep(midi);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      // Lines below staff (C4 = step –2, B3 = step –3, …)
      if (step <= -2) {
        for (let s = -2; s >= Math.floor(step / 2) * 2; s -= 2) {
          const y = bottomLineY - s * (LINE_SPACING / 2);
          ctx.beginPath();
          ctx.moveTo(x - NOTE_RX - 3, y);
          ctx.lineTo(x + NOTE_RX + 3, y);
          ctx.stroke();
        }
      }
      // Lines above staff (G5 = step 10, A5 = step 11, …)
      if (step >= 10) {
        for (let s = 10; s <= Math.ceil(step / 2) * 2; s += 2) {
          const y = bottomLineY - s * (LINE_SPACING / 2);
          ctx.beginPath();
          ctx.moveTo(x - NOTE_RX - 3, y);
          ctx.lineTo(x + NOTE_RX + 3, y);
          ctx.stroke();
        }
      }
    }

    let rafId: number;

    function draw() {
      const t = timeRef.current;
      const allNotes = notesRef.current;
      const scored = scoredRef.current;
      const waitingIdx = waitingNoteRef.current;
      const showNames = showNoteNamesRef.current;
      const currentBpm = bpmRef.current;

      // ── Background ────────────────────────────────────────────────
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // ── Beat lines ────────────────────────────────────────────────
      {
        const beatIntervalSec = 60 / currentBpm;
        // Time at the left edge of the canvas
        const leftEdgeTimeSec = t - PLAYHEAD_X / PIXELS_PER_SEC;
        // First beat time that falls after the left edge
        const firstBeatTime = Math.ceil(leftEdgeTimeSec / beatIntervalSec) * beatIntervalSec;
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        for (
          let beatTime = firstBeatTime;
          beatTime <= t + (width - PLAYHEAD_X) / PIXELS_PER_SEC;
          beatTime += beatIntervalSec
        ) {
          const bx = PLAYHEAD_X + (beatTime - t) * PIXELS_PER_SEC;
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx, height);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // ── Staff lines ───────────────────────────────────────────────
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = staffTop + i * LINE_SPACING + 0.5;
        ctx.beginPath();
        ctx.moveTo(CLEF_AREA, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // ── Treble clef ───────────────────────────────────────────────
      ctx.fillStyle = 'rgba(235,235,245,0.5)';
      ctx.font = `${LINE_SPACING * 5.2}px serif`;
      ctx.textBaseline = 'alphabetic';
      ctx.fillText('𝄞', 6, bottomLineY + LINE_SPACING * 0.3);

      // ── Playhead line ─────────────────────────────────────────────
      ctx.strokeStyle = 'rgba(10, 132, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(PLAYHEAD_X, staffTop - 12);
      ctx.lineTo(PLAYHEAD_X, bottomLineY + 12);
      ctx.stroke();

      // Playhead glow
      ctx.strokeStyle = 'rgba(10, 132, 255, 0.2)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(PLAYHEAD_X, staffTop - 12);
      ctx.lineTo(PLAYHEAD_X, bottomLineY + 12);
      ctx.stroke();

      // ── Notes ─────────────────────────────────────────────────────
      allNotes.forEach((note, i) => {
        const x = PLAYHEAD_X + (note.time - t) * PIXELS_PER_SEC;
        if (x < CLEF_AREA - NOTE_RX - 20 || x > width + NOTE_RX + 20) return;

        const y = noteY(note.midi);
        const result = scored[i]?.result ?? 'pending';
        const color = noteColor(result, note.hand);
        const isSharp = BLACK_SEMITONES.has(note.midi % 12);

        // Ledger lines
        drawLedgerLines(x, note.midi, 'rgba(255,255,255,0.2)');

        // Sharp symbol
        if (isSharp) {
          ctx.fillStyle = color;
          ctx.font = `bold ${LINE_SPACING + 2}px sans-serif`;
          ctx.textBaseline = 'middle';
          ctx.fillText('♯', x - NOTE_RX - 12, y);
        }

        // Note head
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x, y, NOTE_RX, NOTE_RY, -0.25, 0, Math.PI * 2);
        ctx.fill();

        // Stem
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (y >= staffTop + LINE_SPACING * 2) {
          // Stem up (from right side of note)
          ctx.moveTo(x + NOTE_RX - 1, y - 2);
          ctx.lineTo(x + NOTE_RX - 1, y - LINE_SPACING * 3.5);
        } else {
          // Stem down (from left side of note)
          ctx.moveTo(x - NOTE_RX + 1, y + 2);
          ctx.lineTo(x - NOTE_RX + 1, y + LINE_SPACING * 3.5);
        }
        ctx.stroke();

        // Note name label below the note head (toggle)
        if (showNames) {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.font = '9px monospace';
          ctx.fillText(note.name, x, y + NOTE_RY + 2);
        }

        // Highlight ring when note is at playhead (within 100ms)
        if (Math.abs(note.time - t) < 0.1) {
          ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(x, y, NOTE_RX + 4, NOTE_RY + 4, -0.25, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Pulsing ring when this note is the one being waited on (practice mode)
        if (waitingIdx !== null && i === waitingIdx) {
          const handColor = note.hand === 'right' ? 'rgba(100, 210, 255,' : 'rgba(255, 159, 10,';
          const pulse = Math.sin(performance.now() / 200) * 0.5 + 0.5;
          const alpha = 0.5 + pulse * 0.5;
          ctx.strokeStyle = `${handColor} ${alpha})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(x, y, NOTE_RX + 8, NOTE_RY + 8, -0.25, 0, Math.PI * 2);
          ctx.stroke();

          // Large note name label above the note head
          const labelY = y - 30;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // Hint text above the label with hand indicator
          const handLabel = note.hand === 'right' ? 'RH' : 'LH';
          ctx.fillStyle = 'rgba(235,235,245,0.5)';
          ctx.font = '11px sans-serif';
          ctx.fillText(`▼ Play this note (${handLabel})`, x, labelY - 14);

          // Bold note name in hand color
          ctx.fillStyle = note.hand === 'right' ? '#64d2ff' : '#ff9f0a';
          ctx.font = 'bold 18px sans-serif';
          ctx.fillText(note.name, x, labelY);
        }
      });

      rafId = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [width, height]); // re-init only if canvas size changes

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="staff-renderer"
      style={{ borderRadius: 8, display: 'block' }}
    />
  );
}
