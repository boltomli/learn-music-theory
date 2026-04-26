import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { initAudio } from '../hooks/useAudio';
import { useSharedAudio } from '../context/AudioContext';
import { useProgress } from '../hooks/useProgress';
import intervalsData from '../data/intervals.json';
import chordsData from '../data/chords.json';

// ─── Types ───────────────────────────────────────────────────────────────────

interface IntervalEntry {
  semitones: number;
  name: string;
  shortName: string;
  quality: string;
  consonance: string;
  consonanceRank: number;
  example: string;
}

interface ChordEntry {
  root: string;
  type: string;
  displayName: string;
  symbol: string;
  quality: string;
  notes: string[];
  notesWithOctave: string[];
  intervals: number[];
  semitonesFromRoot: number[];
}

// ─── Data ────────────────────────────────────────────────────────────────────

const allIntervals = intervalsData.data as IntervalEntry[];
const allChords = chordsData.data as ChordEntry[];

// ─── Constants ───────────────────────────────────────────────────────────────

const ROOT_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const CHORD_TYPES = [
  { id: 'major', labelKey: 'group3.intro.majorTriad' },
  { id: 'minor', labelKey: 'group3.intro.minorTriad' },
  { id: 'diminished', labelKey: 'group3.intro.diminishedTriad' },
  { id: 'augmented', labelKey: 'group3.intro.augmentedTriad' },
  { id: 'major 7th', labelKey: 'group3.intro.maj7' },
  { id: 'minor 7th', labelKey: 'group3.intro.min7' },
  { id: 'dominant 7th', labelKey: 'group3.intro.dom7' },
  { id: 'diminished 7th', labelKey: 'group3.intro.dim7' },
  { id: 'half-diminished 7th', labelKey: 'group3.intro.halfDim7' },
];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Interval name lookup by semitones for i18n
const SEMITONE_TO_I18N: Record<number, string> = {
  0: 'group3.intro.unison',
  1: 'group3.intro.minorSecond',
  2: 'group3.intro.majorSecond',
  3: 'group3.intro.minorThird',
  4: 'group3.intro.majorThird',
  5: 'group3.intro.perfectFourth',
  6: 'group3.intro.tritone',
  7: 'group3.intro.perfectFifth',
  8: 'group3.intro.minorSixth',
  9: 'group3.intro.majorSixth',
  10: 'group3.intro.minorSeventh',
  11: 'group3.intro.majorSeventh',
  12: 'group3.intro.octave',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Get the MIDI number for a note name (ignoring octave, just the pitch class) */
function noteNameToSemitone(name: string): number {
  const idx = NOTE_NAMES.indexOf(name);
  return idx >= 0 ? idx : 0;
}

/** Calculate semitones between two notes, always positive upward interval */
function calcSemitones(note1: string, octave1: number, note2: string, octave2: number): number {
  const midi1 = noteNameToSemitone(note1) + (octave1 + 1) * 12;
  const midi2 = noteNameToSemitone(note2) + (octave2 + 1) * 12;
  return Math.abs(midi2 - midi1);
}

/** Get a chord from the database */
function getChord(root: string, type: string): ChordEntry | undefined {
  return allChords.find((c) => c.root === root && c.type === type);
}

/** Normalize note name for comparison (enharmonic equivalents) */
function normalizeNote(note: string): string {
  const enharmonicMap: Record<string, string> = {
    'Db': 'C#', 'Eb': 'D#', 'Fb': 'E', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#', 'Cb': 'B',
    'E#': 'F', 'B#': 'C',
  };
  return enharmonicMap[note] || note;
}

/** Rotate an array (for inversions) */
function rotateArray<T>(arr: T[], n: number): T[] {
  const len = arr.length;
  if (len === 0) return [];
  const shift = ((n % len) + len) % len;
  return [...arr.slice(shift), ...arr.slice(0, shift)];
}

/** Get notes for a specific voicing of a 4-note chord */
function getVoicingNotes(chord: ChordEntry, voicing: string): string[] {
  const baseOctave = 4;
  const notes = chord.notes;
  if (notes.length < 3) return chord.notesWithOctave;

  switch (voicing) {
    case 'close': {
      // All notes within one octave, stacked closely
      return notes.map((n) => `${n}${baseOctave}`);
    }
    case 'open': {
      // Spread across octaves
      return notes.map((n, i) => `${n}${baseOctave + Math.floor(i / 2)}`);
    }
    case 'drop2': {
      // Drop the 2nd from top down an octave
      if (notes.length < 4) return notes.map((n) => `${n}${baseOctave}`);
      const secondFromTop = notes.length - 2;
      return notes.map((n, i) => {
        if (i === secondFromTop) return `${n}${baseOctave - 1}`;
        if (i === notes.length - 1) return `${n}${baseOctave + 1}`;
        return `${n}${baseOctave}`;
      });
    }
    case 'drop3': {
      // Drop the 3rd from top down an octave
      if (notes.length < 4) return notes.map((n) => `${n}${baseOctave}`);
      const result = [...notes];
      const thirdFromTop = result.length - 3;
      return result.map((n, i) => {
        if (i === thirdFromTop) return `${n}${baseOctave - 1}`;
        if (i >= result.length - 2) return `${n}${baseOctave + 1}`;
        return `${n}${baseOctave}`;
      });
    }
    default:
      return chord.notesWithOctave;
  }
}

/** Generate octave notes for a chord inversion */
function getInversionNotes(chord: ChordEntry, inversion: number): string[] {
  const baseOctave = 4;
  const rotated = rotateArray(chord.notes, inversion);
  const result: string[] = [];
  let currentOctave = baseOctave;
  for (let i = 0; i < rotated.length; i++) {
    if (i > 0) {
      const prevIdx = NOTE_NAMES.indexOf(rotated[i - 1]);
      const currIdx = NOTE_NAMES.indexOf(rotated[i]);
      if (currIdx <= prevIdx) {
        currentOctave++;
      }
    }
    result.push(`${rotated[i]}${currentOctave}`);
  }
  return result;
}

/** Find chord by a set of note names (normalized) */
function identifyChord(inputNotes: string[]): ChordEntry | null {
  const normalizedInput = inputNotes.map(normalizeNote).sort();
  const inputSemitones = normalizedInput.map((n) => noteNameToSemitone(n));
  inputSemitones.sort((a, b) => a - b);

  // Try each note as root
  for (const rootSemitone of inputSemitones) {
    const intervalsFromRoot = inputSemitones.map((s) => ((s - rootSemitone) + 12) % 12);
    intervalsFromRoot.sort((a, b) => a - b);

    // Match against all chords
    for (const chord of allChords) {
      const chordSemitones = [...chord.semitonesFromRoot].sort((a, b) => a - b);
      if (
        chordSemitones.length === intervalsFromRoot.length &&
        chordSemitones.every((s, i) => s === intervalsFromRoot[i])
      ) {
        return chord;
      }
    }
  }
  return null;
}

// ─── Section 1: Interval Calculator ──────────────────────────────────────────

function IntervalCalculatorSection() {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();

  const [note1, setNote1] = useState('C');
  const [octave1, setOctave1] = useState(4);
  const [note2, setNote2] = useState('E');
  const [octave2, setOctave2] = useState(4);

  const result = useMemo(() => {
    const semitones = calcSemitones(note1, octave1, note2, octave2);
    // Clamp to 0-12 range for interval lookup
    const clampedSemitones = semitones % 12;
    const intervalEntry = allIntervals.find((i) => i.semitones === clampedSemitones);
    const i18nKey = SEMITONE_TO_I18N[clampedSemitones];
    return {
      semitones,
      name: i18nKey ? t(i18nKey) : (intervalEntry?.name ?? t('group3.demo.unknown')),
      shortName: intervalEntry?.shortName ?? '??',
      quality: intervalEntry?.quality ?? '',
      consonance: intervalEntry?.consonance ?? '',
    };
  }, [note1, octave1, note2, octave2, t]);

  const handlePlay = useCallback(async () => {
    await initAudio();
    playNote(`${note1}${octave1}`, '8n');
    setTimeout(() => playNote(`${note2}${octave2}`, '8n'), 300);
  }, [note1, octave1, note2, octave2, playNote]);

  return (
    <section aria-labelledby="section-interval-calculator" className="space-y-6">
      <div>
        <h2
          id="section-interval-calculator"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group3.demo.intervalCalculator')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group3.demo.intervalCalculatorDesc')}
        </p>
      </div>

      {/* Selectors */}
      <div className="flex flex-wrap gap-6">
        {/* Note 1 */}
        <div className="flex flex-wrap gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('group3.demo.note1')}
            </label>
            <select
              value={note1}
              onChange={(e) => setNote1(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                         px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                         focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              {ROOT_NOTES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('group3.demo.octave')}
            </label>
            <select
              value={octave1}
              onChange={(e) => setOctave1(Number(e.target.value))}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                         px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                         focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              {[2, 3, 4, 5, 6].map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Arrow */}
        <div className="flex items-end pb-2">
          <span className="text-2xl text-indigo-400 dark:text-indigo-500 font-bold">→</span>
        </div>

        {/* Note 2 */}
        <div className="flex flex-wrap gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('group3.demo.note2')}
            </label>
            <select
              value={note2}
              onChange={(e) => setNote2(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                         px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                         focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              {ROOT_NOTES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {t('group3.demo.octave')}
            </label>
            <select
              value={octave2}
              onChange={(e) => setOctave2(Number(e.target.value))}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                         px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                         focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              {[2, 3, 4, 5, 6].map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Play button */}
        <div className="flex items-end pb-0.5">
          <button
            onClick={handlePlay}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            ▶ {t('group3.demo.playInterval')}
          </button>
        </div>
      </div>

      {/* Result */}
      <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('group3.demo.from')}</div>
            <div className="font-mono text-lg font-semibold text-gray-800 dark:text-gray-200">
              {note1}{octave1}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('group3.demo.to')}</div>
            <div className="font-mono text-lg font-semibold text-gray-800 dark:text-gray-200">
              {note2}{octave2}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-indigo-200 dark:border-indigo-700">
            <div className="text-xs text-indigo-500 dark:text-indigo-400 mb-1">{t('group3.demo.semitonesLabel')}</div>
            <div className="font-mono text-lg font-bold text-indigo-700 dark:text-indigo-300">
              {result.semitones}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-purple-200 dark:border-purple-700">
            <div className="text-xs text-purple-500 dark:text-purple-400 mb-1">{t('group3.demo.intervalNameLabel')}</div>
            <div className="text-lg font-bold text-purple-700 dark:text-purple-300">
              {result.name}
            </div>
          </div>
        </div>
        {result.shortName && (
          <div className="mt-3 flex items-center gap-3">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-indigo-100 dark:bg-indigo-900/30 border border-indigo-300 dark:border-indigo-700 text-sm font-bold text-indigo-700 dark:text-indigo-300">
              {result.shortName}
            </span>
            {result.quality && (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {result.quality}
              </span>
            )}
            {result.consonance && (
              <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${
                result.consonance === 'perfect'
                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                  : result.consonance === 'imperfect'
                    ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                    : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300'
              }`}>
                {result.consonance}
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Section 2: Chord Builder ────────────────────────────────────────────────

function ChordBuilderSection() {
  const { t } = useTranslation();
  const { playChord } = useSharedAudio();

  const [root, setRoot] = useState('C');
  const [chordType, setChordType] = useState('major');

  const chord = useMemo(() => getChord(root, chordType), [root, chordType]);

  const handlePlay = useCallback(async () => {
    if (!chord) return;
    await initAudio();
    await playChord(chord.notesWithOctave, '2n');
  }, [chord, playChord]);

  return (
    <section aria-labelledby="section-chord-builder" className="space-y-6">
      <div>
        <h2
          id="section-chord-builder"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group3.demo.chordBuilder')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group3.demo.chordBuilderDesc')}
        </p>
      </div>

      {/* Selectors */}
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group3.demo.selectRoot')}
          </label>
          <select
            value={root}
            onChange={(e) => setRoot(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {ROOT_NOTES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group3.demo.selectChordType')}
          </label>
          <select
            value={chordType}
            onChange={(e) => setChordType(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {CHORD_TYPES.map(({ id, labelKey }) => (
              <option key={id} value={id}>{t(labelKey)}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 justify-end">
          <button
            onClick={handlePlay}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            ▶ {t('group3.intro.playChord')}
          </button>
        </div>
      </div>

      {/* Result */}
      {chord && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
              {chord.displayName}
            </h3>
            <span className="text-lg font-mono font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-3 py-1 rounded-lg">
              {chord.symbol}
            </span>
          </div>

          {/* Tones */}
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
              {t('group3.demo.resultingTones')}
            </h4>
            <div className="flex items-center gap-2 flex-wrap">
              {chord.notes.map((note, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 text-sm font-bold text-indigo-700 dark:text-indigo-300">
                    {note}
                  </span>
                  {i < chord.notes.length - 1 && (
                    <span className="text-gray-400 dark:text-gray-500 text-xs">+</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Intervals from root */}
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
              {t('group3.demo.semitonesFromRoot')}
            </h4>
            <code className="text-sm font-mono text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-3 py-1 rounded-lg">
              [{chord.semitonesFromRoot.join(', ')}]
            </code>
          </div>

          {/* Step intervals */}
          <div>
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
              {t('group3.demo.stepIntervals')}
            </h4>
            <div className="flex items-center gap-1">
              {chord.intervals.map((interval, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 border border-indigo-300 dark:border-indigo-700 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    {interval}
                  </span>
                  {i < chord.intervals.length - 1 && (
                    <span className="text-gray-400 dark:text-gray-500 text-xs">+</span>
                  )}
                </div>
              ))}
              <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                {t('group3.demo.semitonesUnit')}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ─── Section 3: Inversion Explorer ──────────────────────────────────────────

function InversionExplorerSection() {
  const { t } = useTranslation();
  const { playChord } = useSharedAudio();

  const [root, setRoot] = useState('C');
  const [chordType, setChordType] = useState('major');
  const [inversion, setInversion] = useState(0);

  const chord = useMemo(() => getChord(root, chordType), [root, chordType]);

  const inversionLabels = useMemo(() => {
    if (!chord) return [];
    const maxInversions = chord.notes.length;
    const labels = [
      t('group3.intro.rootPosition'),
      t('group3.intro.firstInversion'),
      t('group3.intro.secondInversion'),
    ];
    if (maxInversions >= 4) {
      labels.push(t('group3.intro.thirdInversion'));
    }
    return labels.slice(0, maxInversions);
  }, [chord, t]);

  const inversionNotes = useMemo(() => {
    if (!chord) return [];
    return getInversionNotes(chord, inversion);
  }, [chord, inversion]);

  const handlePlay = useCallback(async () => {
    if (inversionNotes.length === 0) return;
    await initAudio();
    await playChord(inversionNotes, '2n');
  }, [inversionNotes, playChord]);

  return (
    <section aria-labelledby="section-inversion-explorer" className="space-y-6">
      <div>
        <h2
          id="section-inversion-explorer"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group3.demo.inversionExplorer')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group3.demo.inversionExplorerDesc')}
        </p>
      </div>

      {/* Selectors */}
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group3.demo.selectRoot')}
          </label>
          <select
            value={root}
            onChange={(e) => {
              setRoot(e.target.value);
              setInversion(0);
            }}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {ROOT_NOTES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group3.demo.selectChordType')}
          </label>
          <select
            value={chordType}
            onChange={(e) => {
              setChordType(e.target.value);
              setInversion(0);
            }}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {CHORD_TYPES.map(({ id, labelKey }) => (
              <option key={id} value={id}>{t(labelKey)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Inversion toggle buttons */}
      {chord && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {inversionLabels.map((label, i) => (
              <button
                key={i}
                onClick={() => setInversion(i)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  inversion === i
                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300 dark:ring-indigo-700'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Inversion display */}
          <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
                {chord.displayName} — {inversionLabels[inversion]}
              </h3>
              <button
                onClick={handlePlay}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm"
              >
                ▶ {t('group3.demo.playInversion')}
              </button>
            </div>

            {/* Notes display */}
            <div className="flex items-center gap-2 flex-wrap mb-3">
              {inversionNotes.map((note, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className={`inline-flex items-center justify-center w-12 h-12 rounded-lg border text-sm font-bold ${
                    i === 0
                      ? 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                      : 'bg-white dark:bg-gray-800 border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                  }`}>
                    {note}
                  </span>
                  {i === 0 && (
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                      {t('group3.demo.bass')}
                    </span>
                  )}
                  {i < inversionNotes.length - 1 && (
                    <span className="text-gray-400 dark:text-gray-500 text-xs">-</span>
                  )}
                </div>
              ))}
            </div>

            {/* Symbol */}
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('group3.intro.symbol')}: <span className="font-mono font-bold text-purple-600 dark:text-purple-400">{chord.symbol}{inversion > 0 ? `/${inversionNotes[0].replace(/\d/, '')}` : ''}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ─── Section 4: Voicing Comparator ──────────────────────────────────────────

function VoicingComparatorSection() {
  const { t } = useTranslation();
  const { playChord } = useSharedAudio();

  const [root, setRoot] = useState('C');
  const [chordType, setChordType] = useState('major 7th');

  const chord = useMemo(() => getChord(root, chordType), [root, chordType]);

  const voicingTypes = ['close', 'open', 'drop2', 'drop3'] as const;

  const voicingLabels: Record<string, string> = {
    close: 'group3.intro.closeVoicing',
    open: 'group3.intro.openVoicing',
    drop2: 'group3.intro.drop2',
    drop3: 'group3.intro.drop3',
  };

  const voicingDescs: Record<string, string> = {
    close: 'group3.intro.closeVoicingDesc',
    open: 'group3.intro.openVoicingDesc',
    drop2: 'group3.intro.drop2Desc',
    drop3: 'group3.intro.drop3Desc',
  };

  const handlePlay = useCallback(async (notes: string[]) => {
    await initAudio();
    await playChord(notes, '2n');
  }, [playChord]);

  return (
    <section aria-labelledby="section-voicing-comparator" className="space-y-6">
      <div>
        <h2
          id="section-voicing-comparator"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group3.demo.voicingComparator')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group3.demo.voicingComparatorDesc')}
        </p>
      </div>

      {/* Selectors */}
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group3.demo.selectRoot')}
          </label>
          <select
            value={root}
            onChange={(e) => setRoot(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {ROOT_NOTES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group3.demo.selectChordType')}
          </label>
          <select
            value={chordType}
            onChange={(e) => setChordType(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {CHORD_TYPES.filter((ct) => ct.id.includes('7th')).map(({ id, labelKey }) => (
              <option key={id} value={id}>{t(labelKey)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Voicing cards */}
      {chord && (
        <div className="grid sm:grid-cols-2 gap-4">
          {voicingTypes.map((voicing) => {
            const notes = getVoicingNotes(chord, voicing);
            return (
              <div
                key={voicing}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 hover:shadow-md transition-shadow"
              >
                <h4 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                  {t(voicingLabels[voicing])}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                  {t(voicingDescs[voicing])}
                </p>

                {/* Notes */}
                <div className="flex items-center gap-1.5 mb-3 flex-wrap">
                  {notes.map((note, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <span className="inline-flex items-center justify-center w-12 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 font-mono">
                        {note}
                      </span>
                      {i < notes.length - 1 && (
                        <span className="text-gray-400 dark:text-gray-500 text-xs">-</span>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handlePlay(notes)}
                  className="w-full px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                >
                  ▶ {t('group3.demo.playVoicing')}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ─── Section 5: Chord Identifier ────────────────────────────────────────────

function ChordIdentifierSection() {
  const { t } = useTranslation();
  const { playChord } = useSharedAudio();

  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [identifiedChord, setIdentifiedChord] = useState<ChordEntry | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const toggleNote = useCallback((note: string) => {
    setSelectedNotes((prev) => {
      if (prev.includes(note)) {
        return prev.filter((n) => n !== note);
      }
      return [...prev, note];
    });
    setHasSearched(false);
  }, []);

  const handleIdentify = useCallback(() => {
    if (selectedNotes.length < 2) return;
    const result = identifyChord(selectedNotes);
    setIdentifiedChord(result);
    setHasSearched(true);
  }, [selectedNotes]);

  const handlePlay = useCallback(async () => {
    if (!identifiedChord) return;
    await initAudio();
    await playChord(identifiedChord.notesWithOctave, '2n');
  }, [identifiedChord, playChord]);

  const handleClear = useCallback(() => {
    setSelectedNotes([]);
    setIdentifiedChord(null);
    setHasSearched(false);
  }, []);

  return (
    <section aria-labelledby="section-chord-identifier" className="space-y-6">
      <div>
        <h2
          id="section-chord-identifier"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group3.demo.chordIdentifier')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group3.demo.chordIdentifierDesc')}
        </p>
      </div>

      {/* Note selection grid */}
      <div>
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 block">
          {t('group3.demo.selectNotes')}
        </label>
        <div className="flex flex-wrap gap-2">
          {NOTE_NAMES.map((note) => {
            const isSelected = selectedNotes.includes(note);
            return (
              <button
                key={note}
                onClick={() => toggleNote(note)}
                className={`w-12 h-12 rounded-lg font-bold text-sm transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300 dark:ring-indigo-700'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500'
                }`}
              >
                {note}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected notes display */}
      {selectedNotes.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group3.demo.selectedNotes')}:
          </span>
          {selectedNotes.map((note, i) => (
            <span
              key={i}
              className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 text-sm font-bold text-indigo-700 dark:text-indigo-300"
            >
              {note}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleIdentify}
          disabled={selectedNotes.length < 2}
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t('group3.demo.identifyChord')}
        </button>
        <button
          onClick={handleClear}
          className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
        >
          {t('group3.demo.clear')}
        </button>
      </div>

      {/* Result */}
      {hasSearched && (
        <div className={`rounded-xl border p-5 ${
          identifiedChord
            ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20'
            : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20'
        }`}>
          {identifiedChord ? (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
                  {t('group3.demo.identifiedAs')}: {identifiedChord.displayName}
                </h3>
                <span className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-3 py-1 rounded-lg">
                  {identifiedChord.symbol}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {identifiedChord.notes.map((note, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-700 text-sm font-bold text-emerald-700 dark:text-emerald-300"
                  >
                    {note}
                  </span>
                ))}
              </div>
              <button
                onClick={handlePlay}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-sm"
              >
                ▶ {t('group3.intro.playChord')}
              </button>
            </div>
          ) : (
            <div>
              <p className="text-amber-700 dark:text-amber-300 font-medium">
                {t('group3.demo.noChordFound')}
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                {t('group3.demo.noChordFoundHint')}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ─── Section 6: Ear Training ────────────────────────────────────────────────

type EarTrainingMode = 'interval' | 'chord';

interface EarTrainingQuestion {
  mode: EarTrainingMode;
  notes: string[];
  correctAnswer: string;
  options: string[];
}

function generateIntervalQuestion(): EarTrainingQuestion {
  const semitoneOptions = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const correctSemitones = semitoneOptions[Math.floor(Math.random() * semitoneOptions.length)];

  // Pick a random starting note
  const startNoteIdx = Math.floor(Math.random() * 12);
  const startNote = NOTE_NAMES[startNoteIdx];
  const endNoteIdx = (startNoteIdx + correctSemitones) % 12;
  const endOctaveShift = startNoteIdx + correctSemitones >= 12 ? 1 : 0;
  const endNote = NOTE_NAMES[endNoteIdx];

  const notes = [`${startNote}4`, `${endNote}${4 + endOctaveShift}`];

  const intervalEntry = allIntervals.find((i) => i.semitones === correctSemitones);
  const correctName = intervalEntry?.name ?? 'Unknown';

  // Generate 4 options including the correct one
  const otherSemitones = semitoneOptions.filter((s) => s !== correctSemitones);
  const shuffled = otherSemitones.sort(() => Math.random() - 0.5).slice(0, 3);
  const allOptions = [correctSemitones, ...shuffled];
  const optionNames = allOptions.map((s) => {
    const entry = allIntervals.find((i) => i.semitones === s);
    return entry?.name ?? 'Unknown';
  });
  optionNames.sort(() => Math.random() - 0.5);

  return {
    mode: 'interval',
    notes,
    correctAnswer: correctName,
    options: optionNames,
  };
}

function generateChordQuestion(): EarTrainingQuestion {
  const chordTypes = ['major', 'minor', 'diminished', 'augmented', 'major 7th', 'minor 7th', 'dominant 7th'];
  const rootIdx = Math.floor(Math.random() * 12);
  const root = NOTE_NAMES[rootIdx];
  const type = chordTypes[Math.floor(Math.random() * chordTypes.length)];

  const chord = getChord(root, type);
  if (!chord) return generateIntervalQuestion() as unknown as EarTrainingQuestion; // fallback

  // Generate 4 options
  const otherTypes = chordTypes.filter((t) => t !== type);
  const shuffled = otherTypes.sort(() => Math.random() - 0.5).slice(0, 3);
  const allOptions = [type, ...shuffled];
  const optionNames = allOptions.map((ct) => {
    const c = allChords.find((ch) => ch.root === root && ch.type === ct);
    return c?.displayName ?? `${root} ${ct}`;
  });
  optionNames.sort(() => Math.random() - 0.5);

  return {
    mode: 'chord',
    notes: chord.notesWithOctave,
    correctAnswer: chord.displayName,
    options: optionNames,
  };
}

function EarTrainingSection() {
  const { t } = useTranslation();
  const { playNote, playChord } = useSharedAudio();

  const [mode, setMode] = useState<EarTrainingMode>('interval');
  const [question, setQuestion] = useState<EarTrainingQuestion | null>(() => generateIntervalQuestion());
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const modeRef = useRef<EarTrainingMode>(mode);

  // Regenerate question when mode changes (skip initial mount)
  useEffect(() => {
    if (modeRef.current !== mode) {
      modeRef.current = mode;
      const q = mode === 'interval' ? generateIntervalQuestion() : generateChordQuestion();
      setQuestion(q);
      setSelectedAnswer(null);
      setIsCorrect(null);
    }
  }, [mode]);

  const handlePlay = useCallback(async () => {
    if (!question) return;
    await initAudio();
    if (question.mode === 'interval') {
      playNote(question.notes[0], '8n');
      setTimeout(() => playNote(question.notes[1], '8n'), 400);
    } else {
      await playChord(question.notes, '2n');
    }
  }, [question, playNote, playChord]);

  const handleAnswer = useCallback((answer: string) => {
    if (!question || selectedAnswer !== null) return;
    setSelectedAnswer(answer);
    const correct = answer === question.correctAnswer;
    setIsCorrect(correct);
    setScore((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      total: prev.total + 1,
    }));
  }, [question, selectedAnswer]);

  const handleModeChange = useCallback((newMode: EarTrainingMode) => {
    setMode(newMode);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setScore({ correct: 0, total: 0 });
  }, []);

  const generateQuestion = useCallback(() => {
    const q = mode === 'interval' ? generateIntervalQuestion() : generateChordQuestion();
    setQuestion(q);
    setSelectedAnswer(null);
    setIsCorrect(null);
  }, [mode]);

  return (
    <section aria-labelledby="section-ear-training" className="space-y-6">
      <div>
        <h2
          id="section-ear-training"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group3.demo.earTraining')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group3.demo.earTrainingDesc')}
        </p>
      </div>

      {/* Mode selector and score */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => handleModeChange('interval')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              mode === 'interval'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
            }`}
          >
            {t('group3.demo.intervalMode')}
          </button>
          <button
            onClick={() => handleModeChange('chord')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              mode === 'chord'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
            }`}
          >
            {t('group3.demo.chordMode')}
          </button>
        </div>

        {score.total > 0 && (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {t('group3.demo.score')}: <span className="font-bold text-indigo-600 dark:text-indigo-400">{score.correct}</span> / {score.total}
          </div>
        )}
      </div>

      {/* Question */}
      {question && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-6">
          {/* Play button */}
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={handlePlay}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-lg"
            >
              ▶ {t('group3.demo.playSound')}
            </button>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {question.mode === 'interval'
                ? t('group3.demo.guessInterval')
                : t('group3.demo.guessChord')}
            </span>
          </div>

          {/* Answer options */}
          <div className="grid sm:grid-cols-2 gap-3">
            {question.options.map((option, i) => {
              const isSelected = selectedAnswer === option;
              const isCorrectOption = option === question.correctAnswer;
              let btnClass = 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-indigo-400';

              if (selectedAnswer !== null) {
                if (isCorrectOption) {
                  btnClass = 'bg-emerald-100 dark:bg-emerald-900/30 border-emerald-400 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300';
                } else if (isSelected && !isCorrect) {
                  btnClass = 'bg-rose-100 dark:bg-rose-900/30 border-rose-400 dark:border-rose-600 text-rose-700 dark:text-rose-300';
                } else {
                  btnClass = 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500';
                }
              }

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(option)}
                  disabled={selectedAnswer !== null}
                  className={`px-4 py-3 rounded-lg font-medium text-left transition-all ${btnClass}`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {selectedAnswer !== null && (
            <div className={`mt-4 p-3 rounded-lg ${
              isCorrect
                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300'
            }`}>
              {isCorrect
                ? `✓ ${t('group3.demo.correctFeedback')}`
                : `✗ ${t('group3.demo.incorrectFeedback')} ${question.correctAnswer}`}
            </div>
          )}

          {/* Next button */}
          {selectedAnswer !== null && (
            <button
              onClick={generateQuestion}
              className="mt-4 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              {t('group3.demo.nextQuestion')} →
            </button>
          )}
        </div>
      )}
    </section>
  );
}

// ─── Main Group3Demo Component ───────────────────────────────────────────────

export default function Group3Demo() {
  const { t } = useTranslation();
  const { markVisited } = useProgress();

  useEffect(() => {
    markVisited(3, 'demo');
  }, [markVisited]);

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      {/* Page Title */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group3.demo.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.3.description')}
        </p>
      </header>

      {/* Interval Calculator */}
      <IntervalCalculatorSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Chord Builder */}
      <ChordBuilderSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Inversion Explorer */}
      <InversionExplorerSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Voicing Comparator */}
      <VoicingComparatorSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Chord Identifier */}
      <ChordIdentifierSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Ear Training */}
      <EarTrainingSection />

      {/* Navigation */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/3/intro"
          className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
        >
          ← {t('groups.3.intro')}
        </Link>
        <Link
          to="/group/3/quiz"
          className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {t('groups.3.quiz')} →
        </Link>
      </div>
    </div>
  );
}
