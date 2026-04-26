import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { initAudio } from '../hooks/useAudio';
import { useSharedAudio } from '../context/AudioContext';
import { useProgress } from '../hooks/useProgress';
import * as Tone from 'tone';

// ─── Types ───────────────────────────────────────────────────────────────────

interface DrumPattern {
  name: string;
  nameKey: string;
  category: string;
  bpm: number;
  kick: number[];
  snare: number[];
  hihat: number[];
  crash: number[];
  toms: number[];
}

interface ScorePart {
  id: number;
  name: string;
  instrument: string;
  notes: Array<{ note: string; octave: number; duration: string }>;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const CHROMATIC = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const GUITAR_TUNING = ['E', 'A', 'D', 'G', 'B', 'E']; // strings 6→1
const GUITAR_TUNING_OCTAVES = [2, 2, 3, 3, 3, 4];
const BASS_TUNING = ['E', 'A', 'D', 'G'];
const BASS_TUNING_OCTAVES = [1, 1, 2, 2];
const UKULELE_TUNING = ['G', 'C', 'E', 'A'];
const UKULELE_TUNING_OCTAVES = [4, 4, 4, 4];

const DURATION_BEATS: Record<string, number> = {
  '1n': 4, '2n': 2, '4n': 1, '8n': 0.5, '16n': 0.25,
  '2n.': 3, '4n.': 1.5, '8t': 1 / 3, r: 1,
};

const CHORD_SHAPES: Record<string, Record<string, number[][]>> = {
  guitar: {
    major: [[0, 0], [1, 2], [2, 2], [3, 1], [4, 0], [5, 0]],
    minor: [[0, 0], [1, 2], [2, 2], [3, 0], [4, 0], [5, 0]],
    diminished: [[0, 0], [1, 1], [2, 2], [3, 3], [4, -1], [5, -1]],
    augmented: [[0, 0], [1, 3], [2, 2], [3, 1], [4, -1], [5, -1]],
    'dominant 7th': [[0, 0], [1, 2], [2, 0], [3, 1], [4, 0], [5, 0]],
    'major 7th': [[0, 0], [1, 2], [2, 1], [3, 1], [4, 0], [5, 0]],
    'minor 7th': [[0, 0], [1, 2], [2, 0], [3, 0], [4, 0], [5, 0]],
  },
  bass: {
    major: [[0, 0], [1, 2], [2, 2], [3, -1]],
    minor: [[0, 0], [1, 2], [2, 2], [3, 0]],
    'dominant 7th': [[0, 0], [1, 2], [2, 0], [3, -1]],
  },
  ukulele: {
    major: [[0, 0], [1, 0], [2, 0], [3, 0]],
    minor: [[0, 0], [1, 0], [2, 0], [3, 0]],
  },
};

const SCALE_PATTERNS: Record<string, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  'pentatonic major': [0, 2, 4, 7, 9],
  'pentatonic minor': [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
};

const SCORE_INSTRUMENTS = ['piano', 'guitar', 'bass', 'strings', 'synth', 'drums'];

// ─── Drum Pattern Data (60+ presets) ─────────────────────────────────────────

function generateDrumPatterns(): DrumPattern[] {
  const patterns: DrumPattern[] = [];

  // Helper: create a 16-step pattern from positions
  const p = (positions: number[]): number[] => {
    const arr = new Array(16).fill(0);
    positions.forEach((pos) => { if (pos >= 0 && pos < 16) arr[pos] = 1; });
    return arr;
  };

  // ── Rock ──
  patterns.push({ name: 'Rock Basic', nameKey: 'rockBasic', category: 'catRock', bpm: 120, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Rock Driving', nameKey: 'rockDriving', category: 'catRock', bpm: 130, kick: p([0, 3, 8, 11]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Rock Heavy', nameKey: 'rockHeavy', category: 'catRock', bpm: 140, kick: p([0, 2, 8, 10]), snare: p([4, 12]), hihat: p([]), crash: p([0, 4, 8, 12]), toms: p([]) });
  patterns.push({ name: 'Rock Anthem', nameKey: 'rockAnthem', category: 'catRock', bpm: 110, kick: p([0, 8, 10]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([0]), toms: p([]) });
  patterns.push({ name: 'Rock Shuffle', nameKey: 'rockShuffle', category: 'catRock', bpm: 100, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 3, 4, 7, 8, 11, 12, 15]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Rock Half-Time', nameKey: 'rockHalfTime', category: 'catRock', bpm: 120, kick: p([0, 8]), snare: p([12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });

  // ── Pop ──
  patterns.push({ name: 'Pop Basic', nameKey: 'popBasic', category: 'catPop', bpm: 120, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 4, 8, 12]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Pop Dance', nameKey: 'popDance', category: 'catPop', bpm: 128, kick: p([0, 4, 8, 12]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Pop Ballad', nameKey: 'popBallad', category: 'catPop', bpm: 80, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Pop Upbeat', nameKey: 'popUpbeat', category: 'catPop', bpm: 132, kick: p([0, 6, 8, 14]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Pop Reggaeton', nameKey: 'popReggaeton', category: 'catPop', bpm: 95, kick: p([0, 4, 8, 11]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });

  // ── Jazz ──
  patterns.push({ name: 'Jazz Swing', nameKey: 'jazzSwing', category: 'catJazz', bpm: 140, kick: p([0, 8]), snare: p([]), hihat: p([0, 4, 8, 12]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Jazz Ride', nameKey: 'jazzRide', category: 'catJazz', bpm: 160, kick: p([0, 6, 8]), snare: p([4, 12]), hihat: p([]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Jazz Brush', nameKey: 'jazzBrush', category: 'catJazz', bpm: 120, kick: p([0, 8]), snare: p([2, 6, 10, 14]), hihat: p([0, 4, 8, 12]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Jazz Bebop', nameKey: 'jazzBebop', category: 'catJazz', bpm: 200, kick: p([0, 3, 8, 11]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Jazz Waltz', nameKey: 'jazzWaltz', category: 'catJazz', bpm: 140, kick: p([0]), snare: p([4, 8]), hihat: p([0, 2, 4, 6, 8, 10]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Jazz Latin', nameKey: 'jazzLatin', category: 'catJazz', bpm: 130, kick: p([0, 8, 10]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });

  // ── Blues ──
  patterns.push({ name: 'Blues Shuffle', nameKey: 'bluesShuffle', category: 'catBlues', bpm: 100, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 3, 4, 7, 8, 11, 12, 15]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Blues Slow', nameKey: 'bluesSlow', category: 'catBlues', bpm: 70, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 4, 8, 12]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Blues Chicago', nameKey: 'bluesChicago', category: 'catBlues', bpm: 110, kick: p([0, 6, 8]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Blues Boogie', nameKey: 'bluesBoogie', category: 'catBlues', bpm: 140, kick: p([0, 4, 8, 12]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Blues Texas', nameKey: 'bluesTexas', category: 'catBlues', bpm: 120, kick: p([0, 8, 10]), snare: p([4, 12]), hihat: p([0, 3, 4, 7, 8, 11, 12, 15]), crash: p([]), toms: p([]) });

  // ── Funk ──
  patterns.push({ name: 'Funk Basic', nameKey: 'funkBasic', category: 'catFunk', bpm: 100, kick: p([0, 6, 8, 14]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Funk Syncopated', nameKey: 'funkSyncopated', category: 'catFunk', bpm: 105, kick: p([0, 3, 6, 8, 11, 14]), snare: p([4, 12]), hihat: p([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Funk Breakbeat', nameKey: 'funkBreakbeat', category: 'catFunk', bpm: 110, kick: p([0, 3, 8, 10]), snare: p([4, 7, 12, 15]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Funk Slap', nameKey: 'funkSlap', category: 'catFunk', bpm: 100, kick: p([0, 6, 8]), snare: p([4, 12]), hihat: p([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Funk Groove', nameKey: 'funkGroove', category: 'catFunk', bpm: 98, kick: p([0, 3, 8, 11]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Funk Disco', nameKey: 'funkDisco', category: 'catFunk', bpm: 120, kick: p([0, 4, 8, 12]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });

  // ── Latin ──
  patterns.push({ name: 'Latin Bossa', nameKey: 'latinBossa', category: 'catLatin', bpm: 130, kick: p([0, 6, 8, 14]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Latin Samba', nameKey: 'latinSamba', category: 'catLatin', bpm: 100, kick: p([0, 3, 6, 8, 11, 14]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Latin Cha-Cha', nameKey: 'latinChaCha', category: 'catLatin', bpm: 120, kick: p([0, 8]), snare: p([6, 14]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Latin Rumba', nameKey: 'latinRumba', category: 'catLatin', bpm: 100, kick: p([0, 8, 11]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Latin Mambo', nameKey: 'latinMambo', category: 'catLatin', bpm: 130, kick: p([0, 4, 8, 12]), snare: p([6, 14]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Latin Salsa', nameKey: 'latinSalsa', category: 'catLatin', bpm: 120, kick: p([0, 8, 10]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });

  // ── Electronic ──
  patterns.push({ name: 'EDM Four-on-Floor', nameKey: 'edmFourOnFloor', category: 'catElectronic', bpm: 128, kick: p([0, 4, 8, 12]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'EDM Breakbeat', nameKey: 'edmBreakbeat', category: 'catElectronic', bpm: 140, kick: p([0, 3, 8, 11]), snare: p([4, 7, 12, 15]), hihat: p([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'EDM Trap', nameKey: 'edmTrap', category: 'catElectronic', bpm: 140, kick: p([0, 8, 10]), snare: p([4, 12]), hihat: p([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'EDM Dubstep', nameKey: 'edmDubstep', category: 'catElectronic', bpm: 140, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 4, 8, 12]), crash: p([0]), toms: p([]) });
  patterns.push({ name: 'EDM House', nameKey: 'edmHouse', category: 'catElectronic', bpm: 124, kick: p([0, 4, 8, 12]), snare: p([4, 12]), hihat: p([2, 6, 10, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'EDM Techno', nameKey: 'edmTechno', category: 'catElectronic', bpm: 135, kick: p([0, 4, 8, 12]), snare: p([]), hihat: p([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), crash: p([]), toms: p([]) });

  // ── Reggae ──
  patterns.push({ name: 'Reggae One Drop', nameKey: 'reggaeOneDrop', category: 'catReggae', bpm: 80, kick: p([]), snare: p([12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Reggae Steppers', nameKey: 'reggaeSteppers', category: 'catReggae', bpm: 85, kick: p([0, 4, 8, 12]), snare: p([12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Reggae Rockers', nameKey: 'reggaeRockers', category: 'catReggae', bpm: 90, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Reggae Dub', nameKey: 'reggaeDub', category: 'catReggae', bpm: 75, kick: p([0, 8]), snare: p([12]), hihat: p([4, 12]), crash: p([]), toms: p([]) });

  // ── World ──
  patterns.push({ name: 'Afrobeat Basic', nameKey: 'afrobeatBasic', category: 'catWorld', bpm: 110, kick: p([0, 6, 8, 14]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([10]) });
  patterns.push({ name: 'Afrobeat Complex', nameKey: 'afrobeatComplex', category: 'catWorld', bpm: 115, kick: p([0, 3, 6, 8, 11, 14]), snare: p([4, 12]), hihat: p([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), crash: p([]), toms: p([10]) });
  patterns.push({ name: 'Indian Tabla', nameKey: 'indianTabla', category: 'catWorld', bpm: 100, kick: p([0, 6, 10]), snare: p([4, 12]), hihat: p([]), crash: p([]), toms: p([2, 8, 14]) });
  patterns.push({ name: 'Celtic Jig', nameKey: 'celticJig', category: 'catWorld', bpm: 140, kick: p([0, 6, 8, 14]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Flamenco', nameKey: 'flamenco', category: 'catWorld', bpm: 110, kick: p([0, 8, 10]), snare: p([4, 6, 12, 14]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Middle Eastern', nameKey: 'middleEastern', category: 'catWorld', bpm: 100, kick: p([0, 8]), snare: p([3, 7, 11, 15]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });

  // ── Ballad ──
  patterns.push({ name: 'Ballad Slow', nameKey: 'balladSlow', category: 'catBallad', bpm: 70, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 4, 8, 12]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Ballad Waltz', nameKey: 'balladWaltz', category: 'catBallad', bpm: 80, kick: p([0]), snare: p([4, 8]), hihat: p([0, 2, 4, 6, 8, 10]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Ballad Power', nameKey: 'balladPower', category: 'catBallad', bpm: 75, kick: p([0, 8, 10]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([0]), toms: p([]) });
  patterns.push({ name: 'Ballad Epic', nameKey: 'balladEpic', category: 'catBallad', bpm: 65, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([0, 8]), toms: p([]) });

  // ── Metal ──
  patterns.push({ name: 'Metal Double Kick', nameKey: 'metalDoubleKick', category: 'catMetal', bpm: 160, kick: p([0, 2, 4, 6, 8, 10, 12, 14]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Metal Blast Beat', nameKey: 'metalBlastBeat', category: 'catMetal', bpm: 200, kick: p([0, 2, 4, 6, 8, 10, 12, 14]), snare: p([0, 2, 4, 6, 8, 10, 12, 14]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Metal Groove', nameKey: 'metalGroove', category: 'catMetal', bpm: 130, kick: p([0, 3, 8, 11]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Metal Thrash', nameKey: 'metalThrash', category: 'catMetal', bpm: 180, kick: p([0, 4, 8, 12]), snare: p([4, 12]), hihat: p([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), crash: p([0]), toms: p([]) });
  patterns.push({ name: 'Metal Progressive', nameKey: 'metalProgressive', category: 'catMetal', bpm: 140, kick: p([0, 3, 6, 8, 10, 14]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([10]) });

  // ── Country ──
  patterns.push({ name: 'Country Train', nameKey: 'countryTrain', category: 'catCountry', bpm: 140, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Country Shuffle', nameKey: 'countryShuffle', category: 'catCountry', bpm: 120, kick: p([0, 8]), snare: p([4, 12]), hihat: p([0, 3, 4, 7, 8, 11, 12, 15]), crash: p([]), toms: p([]) });
  patterns.push({ name: 'Country Two-Step', nameKey: 'countryTwoStep', category: 'catCountry', bpm: 130, kick: p([0, 4, 8, 12]), snare: p([4, 12]), hihat: p([0, 2, 4, 6, 8, 10, 12, 14]), crash: p([]), toms: p([]) });

  return patterns;
}

const ALL_DRUM_PATTERNS = generateDrumPatterns();

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getNoteWithOctave(note: string, octave: number): string {
  return `${note}${octave}`;
}

// ─── MIDI Generation ─────────────────────────────────────────────────────────

function writeVarLen(value: number): number[] {
  const result: number[] = [];
  let v = value;
  result.push(v & 0x7f);
  v >>= 7;
  while (v > 0) {
    result.push((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return result.reverse();
}

function stringToBytes(str: string): number[] {
  return Array.from(str).map((c) => c.charCodeAt(0));
}

function generateMidiFile(
  parts: ScorePart[],
  drumPattern: DrumPattern | null,
  bpm: number,
): Uint8Array {
  const ticksPerBeat = 480;
  const trackChunks: number[][] = [];

  // Track 0: tempo and time signature
  const tempoTrack: number[] = [];
  // Set tempo
  const microsecondsPerBeat = Math.round(60000000 / bpm);
  tempoTrack.push(...writeVarLen(0)); // delta time
  tempoTrack.push(0xff, 0x51, 0x03); // tempo meta event
  tempoTrack.push((microsecondsPerBeat >> 16) & 0xff);
  tempoTrack.push((microsecondsPerBeat >> 8) & 0xff);
  tempoTrack.push(microsecondsPerBeat & 0xff);
  // Time signature 4/4
  tempoTrack.push(...writeVarLen(0));
  tempoTrack.push(0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08);
  // End of track
  tempoTrack.push(...writeVarLen(0));
  tempoTrack.push(0xff, 0x2f, 0x00);
  trackChunks.push(tempoTrack);

  // Note parts
  parts.forEach((part) => {
    const track: number[] = [];
    let channel = trackChunks.length - 1;
    if (channel > 15) channel = 15;

    part.notes.forEach((n) => {
      const midiNote = CHROMATIC.indexOf(n.note) + 12 + (n.octave + 1) * 12;
      const durationTicks = Math.round((DURATION_BEATS[n.duration] || 1) * ticksPerBeat);

      // Note on
      track.push(...writeVarLen(0));
      track.push(0x90 | channel, Math.min(127, Math.max(0, midiNote)), 100);

      // Note off
      track.push(...writeVarLen(durationTicks));
      track.push(0x80 | channel, Math.min(127, Math.max(0, midiNote)), 0);
    });

    // End of track
    track.push(...writeVarLen(0));
    track.push(0xff, 0x2f, 0x00);
    trackChunks.push(track);
  });

  // Drum track (channel 9)
  if (drumPattern) {
    const drumTrack: number[] = [];
    const drumMap: Record<string, number> = { kick: 36, snare: 38, hihat: 42, crash: 49, toms: 45 };
    const stepTicks = ticksPerBeat / 4; // 16th note

    // Collect all events with their absolute tick positions
    interface DrumEvent {
      tick: number;
      note: number;
      velocity: number;
    }
    const events: DrumEvent[] = [];

    const addPattern = (pattern: number[], drumNote: number, velocity: number) => {
      pattern.forEach((hit, step) => {
        if (hit) {
          events.push({ tick: step * stepTicks, note: drumNote, velocity });
        }
      });
    };

    addPattern(drumPattern.kick, drumMap.kick, 100);
    addPattern(drumPattern.snare, drumMap.snare, 90);
    addPattern(drumPattern.hihat, drumMap.hihat, 70);
    addPattern(drumPattern.crash, drumMap.crash, 80);
    addPattern(drumPattern.toms, drumMap.toms, 85);

    events.sort((a, b) => a.tick - b.tick);

    let lastTick = 0;
    events.forEach((ev) => {
      const delta = ev.tick - lastTick;
      drumTrack.push(...writeVarLen(delta));
      drumTrack.push(0x99, ev.note, ev.velocity);
      drumTrack.push(...writeVarLen(10)); // short note
      drumTrack.push(0x99, ev.note, 0);
      lastTick = ev.tick + 10;
    });

    drumTrack.push(...writeVarLen(0));
    drumTrack.push(0xff, 0x2f, 0x00);
    trackChunks.push(drumTrack);
  }

  // Build MIDI file
  const header = [
    ...stringToBytes('MThd'),
    0x00, 0x00, 0x00, 0x06, // header length
    0x00, 0x01, // format 1
    (trackChunks.length >> 8) & 0xff, trackChunks.length & 0xff,
    (ticksPerBeat >> 8) & 0xff, ticksPerBeat & 0xff,
  ];

  const trackData = trackChunks.map((track) => {
    const len = track.length;
    return [
      ...stringToBytes('MTrk'),
      (len >> 24) & 0xff, (len >> 16) & 0xff, (len >> 8) & 0xff, len & 0xff,
      ...track,
    ];
  });

  const totalLength = header.length + trackData.reduce((sum, t) => sum + t.length, 0);
  const midi = new Uint8Array(totalLength);
  let offset = 0;
  header.forEach((b) => { midi[offset++] = b; });
  trackData.forEach((td) => { td.forEach((b) => { midi[offset++] = b; }); });

  return midi;
}

// ─── Section 1: Time Signature Selector ──────────────────────────────────────

function TimeSignatureSelectorSection() {
  const { t } = useTranslation();
  const [selectedTs, setSelectedTs] = useState('4/4');

  const timeSignatures = [
    { key: '4/4', beats: 4, unit: 4, accentPattern: [0, 2] },
    { key: '3/4', beats: 3, unit: 4, accentPattern: [0] },
    { key: '6/8', beats: 6, unit: 8, accentPattern: [0, 3] },
  ];

  const current = timeSignatures.find((ts) => ts.key === selectedTs)!;

  const accentKey = `group5.demo.accentPattern${selectedTs.replace('/', '')}`;

  const handleBeatClick = useCallback(async (beatIdx: number) => {
    await initAudio();
    const isStrong = current.accentPattern.includes(beatIdx);
    const freq = isStrong ? 880 : 660;
    const synth = new Tone.Synth().toDestination();
    synth.triggerAttackRelease(freq, '16n');
    setTimeout(() => synth.dispose(), 200);
  }, [current]);

  return (
    <section aria-labelledby="section-time-signature" className="space-y-6">
      <div>
        <h2 id="section-time-signature" className="text-2xl font-bold text-violet-800 dark:text-violet-200 mb-2">
          {t('group5.demo.timeSignatureSelector')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group5.demo.timeSignatureDesc')}
        </p>
      </div>

      {/* Selector buttons */}
      <div className="flex flex-wrap gap-3">
        {timeSignatures.map((ts) => (
          <button
            key={ts.key}
            onClick={() => setSelectedTs(ts.key)}
            className={`px-6 py-3 rounded-xl font-bold text-lg transition-all border-2 ${
              selectedTs === ts.key
                ? 'bg-violet-600 text-white border-violet-700 shadow-lg scale-105'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-violet-400'
            }`}
          >
            {ts.key}
          </button>
        ))}
      </div>

      {/* Info panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-violet-50 dark:bg-violet-950/30 rounded-xl border border-violet-200 dark:border-violet-800 p-4">
          <div className="text-xs text-violet-600 dark:text-violet-400 font-medium mb-1">{t('group5.demo.beatsPerMeasure')}</div>
          <div className="text-2xl font-bold text-violet-800 dark:text-violet-200">{current.beats}</div>
        </div>
        <div className="bg-violet-50 dark:bg-violet-950/30 rounded-xl border border-violet-200 dark:border-violet-800 p-4">
          <div className="text-xs text-violet-600 dark:text-violet-400 font-medium mb-1">{t('group5.demo.beatUnit')}</div>
          <div className="text-2xl font-bold text-violet-800 dark:text-violet-200">1/{current.unit}</div>
        </div>
        <div className="bg-violet-50 dark:bg-violet-950/30 rounded-xl border border-violet-200 dark:border-violet-800 p-4">
          <div className="text-xs text-violet-600 dark:text-violet-400 font-medium mb-1">{t('group5.demo.accentPattern')}</div>
          <div className="text-sm font-semibold text-violet-800 dark:text-violet-200">{t(accentKey)}</div>
        </div>
      </div>

      {/* Beat grid */}
      <div>
        <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">
          {t('group5.demo.beat')} — {t('group5.demo.clickToPlace')}
        </div>
        <div className={`grid gap-3`} style={{ gridTemplateColumns: `repeat(${current.beats}, 1fr)` }}>
          {Array.from({ length: current.beats }, (_, i) => {
            const isStrong = current.accentPattern.includes(i);
            return (
              <button
                key={i}
                onClick={() => handleBeatClick(i)}
                className={`aspect-square rounded-xl font-bold text-xl transition-all border-2 flex items-center justify-center ${
                  isStrong
                    ? 'bg-violet-600 text-white border-violet-700 shadow-md'
                    : 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-300 dark:border-violet-700 hover:bg-violet-200 dark:hover:bg-violet-800/40'
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="mt-2 text-xs text-gray-400 dark:text-gray-500">
          {current.beats} {t('group5.demo.beatsInMeasure')} ({current.key})
        </div>
      </div>
    </section>
  );
}

// ─── Section 2: Rhythm Builder ───────────────────────────────────────────────

const RHYTHM_DURATIONS = [
  { id: '1n', labelKey: 'group5.demo.whole', beats: 4, symbol: '𝅝' },
  { id: '2n', labelKey: 'group5.demo.half', beats: 2, symbol: '𝅗𝅥' },
  { id: '4n', labelKey: 'group5.demo.quarter', beats: 1, symbol: '♩' },
  { id: '8n', labelKey: 'group5.demo.eighth', beats: 0.5, symbol: '♪' },
  { id: '16n', labelKey: 'group5.demo.sixteenth', beats: 0.25, symbol: '♬' },
  { id: '2n.', labelKey: 'group5.demo.dottedHalf', beats: 3, symbol: '𝅗𝅥.' },
  { id: '4n.', labelKey: 'group5.demo.dottedQuarter', beats: 1.5, symbol: '♩.' },
  { id: '8t', labelKey: 'group5.demo.tripletEighth', beats: 1 / 3, symbol: '³♪' },
  { id: 'r', labelKey: 'group5.demo.rest', beats: 1, symbol: '𝄾' },
];

function RhythmBuilderSection() {
  const { t } = useTranslation();
  const { stop } = useSharedAudio();
  const [selectedDuration, setSelectedDuration] = useState('4n');
  const [grid, setGrid] = useState<string[]>(new Array(16).fill(''));
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleCellClick = useCallback((index: number) => {
    setGrid((prev) => {
      const next = [...prev];
      if (next[index] === selectedDuration) {
        next[index] = '';
      } else {
        next[index] = selectedDuration;
      }
      return next;
    });
  }, [selectedDuration]);

  const handleClear = useCallback(() => {
    setGrid(new Array(16).fill(''));
    stop();
    setIsPlaying(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [stop]);

  const handlePlay = useCallback(async () => {
    if (isPlaying) {
      stop();
      setIsPlaying(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    await initAudio();
    setIsPlaying(true);

    let step = 0;
    const bpm = 120;
    const stepDuration = (60 / bpm) / 4; // 16th note duration in seconds

    const synth = new Tone.Synth().toDestination();

    const tick = () => {
      if (step >= 16) {
        step = 0;
      }
      const dur = grid[step];
      if (dur && dur !== 'r') {
        synth.triggerAttackRelease(440, '16n');
      }
      step++;
      if (step >= 16) {
        setIsPlaying(false);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        synth.dispose();
      }
    };

    intervalRef.current = setInterval(tick, stepDuration * 1000);
  }, [grid, isPlaying, stop]);

  const durationColor = (dur: string) => {
    if (!dur) return '';
    if (dur === 'r') return 'bg-gray-400 dark:bg-gray-500';
    const beats = DURATION_BEATS[dur] || 1;
    if (beats >= 3) return 'bg-amber-500';
    if (beats >= 2) return 'bg-orange-500';
    if (beats >= 1) return 'bg-red-500';
    if (beats >= 0.5) return 'bg-pink-500';
    return 'bg-rose-500';
  };

  return (
    <section aria-labelledby="section-rhythm-builder" className="space-y-6">
      <div>
        <h2 id="section-rhythm-builder" className="text-2xl font-bold text-violet-800 dark:text-violet-200 mb-2">
          {t('group5.demo.rhythmBuilder')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group5.demo.rhythmBuilderDesc')}
        </p>
      </div>

      {/* Duration selector */}
      <div>
        <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
          {t('group5.demo.selectDuration')}
        </div>
        <div className="flex flex-wrap gap-2">
          {RHYTHM_DURATIONS.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDuration(d.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                selectedDuration === d.id
                  ? 'bg-violet-600 text-white border-violet-700 shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-violet-400'
              }`}
            >
              <span className="text-lg mr-1">{d.symbol}</span>
              {t(d.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline grid */}
      <div>
        <div className="text-xs text-gray-400 dark:text-gray-500 mb-2">{t('group5.demo.clickToPlace')}</div>
        <div className="grid grid-cols-16 gap-1">
          {grid.map((cell, i) => (
            <button
              key={i}
              onClick={() => handleCellClick(i)}
              className={`aspect-square rounded-lg border-2 transition-all text-xs font-mono font-bold flex items-center justify-center ${
                cell
                  ? `${durationColor(cell)} text-white border-transparent`
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-violet-400 text-gray-400'
              }`}
              title={`Step ${i + 1}${cell ? `: ${cell}` : ''}`}
            >
              {cell ? (cell === 'r' ? '𝄾' : (RHYTHM_DURATIONS.find((d) => d.id === cell)?.symbol || '')) : ''}
            </button>
          ))}
        </div>
        <div className="flex justify-between mt-1 text-xs text-gray-400 dark:text-gray-500">
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i}>{t('group5.demo.measure')} {i + 1}</span>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={handlePlay}
          className={`px-5 py-2.5 rounded-lg font-medium transition-colors ${
            isPlaying
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-violet-600 text-white hover:bg-violet-700'
          }`}
        >
          {isPlaying ? `⏹ ${t('group5.demo.stopRhythm')}` : `▶ ${t('group5.demo.playRhythm')}`}
        </button>
        <button
          onClick={handleClear}
          className="px-5 py-2.5 rounded-lg font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          {t('group5.demo.clearRhythm')}
        </button>
      </div>
    </section>
  );
}

// ─── Section 3: Drum Pattern Browser ─────────────────────────────────────────

function DrumPatternBrowserSection({ onDrumPatternSelect }: { onDrumPatternSelect: (pattern: DrumPattern | null) => void }) {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('catRock');
  const [playingPattern, setPlayingPattern] = useState<string | null>(null);
  const [bpm, setBpm] = useState(120);
  const sequencerRef = useRef<Tone.Sequence | null>(null);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    ALL_DRUM_PATTERNS.forEach((p) => cats.add(p.category));
    return Array.from(cats);
  }, []);

  const filteredPatterns = useMemo(() => {
    return ALL_DRUM_PATTERNS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const stopPlayback = useCallback(() => {
    if (sequencerRef.current) {
      sequencerRef.current.stop();
      sequencerRef.current.dispose();
      sequencerRef.current = null;
    }
    Tone.getTransport().stop();
    Tone.getTransport().cancel();
    setPlayingPattern(null);
    onDrumPatternSelect(null);
  }, [onDrumPatternSelect]);

  const handlePlay = useCallback(async (pattern: DrumPattern) => {
    if (playingPattern === pattern.name) {
      stopPlayback();
      return;
    }

    stopPlayback();
    await initAudio();

    Tone.getTransport().bpm.value = bpm;

    const kick = new Tone.MembraneSynth().toDestination();
    const snare = new Tone.NoiseSynth().toDestination();
    const hihat = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.05, release: 0.01 } }).toDestination();
    const crash = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.3, release: 0.1 } }).toDestination();
    const tom = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 4 }).toDestination();

    kick.volume.value = -6;
    snare.volume.value = -12;
    hihat.volume.value = -18;
    crash.volume.value = -14;
    tom.volume.value = -8;

    const steps = 16;
    const events: Array<Record<string, boolean>> = [];
    for (let i = 0; i < steps; i++) {
      events.push({
        kick: pattern.kick[i] === 1,
        snare: pattern.snare[i] === 1,
        hihat: pattern.hihat[i] === 1,
        crash: pattern.crash[i] === 1,
        toms: pattern.toms[i] === 1,
      });
    }

    const seq = new Tone.Sequence(
      (_time: number, step: Record<string, boolean>) => {
        if (step.kick) kick.triggerAttackRelease('C1', '16n');
        if (step.snare) snare.triggerAttackRelease('16n');
        if (step.hihat) hihat.triggerAttackRelease(4000, '16n');
        if (step.crash) crash.triggerAttackRelease(8000, '16n');
        if (step.toms) tom.triggerAttackRelease('G2', '16n');
      },
      events,
      '16n',
    );

    sequencerRef.current = seq;
    seq.start(0);
    Tone.getTransport().start();
    setPlayingPattern(pattern.name);
    onDrumPatternSelect(pattern);

    // Auto-stop after 2 measures
    const measureMs = (60 / bpm) * 4 * 1000;
    setTimeout(() => {
      stopPlayback();
      kick.dispose();
      snare.dispose();
      hihat.dispose();
      crash.dispose();
      tom.dispose();
    }, measureMs * 2 + 200);
  }, [playingPattern, bpm, stopPlayback, onDrumPatternSelect]);

  return (
    <section aria-labelledby="section-drum-patterns" className="space-y-6">
      <div>
        <h2 id="section-drum-patterns" className="text-2xl font-bold text-violet-800 dark:text-violet-200 mb-2">
          {t('group5.demo.drumPatternBrowser')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group5.demo.drumPatternDesc')}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          {ALL_DRUM_PATTERNS.length} {t('group5.demo.presets')}
        </p>
      </div>

      {/* BPM + Category */}
      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.bpm')}</label>
          <input
            type="range"
            min={60}
            max={200}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-40"
          />
          <span className="text-sm font-mono text-gray-700 dark:text-gray-300">{bpm}</span>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => { setSelectedCategory(cat); stopPlayback(); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-violet-600 text-white shadow-md'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {t(`group5.demo.${cat}`)}
          </button>
        ))}
      </div>

      {/* Pattern list */}
      <div className="space-y-2">
        {filteredPatterns.map((pattern) => (
          <div
            key={pattern.name}
            className={`flex items-center justify-between rounded-xl border p-3 transition-all ${
              playingPattern === pattern.name
                ? 'border-violet-400 dark:border-violet-600 bg-violet-50 dark:bg-violet-950/30'
                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-violet-300 dark:hover:border-violet-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="font-semibold text-gray-800 dark:text-gray-200">{pattern.name}</span>
              <span className="text-xs text-gray-400 dark:text-gray-500">{pattern.bpm} BPM</span>
            </div>

            {/* Mini grid preview */}
            <div className="flex gap-px mx-4">
              {pattern.kick.map((hit, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-sm ${
                    hit ? 'bg-violet-500' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => handlePlay(pattern)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                playingPattern === pattern.name
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-violet-600 text-white hover:bg-violet-700'
              }`}
            >
              {playingPattern === pattern.name
                ? `⏹ ${t('group5.demo.stopPattern')}`
                : `▶ ${t('group5.demo.playPattern')}`}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Section 4: Score Editor ─────────────────────────────────────────────────

const OCTAVES = [3, 4, 5];

interface ScoreEditorSectionProps {
  parts: ScorePart[];
  setParts: React.Dispatch<React.SetStateAction<ScorePart[]>>;
  nextId: number;
  setNextId: React.Dispatch<React.SetStateAction<number>>;
}

function ScoreEditorSection({ parts, setParts, nextId, setNextId }: ScoreEditorSectionProps) {
  const { t } = useTranslation();
  const { playChord, stop } = useSharedAudio();
  const [selectedNote, setSelectedNote] = useState('C');
  const [selectedOctave, setSelectedOctave] = useState(4);
  const [selectedDuration, setSelectedDuration] = useState('4n');
  const [isPlaying, setIsPlaying] = useState(false);

  const addPart = useCallback(() => {
    const instrument = SCORE_INSTRUMENTS[parts.length % SCORE_INSTRUMENTS.length];
    const name = `${t(`group5.demo.${instrument}`)} ${parts.length + 1}`;
    setParts((prev) => [...prev, { id: nextId, name, instrument, notes: [] }]);
    setNextId((n) => n + 1);
  }, [nextId, parts.length, t, setParts, setNextId]);

  const removePart = useCallback((id: number) => {
    setParts((prev) => prev.filter((p) => p.id !== id));
  }, [setParts]);

  const addNoteToPart = useCallback((partId: number) => {
    setParts((prev) =>
      prev.map((p) =>
        p.id === partId
          ? { ...p, notes: [...p.notes, { note: selectedNote, octave: selectedOctave, duration: selectedDuration }] }
          : p,
      ),
    );
  }, [selectedNote, selectedOctave, selectedDuration, setParts]);

  const clearPart = useCallback((partId: number) => {
    setParts((prev) => prev.map((p) => (p.id === partId ? { ...p, notes: [] } : p)));
  }, [setParts]);

  const handlePlayScore = useCallback(async () => {
    if (isPlaying) {
      stop();
      setIsPlaying(false);
      return;
    }

    if (parts.length === 0) return;
    await initAudio();
    setIsPlaying(true);

    const allNotes = parts.flatMap((p) =>
      p.notes.map((n) => getNoteWithOctave(n.note, n.octave)),
    );

    if (allNotes.length > 0) {
      // Play all parts as a chord for quick preview
      playChord(allNotes.slice(0, 8), '2n');
    }

    setTimeout(() => setIsPlaying(false), 3000);
  }, [parts, isPlaying, stop, playChord]);

  return (
    <section aria-labelledby="section-score-editor" className="space-y-6">
      <div>
        <h2 id="section-score-editor" className="text-2xl font-bold text-violet-800 dark:text-violet-200 mb-2">
          {t('group5.demo.scoreEditor')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group5.demo.scoreEditorDesc')}
        </p>
      </div>

      {/* Note controls */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.selectNote')}</label>
          <select
            value={selectedNote}
            onChange={(e) => setSelectedNote(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-violet-500 outline-none"
          >
            {CHROMATIC.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.selectOctave')}</label>
          <select
            value={selectedOctave}
            onChange={(e) => setSelectedOctave(Number(e.target.value))}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-violet-500 outline-none"
          >
            {OCTAVES.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.selectDuration')}</label>
          <select
            value={selectedDuration}
            onChange={(e) => setSelectedDuration(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-violet-500 outline-none"
          >
            {RHYTHM_DURATIONS.filter((d) => d.id !== 'r').map((d) => (
              <option key={d.id} value={d.id}>{d.symbol} {t(d.labelKey)}</option>
            ))}
          </select>
        </div>
        <button
          onClick={addPart}
          className="px-5 py-2.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors font-medium"
        >
          + {t('group5.demo.addPart')}
        </button>
      </div>

      {/* Parts list */}
      {parts.length === 0 ? (
        <div className="text-center py-8 text-gray-400 dark:text-gray-500 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl">
          {t('group5.demo.noParts')}
        </div>
      ) : (
        <div className="space-y-4">
          {parts.map((part) => (
            <div
              key={part.id}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-800 dark:text-gray-200">{part.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300">
                    {t(`group5.demo.${part.instrument}`)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => addNoteToPart(part.id)}
                    className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    + {t('group5.demo.addNote')}
                  </button>
                  <button
                    onClick={() => clearPart(part.id)}
                    className="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    {t('group5.demo.clearPart')}
                  </button>
                  <button
                    onClick={() => removePart(part.id)}
                    className="px-3 py-1.5 text-sm bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                  >
                    {t('group5.demo.removePart')}
                  </button>
                </div>
              </div>

              {/* Staff display */}
              {part.notes.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 py-2">{t('group5.demo.emptyPart')}</p>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {part.notes.map((n, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded font-mono text-sm"
                    >
                      {n.note}{n.octave}
                      <span className="text-xs opacity-60">{RHYTHM_DURATIONS.find((d) => d.id === n.duration)?.symbol || n.duration}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Play button */}
      {parts.length > 0 && parts.some((p) => p.notes.length > 0) && (
        <button
          onClick={handlePlayScore}
          className={`px-5 py-2.5 rounded-lg font-medium transition-colors ${
            isPlaying
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-violet-600 text-white hover:bg-violet-700'
          }`}
        >
          {isPlaying ? `⏹ ${t('group5.demo.stopScore')}` : `▶ ${t('group5.demo.playScore')}`}
        </button>
      )}
    </section>
  );
}

// ─── Section 5: Fretboard Explorer ───────────────────────────────────────────

function FretboardExplorerSection() {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();
  const [instrument, setInstrument] = useState('guitar');
  const [mode, setMode] = useState<'chord' | 'scale'>('chord');
  const [rootNote, setRootNote] = useState('C');
  const [chordType, setChordType] = useState('major');
  const [scaleType, setScaleType] = useState('major');

  const instrumentConfig = useMemo(() => {
    switch (instrument) {
      case 'bass': return { tuning: BASS_TUNING, octaves: BASS_TUNING_OCTAVES, frets: 12, strings: 4 };
      case 'ukulele': return { tuning: UKULELE_TUNING, octaves: UKULELE_TUNING_OCTAVES, frets: 12, strings: 4 };
      default: return { tuning: GUITAR_TUNING, octaves: GUITAR_TUNING_OCTAVES, frets: 12, strings: 6 };
    }
  }, [instrument]);

  const highlightedNotes = useMemo(() => {
    const rootIdx = CHROMATIC.indexOf(rootNote);
    if (rootIdx === -1) return new Set<string>();

    if (mode === 'chord') {
      const shape = CHORD_SHAPES[instrument]?.[chordType];
      if (shape) {
        return new Set(
          shape
            .filter(([, fret]) => fret >= 0)
            .map(([str, fret]) => {
              const openNote = instrumentConfig.tuning[str];
              const noteIdx = (CHROMATIC.indexOf(openNote) + fret) % 12;
              return CHROMATIC[noteIdx];
            }),
        );
      }
      // Fallback: root + major intervals
      const intervals = chordType === 'minor' ? [0, 3, 7] : chordType === 'diminished' ? [0, 3, 6] : chordType === 'augmented' ? [0, 4, 8] : [0, 4, 7];
      return new Set(intervals.map((i) => CHROMATIC[(rootIdx + i) % 12]));
    } else {
      const pattern = SCALE_PATTERNS[scaleType] || SCALE_PATTERNS.major;
      return new Set(pattern.map((i) => CHROMATIC[(rootIdx + i) % 12]));
    }
  }, [rootNote, mode, chordType, scaleType, instrument, instrumentConfig]);

  const handleNoteClick = useCallback(async (note: string) => {
    await initAudio();
    playNote(`${note}4`, '8n');
  }, [playNote]);

  const chordTypes = ['major', 'minor', 'diminished', 'augmented', 'dominant 7th', 'major 7th', 'minor 7th'];
  const scaleTypes = ['major', 'minor', 'pentatonic major', 'pentatonic minor', 'blues', 'dorian', 'mixolydian'];

  return (
    <section aria-labelledby="section-fretboard" className="space-y-6">
      <div>
        <h2 id="section-fretboard" className="text-2xl font-bold text-violet-800 dark:text-violet-200 mb-2">
          {t('group5.demo.fretboardExplorer')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group5.demo.fretboardDesc')}
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.selectInstrument')}</label>
          <select
            value={instrument}
            onChange={(e) => setInstrument(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-violet-500 outline-none"
          >
            <option value="guitar">{t('group5.demo.guitarInst')}</option>
            <option value="bass">{t('group5.demo.bassInst')}</option>
            <option value="ukulele">{t('group5.demo.ukuleleInst')}</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.mode')}</label>
          <div className="flex gap-1">
            <button
              onClick={() => setMode('chord')}
              className={`px-4 py-2 rounded-l-lg text-sm font-medium transition-colors ${
                mode === 'chord' ? 'bg-violet-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              {t('group5.demo.chordMode')}
            </button>
            <button
              onClick={() => setMode('scale')}
              className={`px-4 py-2 rounded-r-lg text-sm font-medium transition-colors ${
                mode === 'scale' ? 'bg-violet-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              {t('group5.demo.scaleMode')}
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.selectRoot')}</label>
          <select
            value={rootNote}
            onChange={(e) => setRootNote(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-violet-500 outline-none"
          >
            {CHROMATIC.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        {mode === 'chord' ? (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.selectChordType')}</label>
            <select
              value={chordType}
              onChange={(e) => setChordType(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-violet-500 outline-none"
            >
              {chordTypes.map((ct) => <option key={ct} value={ct}>{ct}</option>)}
            </select>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('group5.demo.selectScaleType')}</label>
            <select
              value={scaleType}
              onChange={(e) => setScaleType(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-gray-100 font-medium focus:ring-2 focus:ring-violet-500 outline-none"
            >
              {scaleTypes.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Fretboard visualization */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-[500px]">
          {/* Fret numbers */}
          <div className="flex ml-16 mb-1">
            {Array.from({ length: instrumentConfig.frets + 1 }, (_, i) => (
              <div key={i} className="w-10 text-center text-xs text-gray-400 dark:text-gray-500 font-mono">
                {i === 0 ? t('group5.demo.openString') : i}
              </div>
            ))}
          </div>

          {/* Strings */}
          {instrumentConfig.tuning.map((openNote, stringIdx) => (
            <div key={stringIdx} className="flex items-center h-10">
              {/* String label */}
              <div className="w-16 text-right pr-3 font-mono text-sm font-bold text-gray-600 dark:text-gray-400">
                {openNote}{instrumentConfig.octaves[stringIdx]}
              </div>

              {/* Frets */}
              {Array.from({ length: instrumentConfig.frets + 1 }, (_, fretIdx) => {
                const noteIdx = (CHROMATIC.indexOf(openNote) + fretIdx) % 12;
                const noteName = CHROMATIC[noteIdx];
                const isHighlighted = highlightedNotes.has(noteName);
                const isRoot = noteName === rootNote;

                return (
                  <button
                    key={fretIdx}
                    onClick={() => handleNoteClick(noteName)}
                    className={`w-10 h-10 flex items-center justify-center text-xs font-mono font-bold transition-all relative ${
                      fretIdx === 0 ? 'border-r-2 border-gray-600 dark:border-gray-400' : 'border-r border-gray-300 dark:border-gray-600'
                    }`}
                    title={`${noteName} (${openNote} string, fret ${fretIdx})`}
                  >
                    {/* String line */}
                    <div
                      className={`absolute inset-y-0 left-1/2 w-px ${
                        stringIdx < 3 ? 'bg-gray-400 dark:bg-gray-500' : 'bg-gray-500 dark:bg-gray-400'
                      }`}
                      style={{ width: stringIdx < 3 ? '1px' : '2px' }}
                    />

                    {/* Note dot */}
                    {isHighlighted && (
                      <span
                        className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                          isRoot
                            ? 'bg-violet-600 text-white shadow-md'
                            : 'bg-violet-200 dark:bg-violet-800 text-violet-800 dark:text-violet-200'
                        }`}
                      >
                        {noteName}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {/* Fret markers */}
          <div className="flex ml-16 mt-1">
            {Array.from({ length: instrumentConfig.frets + 1 }, (_, i) => {
              const isDot = [3, 5, 7, 9, 12].includes(i);
              return (
                <div key={i} className="w-10 flex justify-center">
                  {isDot && (
                    <div className={`w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500 ${i === 12 ? 'mx-0.5' : ''}`} />
                  )}
                  {i === 12 && <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500 ml-1" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Highlighted notes legend */}
      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {mode === 'chord' ? t('group5.demo.chordMode') : t('group5.demo.scaleMode')}: {rootNote} {mode === 'chord' ? chordType : scaleType}
        </span>
        <span className="text-sm text-gray-500 dark:text-gray-400">→</span>
        {Array.from(highlightedNotes).map((n) => (
          <span
            key={n}
            className={`inline-block px-2 py-0.5 rounded text-xs font-mono font-bold ${
              n === rootNote
                ? 'bg-violet-600 text-white'
                : 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300'
            }`}
          >
            {n}
          </span>
        ))}
      </div>
    </section>
  );
}

// ─── Section 6: MIDI Export Tool ─────────────────────────────────────────────

function MidiExportSection({ parts, drumPattern }: { parts: ScorePart[]; drumPattern: DrumPattern | null }) {
  const { t } = useTranslation();
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'done'>('idle');

  const handleExport = useCallback(() => {
    const hasContent = parts.some((p) => p.notes.length > 0) || drumPattern;
    if (!hasContent) {
      setExportStatus('idle');
      return;
    }

    setExportStatus('exporting');

    setTimeout(() => {
      const midiData = generateMidiFile(parts, drumPattern, 120);
      const blob = new Blob([midiData.buffer as ArrayBuffer], { type: 'audio/midi' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'composition.mid';
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus('done');
      setTimeout(() => setExportStatus('idle'), 3000);
    }, 500);
  }, [parts, drumPattern]);

  const hasContent = parts.some((p) => p.notes.length > 0) || drumPattern;

  return (
    <section aria-labelledby="section-midi-export" className="space-y-6">
      <div>
        <h2 id="section-midi-export" className="text-2xl font-bold text-violet-800 dark:text-violet-200 mb-2">
          {t('group5.demo.exportTool')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group5.demo.exportDesc')}
        </p>
      </div>

      {/* Export summary */}
      <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/30 p-4 space-y-2">
        <div className="text-sm font-medium text-violet-800 dark:text-violet-200">Export Contents:</div>
        <div className="flex flex-wrap gap-3">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            parts.some((p) => p.notes.length > 0)
              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
          }`}>
            {t('group5.demo.scoreEditor')}: {parts.length} {t('group5.demo.addPart').toLowerCase()}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            drumPattern
              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
          }`}>
            {t('group5.demo.drumPatternBrowser')}: {drumPattern ? drumPattern.name : '—'}
          </span>
        </div>
      </div>

      {/* Export button */}
      <button
        onClick={handleExport}
        disabled={!hasContent || exportStatus === 'exporting'}
        className={`px-6 py-3 rounded-xl font-medium text-lg transition-all ${
          !hasContent
            ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
            : exportStatus === 'done'
            ? 'bg-emerald-600 text-white'
            : 'bg-violet-600 text-white hover:bg-violet-700 shadow-lg'
        }`}
      >
        {exportStatus === 'exporting'
          ? `⏳ ${t('group5.demo.exporting')}`
          : exportStatus === 'done'
          ? `✓ ${t('group5.demo.exportSuccess')}`
          : `⬇ ${t('group5.demo.exportMidi')}`}
      </button>

      {!hasContent && (
        <p className="text-sm text-amber-600 dark:text-amber-400">
          ⚠ {t('group5.demo.exportEmpty')}
        </p>
      )}

      <p className="text-xs text-gray-400 dark:text-gray-500">
        💡 {t('group5.demo.midiNote')}
      </p>
    </section>
  );
}

// ─── Main Group5Demo Component ───────────────────────────────────────────────

export default function Group5Demo() {
  const { t } = useTranslation();
  const { markVisited } = useProgress();

  // Lifted state: score editor parts shared with MIDI export
  const [parts, setParts] = useState<ScorePart[]>([]);
  const [nextId, setNextId] = useState(1);

  // Lifted state: selected drum pattern shared with MIDI export
  const [selectedDrumPattern, setSelectedDrumPattern] = useState<DrumPattern | null>(null);

  useEffect(() => {
    markVisited(5, 'demo');
  }, [markVisited]);

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      {/* Page Title */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group5.demo.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('group5.demo.subtitle')}
        </p>
      </header>

      {/* Time Signature Selector */}
      <TimeSignatureSelectorSection />

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Rhythm Builder */}
      <RhythmBuilderSection />

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Drum Pattern Browser */}
      <DrumPatternBrowserSection onDrumPatternSelect={setSelectedDrumPattern} />

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Score Editor */}
      <ScoreEditorSection parts={parts} setParts={setParts} nextId={nextId} setNextId={setNextId} />

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Fretboard Explorer */}
      <FretboardExplorerSection />

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* MIDI Export Tool */}
      <MidiExportSection parts={parts} drumPattern={selectedDrumPattern} />

      {/* Navigation */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/5/intro"
          className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
        >
          ← {t('groups.5.intro')}
        </Link>
        <Link
          to="/group/5/quiz"
          className="px-5 py-2.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors font-medium"
        >
          {t('groups.5.quiz')} →
        </Link>
      </div>
    </div>
  );
}
