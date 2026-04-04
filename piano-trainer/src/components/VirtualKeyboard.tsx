
// One octave starting at C4 (MIDI 60) through B4 (MIDI 71)
const WHITE_KEYS = [
  { midi: 60, name: 'C4' },
  { midi: 62, name: 'D4' },
  { midi: 64, name: 'E4' },
  { midi: 65, name: 'F4' },
  { midi: 67, name: 'G4' },
  { midi: 69, name: 'A4' },
  { midi: 71, name: 'B4' },
];

const BLACK_KEYS = [
  { midi: 61, name: 'C#4', whiteIndex: 0 },
  { midi: 63, name: 'D#4', whiteIndex: 1 },
  { midi: 66, name: 'F#4', whiteIndex: 3 },
  { midi: 68, name: 'G#4', whiteIndex: 4 },
  { midi: 70, name: 'A#4', whiteIndex: 5 },
];

const WHITE_KEY_WIDTH = 40;
const WHITE_KEY_HEIGHT = 120;
const BLACK_KEY_WIDTH = 26;
const BLACK_KEY_HEIGHT = 75;

type KeyState = 'idle' | 'hit' | 'wrong' | 'expected';

interface Props {
  activeNote: string | null;   // currently detected note name
  expectedNote: string | null; // note the song expects right now
}

function getKeyState(noteName: string, activeNote: string | null, expectedNote: string | null): KeyState {
  const isExpected = noteName === expectedNote;
  const isActive = noteName === activeNote;

  if (isActive && isExpected) return 'hit';
  if (isActive && !isExpected) return 'wrong';
  if (!isActive && isExpected) return 'expected';
  return 'idle';
}

const STATE_COLORS: Record<KeyState, { white: string; black: string }> = {
  idle:     { white: '#ffffff', black: '#1a1a1a' },
  hit:      { white: '#4ade80', black: '#16a34a' },
  wrong:    { white: '#f87171', black: '#dc2626' },
  expected: { white: '#93c5fd', black: '#3b82f6' },
};

export function VirtualKeyboard({ activeNote, expectedNote }: Props) {
  const totalWidth = WHITE_KEYS.length * WHITE_KEY_WIDTH;

  return (
    <svg
      className="virtual-keyboard"
      width={totalWidth}
      height={WHITE_KEY_HEIGHT}
      viewBox={`0 0 ${totalWidth} ${WHITE_KEY_HEIGHT}`}
    >
      {/* White keys */}
      {WHITE_KEYS.map((key, i) => {
        const state = getKeyState(key.name, activeNote, expectedNote);
        return (
          <rect
            key={key.midi}
            x={i * WHITE_KEY_WIDTH}
            y={0}
            width={WHITE_KEY_WIDTH - 2}
            height={WHITE_KEY_HEIGHT}
            rx={3}
            fill={STATE_COLORS[state].white}
            stroke="#888"
            strokeWidth={1}
          />
        );
      })}

      {/* Black keys */}
      {BLACK_KEYS.map((key) => {
        const state = getKeyState(key.name, activeNote, expectedNote);
        const x = key.whiteIndex * WHITE_KEY_WIDTH + WHITE_KEY_WIDTH - BLACK_KEY_WIDTH / 2 - 1;
        return (
          <rect
            key={key.midi}
            x={x}
            y={0}
            width={BLACK_KEY_WIDTH}
            height={BLACK_KEY_HEIGHT}
            rx={3}
            fill={STATE_COLORS[state].black}
            stroke="#000"
            strokeWidth={1}
          />
        );
      })}
    </svg>
  );
}
