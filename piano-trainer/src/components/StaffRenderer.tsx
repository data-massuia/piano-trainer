import { useEffect, useRef } from "react";
import { Factory } from 'vexflow';
import type { NoteEvent, ScoredNote } from '../types/song';

interface Props {
  notes: NoteEvent[];
  scoredNotes: ScoredNote[];
  currentTimeSec: number;
  width?: number;
  height?: number;
}

const NOTES_PER_MEASURE = 4;
const MEASURE_WIDTH = 200;
const STAFF_TOP = 40;
const VISIBLE_MEASURES = 3;

/** Convert note name like "C4", "F#3" to VexFlow key format "c/4", "f#/3" */
function noteNameToVexKey(name: string): string {
  const match = name.match(/^([A-Ga-g][#b]?)(\d+)$/);
  if (!match) return 'c/4';
  const [, pitch, octave] = match;
  return `${pitch.toLowerCase()}/${octave}`;
}

/** Map note result to a color */
function resultColor(result: ScoredNote['result']): string {
  switch (result) {
    case 'hit':     return '#4ade80';
    case 'wrong':   return '#f87171';
    case 'miss':    return '#94a3b8';
    case 'pending': return '#ffffff';
    default:        return '#ffffff';
  }
}

function clearContainer(el: HTMLElement) {
  while (el.firstChild) {
    el.removeChild(el.firstChild);
  }
}

export function StaffRenderer({
  notes,
  scoredNotes,
  currentTimeSec,
  width = VISIBLE_MEASURES * MEASURE_WIDTH + 60,
  height = 160,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    clearContainer(container);

    if (notes.length === 0) return;

    // Determine which note is current
    const approxNoteIndex = notes.findIndex((n) => n.time > currentTimeSec);
    const currentNoteIdx = approxNoteIndex === -1 ? notes.length - 1 : approxNoteIndex;
    const startMeasure = Math.max(0, Math.floor(currentNoteIdx / NOTES_PER_MEASURE) - 1);

    const vf = new Factory({
      renderer: { elementId: container.id, width, height },
    });

    const score = vf.EasyScore();
    const system = vf.System({ width: width - 20, x: 10, y: STAFF_TOP });

    // Collect notes for visible measures
    const startNoteIdx = startMeasure * NOTES_PER_MEASURE;
    const endNoteIdx = Math.min(notes.length, startNoteIdx + VISIBLE_MEASURES * NOTES_PER_MEASURE);
    const visibleNotes = notes.slice(startNoteIdx, endNoteIdx);

    if (visibleNotes.length === 0) return;

    // Group into measures of NOTES_PER_MEASURE
    const measures: NoteEvent[][] = [];
    for (let i = 0; i < visibleNotes.length; i += NOTES_PER_MEASURE) {
      measures.push(visibleNotes.slice(i, i + NOTES_PER_MEASURE));
    }

    measures.forEach((measure) => {
      const noteStrings = measure.map((n) => {
        const key = noteNameToVexKey(n.name);
        return `${key}/q`;
      });

      try {
        const voice = score.voice(score.notes(noteStrings.join(', ')));
        system.addStave({ voices: [voice] }).addClef('treble').addTimeSignature('4/4');
      } catch {
        // skip malformed measures
      }
    });

    vf.draw();

    // Color notes by result
    const svgNoteHeads = container.querySelectorAll('.vf-notehead path, .vf-notehead use');
    svgNoteHeads.forEach((el, i) => {
      const noteIdx = startNoteIdx + i;
      if (noteIdx < scoredNotes.length) {
        (el as SVGElement).style.fill = resultColor(scoredNotes[noteIdx].result);
      }
    });

    return () => {
      clearContainer(container);
    };
  }, [notes, scoredNotes, currentTimeSec, width, height]);

  return (
    <div
      id="staff-renderer-container"
      ref={containerRef}
      className="staff-renderer"
      style={{ width, height, background: '#1e1e2e', borderRadius: 8 }}
    />
  );
}
