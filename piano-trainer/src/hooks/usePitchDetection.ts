import { useEffect, useRef, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen, type UnlistenFn } from '@tauri-apps/api/event';
import type { DetectedNote } from '../types/song';

interface PitchDetectionState {
  lastNote: DetectedNote | null;
  isListening: boolean;
  error: string | null;
}

export function usePitchDetection(enabled: boolean) {
  const [state, setState] = useState<PitchDetectionState>({
    lastNote: null,
    isListening: false,
    error: null,
  });

  const unlistenRef = useRef<UnlistenFn | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (state.isListening) {
        invoke('stop_listening').catch(() => {});
        setState((s) => ({ ...s, isListening: false }));
      }
      return;
    }

    let cancelled = false;

    async function start() {
      try {
        unlistenRef.current = await listen<{ note: string; confidence: number; timestamp: number }>(
          'note-detected',
          (event) => {
            if (cancelled) return;
            setState((s) => ({
              ...s,
              lastNote: {
                note: event.payload.note,
                confidence: event.payload.confidence,
                timestamp: event.payload.timestamp,
              },
            }));
          }
        );

        await invoke('start_listening');
        if (!cancelled) {
          setState((s) => ({ ...s, isListening: true, error: null }));
        }
      } catch (err) {
        if (!cancelled) {
          setState((s) => ({ ...s, error: String(err), isListening: false }));
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      unlistenRef.current?.();
      unlistenRef.current = null;
      invoke('stop_listening').catch(() => {});
      setState((s) => ({ ...s, isListening: false }));
    };
  }, [enabled]);

  return state;
}
