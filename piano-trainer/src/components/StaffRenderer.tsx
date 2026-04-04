import { useEffect, useRef } from "react";
import { Renderer, Stave, StaveNote, Voice, Formatter, Accidental } from 'vexflow';
import type { NoteEvent, ScoredNote } from '../types/song';

interface Props {
  notes: NoteEvent[];
  scoredNotes: ScoredNote[];
  currentTimeSec: number;
  width?: number;
  height?: number;
}

const NOTES_PER_MEASURE = 4;
const VISIBLE_MEASURES = 3;
const STAVE_WIDTH = 200;
const STAVE_X = 10;
const STAVE_Y = 20;

function resultColor(result: ScoredNote['result']): string {
  switch (result) {
    case 'hit':     return '#4ade80';
    case 'wrong':   return '#f87171';
    case 'miss':    return '#94a3b8';
    default:        return '#ffffff';
  }
}

/** Convert note name like "C4", "F#3" to VexFlow key "c/4", "f#/3" */
function toVexKey(name: string): string {
  const m = name.match(/^([A-Ga-g][#b]?)(\d+)$/);
  if (!m) return 'c/4';
  return `${m[1].toLowerCase()}/${m[2]}`;
}

function clearEl(el: HTMLElement) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

export function StaffRenderer({
  notes,
  scoredNotes,
  currentTimeSec,
  width = VISIBLE_MEASURES * STAVE_WIDTH + STAVE_X * 2,
  height = 140,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || notes.length === 0) return;

    clearEl(container);

    try {
      const renderer = new Renderer(container, Renderer.Backends.SVG);
      renderer.resize(width, height);
      const ctx = renderer.getContext();
      ctx.setFillStyle('#ffffff');
      ctx.setStrokeStyle('#ffffff');

      // Which note are we on?
      const curIdx = notes.findIndex(n => n.time > currentTimeSec);
      const currentNoteIdx = curIdx === -1 ? notes.length - 1 : curIdx;
      const startMeasure = Math.max(0, Math.floor(currentNoteIdx / NOTES_PER_MEASURE) - 1);
      const startNoteIdx = startMeasure * NOTES_PER_MEASURE;

      let xOffset = STAVE_X;
      for (let m = 0; m < VISIBLE_MEASURES; m++) {
        const sliceStart = startNoteIdx + m * NOTES_PER_MEASURE;
        const sliceEnd = sliceStart + NOTES_PER_MEASURE;
        const measureNotes = notes.slice(sliceStart, sliceEnd);
        if (measureNotes.length === 0) break;

        // Pad to 4 notes with rests if needed
        while (measureNotes.length < NOTES_PER_MEASURE) {
          measureNotes.push({ ...measureNotes[measureNotes.length - 1], midi: -1, name: 'r' });
        }

        const stave = new Stave(xOffset, STAVE_Y, STAVE_WIDTH);
        if (m === 0) stave.addClef('treble').addTimeSignature('4/4');
        stave.setContext(ctx).draw();

        const vfNotes = measureNotes.map((n, i) => {
          const globalIdx = sliceStart + i;
          const color = globalIdx < scoredNotes.length ? resultColor(scoredNotes[globalIdx].result) : '#ffffff';

          if (n.name === 'r') {
            const rest = new StaveNote({ keys: ['b/4'], duration: 'qr' });
            rest.setStyle({ fillStyle: '#555', strokeStyle: '#555' });
            return rest;
          }

          const key = toVexKey(n.name);
          const sn = new StaveNote({ keys: [key], duration: 'q' });
          sn.setStyle({ fillStyle: color, strokeStyle: color });

          // Add accidental if needed
          if (key.includes('#')) sn.addModifier(new Accidental('#'), 0);
          else if (key.includes('b')) sn.addModifier(new Accidental('b'), 0);

          return sn;
        });

        const voice = new Voice({ numBeats: 4, beatValue: 4 }).setStrict(false);
        voice.addTickables(vfNotes);
        new Formatter().joinVoices([voice]).format([voice], STAVE_WIDTH - 40);
        voice.draw(ctx, stave);

        xOffset += STAVE_WIDTH;
      }
    } catch (err) {
      console.error('StaffRenderer error:', err);
    }

    return () => { clearEl(container); };
  }, [notes, scoredNotes, currentTimeSec, width, height]);

  return (
    <div
      ref={containerRef}
      className="staff-renderer"
      style={{ width, height, background: '#1e1e2e', borderRadius: 8, overflow: 'hidden' }}
    />
  );
}
