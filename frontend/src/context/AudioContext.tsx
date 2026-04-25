import { createContext, useContext, type ReactNode } from 'react';
import { useAudio, type SynthPreset } from '../hooks/useAudio';

export interface AudioContextValue {
  playNote: (note: string, duration?: string) => Promise<void>;
  playChord: (notes: string[], duration?: string) => Promise<void>;
  playScale: (notes: string[], noteDuration?: string) => Promise<void>;
  playProgression: (chords: string[][], chordDuration?: string) => Promise<void>;
  stop: () => void;
  isPlaying: boolean;
  volume: number;
  setVolume: (db: number) => void;
  initAudio: () => Promise<void>;
  synthPreset: SynthPreset;
  setSynthPreset: (preset: SynthPreset) => void;
}

const AudioCtx = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const audio = useAudio();
  return <AudioCtx.Provider value={audio}>{children}</AudioCtx.Provider>;
}

/**
 * Access the shared audio instance from any component.
 * Must be used within an AudioProvider.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useSharedAudio(): AudioContextValue {
  const ctx = useContext(AudioCtx);
  if (!ctx) {
    throw new Error('useSharedAudio must be used within an AudioProvider');
  }
  return ctx;
}

export default AudioCtx;
