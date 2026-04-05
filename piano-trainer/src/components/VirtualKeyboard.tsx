// Full 88-key piano keyboard (A0=MIDI 21 to C8=MIDI 108)
import { useEffect, useRef } from 'react';
import type { Hand } from '../types/song';

const WHITE_W = 12;
const WHITE_H = 72;
const BLACK_W = 8;
const BLACK_H = 46;

interface KeyDef {
  midi: number;
  isBlack: boolean;
  x: number;
}

function buildKeys(): KeyDef[] {
  const BLACK_SEMITONES = new Set([1, 3, 6, 8, 10]);
  const keys: KeyDef[] = [];
  let whiteIdx = 0;
  for (let midi = 21; midi <= 108; midi++) {
    const isBlack = BLACK_SEMITONES.has(midi % 12);
    if (isBlack) {
      keys.push({ midi, isBlack: true, x: whiteIdx * WHITE_W - BLACK_W / 2 });
    } else {
      keys.push({ midi, isBlack: false, x: whiteIdx * WHITE_W });
      whiteIdx++;
    }
  }
  return keys;
}

const KEYS = buildKeys();
const TOTAL_WIDTH = 52 * WHITE_W; // 624px

type KeyState = 'idle' | 'hit' | 'wrong' | 'expected';

function noteNameToMidi(name: string): number | null {
  const NOTE_MAP: Record<string, number> = {
    C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5,
    'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11,
  };
  const m = name.match(/^([A-G][#b]?)(\d+)$/);
  if (!m) return null;
  const octave = parseInt(m[2], 10);
  const base = NOTE_MAP[m[1]];
  if (base === undefined) return null;
  return (octave + 1) * 12 + base;
}

const STATE_COLOR: Record<KeyState, { white: string; black: string }> = {
  idle:     { white: '#ffffff', black: '#1c1c1e' },
  hit:      { white: '#30d158', black: '#248a3d' },
  wrong:    { white: '#ff453a', black: '#c0392b' },
  expected: { white: '#0a84ff', black: '#0060df' },
};

interface Props {
  activeNote: string | null;
  expectedNote: string | null;
  expectedHand?: Hand | null;
  waitingForNote?: boolean;
}

function parseNoteName(note: string): string {
  const m = note.match(/^([A-G][#b]?)(\d+)$/);
  if (!m) return note;
  return m[1] + m[2];
}

export function VirtualKeyboard({ activeNote, expectedNote, expectedHand = null, waitingForNote = false }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const activeMidi = activeNote ? noteNameToMidi(activeNote) : null;
  const expectedMidi = expectedNote ? noteNameToMidi(expectedNote) : null;

  // Auto-scroll to center the expected key
  useEffect(() => {
    if (!expectedNote || !wrapperRef.current) return;
    const midi = noteNameToMidi(expectedNote);
    if (midi === null) return;
    const key = KEYS.find(k => k.midi === midi);
    if (!key) return;
    const keyCenter = key.isBlack ? key.x + BLACK_W / 2 : key.x + WHITE_W / 2;
    const wrapperWidth = wrapperRef.current.clientWidth;
    wrapperRef.current.scrollTo({ left: keyCenter - wrapperWidth / 2, behavior: 'smooth' });
  }, [expectedNote]);

  function getState(midi: number): KeyState {
    const isActive = midi === activeMidi;
    const isExpected = midi === expectedMidi;
    if (isActive && isExpected) return 'hit';
    if (isActive) return 'wrong';
    if (isExpected) return 'expected';
    return 'idle';
  }

  const whiteKeys = KEYS.filter(k => !k.isBlack);
  const blackKeys = KEYS.filter(k => k.isBlack);

  // Find the expected key for glow overlay and label
  const expectedKey = expectedMidi !== null ? KEYS.find(k => k.midi === expectedMidi) : undefined;
  const expectedLabel = expectedNote ? parseNoteName(expectedNote) : '';

  const arrowOffset = waitingForNote ? 20 : 0;
  const glowColor = expectedHand === 'left' ? '#ff9f0a' : '#64d2ff';

  return (
    <div className="virtual-keyboard-wrap" ref={wrapperRef}>
      <svg
        className="virtual-keyboard"
        width={TOTAL_WIDTH}
        height={WHITE_H + arrowOffset}
        viewBox={`0 ${-arrowOffset} ${TOTAL_WIDTH} ${WHITE_H + arrowOffset}`}
      >
        {/* White keys first (render below black) */}
        {whiteKeys.map(key => {
          const state = getState(key.midi);
          const colors = STATE_COLOR[state];
          return (
            <rect
              key={key.midi}
              x={key.x + 0.5}
              y={0.5}
              width={WHITE_W - 1}
              height={WHITE_H - 1}
              rx={2}
              fill={colors.white}
              stroke="#555"
              strokeWidth={0.5}
            />
          );
        })}

        {/* Black keys on top */}
        {blackKeys.map(key => {
          const state = getState(key.midi);
          const colors = STATE_COLOR[state];
          return (
            <rect
              key={key.midi}
              x={key.x}
              y={0}
              width={BLACK_W}
              height={BLACK_H}
              rx={2}
              fill={colors.black}
            />
          );
        })}

        {/* Bouncing arrow above expected key in practice mode */}
        {waitingForNote && expectedKey && (
          <text
            className="key-bounce-arrow"
            x={expectedKey.isBlack ? expectedKey.x + BLACK_W / 2 : expectedKey.x + WHITE_W / 2}
            y={-8}
            textAnchor="middle"
          >
            ▼
          </text>
        )}

        {/* Pulsing glow overlay + note label on expected key */}
        {expectedKey && (
          <g className="key-expected-glow">
            {expectedKey.isBlack ? (
              <>
                <rect
                  x={expectedKey.x}
                  y={0}
                  width={BLACK_W}
                  height={BLACK_H}
                  rx={2}
                  fill={glowColor}
                />
                <text
                  x={expectedKey.x + BLACK_W / 2}
                  y={BLACK_H / 2 + 3}
                  textAnchor="middle"
                  fontSize={7}
                  fontWeight="bold"
                  fill="#000000"
                  style={{ pointerEvents: 'none' }}
                >
                  {expectedLabel}
                </text>
              </>
            ) : (
              <>
                <rect
                  x={expectedKey.x + 0.5}
                  y={0.5}
                  width={WHITE_W - 1}
                  height={WHITE_H - 1}
                  rx={2}
                  fill={glowColor}
                />
                <text
                  x={expectedKey.x + WHITE_W / 2}
                  y={WHITE_H - 8}
                  textAnchor="middle"
                  fontSize={8}
                  fontWeight="bold"
                  fill="#000000"
                  style={{ pointerEvents: 'none' }}
                >
                  {expectedLabel}
                </text>
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
