import { useCallback, useRef, useState } from 'react';
import * as Tone from 'tone';

let audioStarted = false;

/** Available synth presets for different timbres */
export type SynthPreset = 'synth' | 'am' | 'fm';

/** Human-readable names for synth presets */
export const SYNTH_PRESET_NAMES: Record<SynthPreset, { en: string; zh: string }> = {
  synth: { en: 'Basic Synth', zh: '基本合成器' },
  am: { en: 'AM Synth (Bell)', zh: 'AM合成器（钟声）' },
  fm: { en: 'FM Synth (Bright)', zh: 'FM合成器（明亮）' },
};

/**
 * Initializes Tone.js AudioContext on first user interaction.
 * Must be called from a user-triggered event (click, keydown, etc.)
 */
export async function initAudio(): Promise<void> {
  if (!audioStarted) {
    await Tone.start();
    audioStarted = true;
  }
}

/** Create a synth instance based on preset type */
function createSynthByPreset(
  preset: SynthPreset,
  volumeDb: number,
): Tone.Synth | Tone.AMSynth | Tone.FMSynth {
  let synth: Tone.Synth | Tone.AMSynth | Tone.FMSynth;
  switch (preset) {
    case 'am':
      synth = new Tone.AMSynth();
      break;
    case 'fm':
      synth = new Tone.FMSynth();
      break;
    default:
      synth = new Tone.Synth();
  }
  synth.toDestination();
  synth.volume.value = volumeDb;
  return synth;
}

export function useAudio() {
  const synthRef = useRef<Tone.Synth | Tone.AMSynth | Tone.FMSynth | null>(null);
  const polySynthRef = useRef<Tone.PolySynth | null>(null);
  const sequenceRef = useRef<Tone.Sequence | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0); // in dB, range -40 to 0
  const synthPresetRef = useRef<SynthPreset>('synth');
  const [synthPreset, setSynthPresetState] = useState<SynthPreset>('synth');

  const ensureSynth = useCallback(() => {
    if (!synthRef.current) {
      synthRef.current = createSynthByPreset(synthPresetRef.current, volume);
    }
    return synthRef.current;
  }, [volume]);

  /** Change synth preset — disposes the current synth so next play creates a new one */
  const setSynthPreset: (preset: SynthPreset) => void = useCallback(
    (preset: SynthPreset) => {
      if (synthPresetRef.current !== preset) {
        if (synthRef.current) {
          synthRef.current.dispose();
          synthRef.current = null;
        }
        synthPresetRef.current = preset;
        setSynthPresetState(preset);
      }
    },
    [],
  );

  const ensurePolySynth = useCallback(() => {
    if (!polySynthRef.current) {
      polySynthRef.current = new Tone.PolySynth(Tone.Synth).toDestination();
      polySynthRef.current.volume.value = volume;
    }
    return polySynthRef.current;
  }, [volume]);

  const playNote = useCallback(async (note: string, duration: string = '8n') => {
    await initAudio();
    const synth = ensureSynth();
    synth.triggerAttackRelease(note, duration);
  }, [ensureSynth]);

  const playChord = useCallback(async (notes: string[], duration: string = '4n') => {
    await initAudio();
    const poly = ensurePolySynth();
    poly.triggerAttackRelease(notes, duration);
  }, [ensurePolySynth]);

  const playScale = useCallback(async (notes: string[], noteDuration: string = '8n') => {
    await initAudio();

    // Stop any existing sequence
    if (sequenceRef.current) {
      sequenceRef.current.stop();
      sequenceRef.current.dispose();
      sequenceRef.current = null;
    }

    const synth = ensureSynth();
    setIsPlaying(true);

    const seq = new Tone.Sequence(
      (_time: number, note: string) => {
        synth.triggerAttackRelease(note, noteDuration);
      },
      notes,
      noteDuration,
    );

    sequenceRef.current = seq;

    seq.start(0);
    await Tone.getTransport().start();

    // Calculate total duration and stop after playing
    const noteSeconds = Tone.Time(noteDuration).toSeconds();
    const totalDuration = notes.length * noteSeconds;

    setTimeout(() => {
      seq.stop();
      Tone.getTransport().stop();
      seq.dispose();
      sequenceRef.current = null;
      setIsPlaying(false);
    }, totalDuration * 1000 + 200);
  }, [ensureSynth]);

  const playProgression = useCallback(async (chords: string[][], chordDuration: string = '4n') => {
    await initAudio();

    // Stop any existing sequence
    if (sequenceRef.current) {
      sequenceRef.current.stop();
      sequenceRef.current.dispose();
      sequenceRef.current = null;
    }

    const poly = ensurePolySynth();
    setIsPlaying(true);

    const seq = new Tone.Sequence(
      (_time: number, chord: string[]) => {
        poly.triggerAttackRelease(chord, chordDuration);
      },
      chords,
      chordDuration,
    );

    sequenceRef.current = seq;

    seq.start(0);
    await Tone.getTransport().start();

    const chordSeconds = Tone.Time(chordDuration).toSeconds();
    const totalDuration = chords.length * chordSeconds;

    setTimeout(() => {
      seq.stop();
      Tone.getTransport().stop();
      seq.dispose();
      sequenceRef.current = null;
      setIsPlaying(false);
    }, totalDuration * 1000 + 200);
  }, [ensurePolySynth]);

  const stop = useCallback(() => {
    if (sequenceRef.current) {
      sequenceRef.current.stop();
      Tone.getTransport().stop();
      sequenceRef.current.dispose();
      sequenceRef.current = null;
    }
    if (synthRef.current) {
      synthRef.current.triggerRelease();
    }
    if (polySynthRef.current) {
      polySynthRef.current.releaseAll();
    }
    setIsPlaying(false);
  }, []);

  const setVolume = useCallback((db: number) => {
    setVolumeState(db);
    if (synthRef.current) {
      synthRef.current.volume.value = db;
    }
    if (polySynthRef.current) {
      polySynthRef.current.volume.value = db;
    }
  }, []);

  return {
    playNote,
    playChord,
    playScale,
    playProgression,
    stop,
    isPlaying,
    volume,
    setVolume,
    initAudio,
    synthPreset,
    setSynthPreset,
  };
}

export default useAudio;
