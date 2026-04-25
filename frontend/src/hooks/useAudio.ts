import { useCallback, useRef, useState } from 'react';
import * as Tone from 'tone';

let audioStarted = false;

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

export function useAudio() {
  const synthRef = useRef<Tone.Synth | null>(null);
  const polySynthRef = useRef<Tone.PolySynth | null>(null);
  const sequenceRef = useRef<Tone.Sequence | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0); // in dB, range -40 to 0

  const ensureSynth = useCallback(() => {
    if (!synthRef.current) {
      synthRef.current = new Tone.Synth().toDestination();
      synthRef.current.volume.value = volume;
    }
    return synthRef.current;
  }, [volume]);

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
  };
}

export default useAudio;
