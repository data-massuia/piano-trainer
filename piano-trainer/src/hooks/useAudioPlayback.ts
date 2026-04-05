import { useCallback, useRef } from 'react';
import * as Tone from 'tone';
import type { NoteEvent } from '../types/song';
import { useSettingsStore } from '../stores/settingsStore';

interface PlaybackControls {
  start: (notes: NoteEvent[], bpm: number) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  getElapsedSeconds: () => number;
}

export function useAudioPlayback(onFinished: () => void): PlaybackControls {
  const synthRef = useRef<Tone.Synth | null>(null);
  const scheduledEventsRef = useRef<number[]>([]);

  const clearScheduled = useCallback(() => {
    scheduledEventsRef.current.forEach((id) => Tone.getDraw().cancel(id));
    scheduledEventsRef.current = [];
    Tone.getTransport().cancel();
  }, []);

  const stop = useCallback(() => {
    clearScheduled();
    Tone.getTransport().stop();
    Tone.getTransport().position = 0;
    synthRef.current?.triggerRelease();
  }, [clearScheduled]);

  const start = useCallback(
    async (notes: NoteEvent[], bpm: number) => {
      await Tone.start();

      stop();

      if (!synthRef.current) {
        const volume = useSettingsStore.getState().volume;
        synthRef.current = new Tone.Synth({
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.02, decay: 0.1, sustain: 0.5, release: 0.5 },
        }).toDestination();
        synthRef.current.volume.value = Tone.gainToDb(volume);
      }

      const transport = Tone.getTransport();
      transport.bpm.value = bpm;

      notes.forEach((note) => {
        transport.schedule((time) => {
          synthRef.current?.triggerAttackRelease(note.name, note.duration, time);
        }, note.time);
      });

      // Fire onFinished after the last note ends
      if (notes.length > 0) {
        const last = notes[notes.length - 1];
        const endTime = last.time + last.duration + 0.5;
        transport.schedule(() => {
          onFinished();
        }, endTime);
      }

      transport.start();
    },
    [stop, onFinished]
  );

  const pause = useCallback(() => {
    Tone.getTransport().pause();
  }, []);

  const resume = useCallback(() => {
    Tone.getTransport().start();
  }, []);

  const getElapsedSeconds = useCallback(() => {
    return Tone.getTransport().seconds;
  }, []);

  return { start, pause, resume, stop, getElapsedSeconds };
}
