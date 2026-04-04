// Full 88-key piano keyboard (A0=MIDI 21 to C8=MIDI 108)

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
  idle:     { white: '#ffffff', black: '#1a1a1a' },
  hit:      { white: '#4ade80', black: '#16a34a' },
  wrong:    { white: '#f87171', black: '#dc2626' },
  expected: { white: '#93c5fd', black: '#3b82f6' },
};

interface Props {
  activeNote: string | null;
  expectedNote: string | null;
}

export function VirtualKeyboard({ activeNote, expectedNote }: Props) {
  const activeMidi = activeNote ? noteNameToMidi(activeNote) : null;
  const expectedMidi = expectedNote ? noteNameToMidi(expectedNote) : null;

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

  return (
    <div className="virtual-keyboard-wrap">
      <svg
        className="virtual-keyboard"
        width={TOTAL_WIDTH}
        height={WHITE_H}
        viewBox={`0 0 ${TOTAL_WIDTH} ${WHITE_H}`}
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
      </svg>
    </div>
  );
}
