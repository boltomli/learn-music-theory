import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { initAudio } from '../hooks/useAudio';
import { useSharedAudio } from '../context/AudioContext';
import { useProgress } from '../hooks/useProgress';
import scalesData from '../data/scales.json';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ScaleDegree {
  degree: number;
  name: string;
  note: string;
}

interface ScaleEntry {
  tonic: string;
  type: string;
  displayName: string;
  notes: string[];
  notesWithOctave: string[];
  pattern: number[];
  degrees: ScaleDegree[];
}

const allScales = scalesData.data as ScaleEntry[];

// ─── Constants ───────────────────────────────────────────────────────────────

const TONIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const SCALE_TYPES = [
  { id: 'major', labelKey: 'group2.demo.scaleTypeMajor' },
  { id: 'minor', labelKey: 'group2.demo.scaleTypeMinor' },
  { id: 'harmonic minor', labelKey: 'group2.demo.scaleTypeHarmonicMinor' },
  { id: 'ionian', labelKey: 'group2.intro.ionian' },
  { id: 'dorian', labelKey: 'group2.intro.dorian' },
  { id: 'phrygian', labelKey: 'group2.intro.phrygian' },
  { id: 'lydian', labelKey: 'group2.intro.lydian' },
  { id: 'mixolydian', labelKey: 'group2.intro.mixolydian' },
  { id: 'aeolian', labelKey: 'group2.intro.aeolian' },
  { id: 'locrian', labelKey: 'group2.intro.locrian' },
];

const MODE_TYPES = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'] as const;

const MODE_TITLES: Record<string, string> = {
  ionian: 'group2.intro.ionian',
  dorian: 'group2.intro.dorian',
  phrygian: 'group2.intro.phrygian',
  lydian: 'group2.intro.lydian',
  mixolydian: 'group2.intro.mixolydian',
  aeolian: 'group2.intro.aeolian',
  locrian: 'group2.intro.locrian',
};

const MODE_DESCS: Record<string, string> = {
  ionian: 'group2.intro.ionianDesc',
  dorian: 'group2.intro.dorianDesc',
  phrygian: 'group2.intro.phrygianDesc',
  lydian: 'group2.intro.lydianDesc',
  mixolydian: 'group2.intro.mixolydianDesc',
  aeolian: 'group2.intro.aeolianDesc',
  locrian: 'group2.intro.locrianDesc',
};

// Piano layout
const WHITE_KEY_WIDTH = 56;
const BLACK_KEY_WIDTH = 34;
const WHITE_KEY_HEIGHT = 140;
const BLACK_KEY_HEIGHT = 88;
const WHITE_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_KEY_DEFS: { name: string; afterWhite: number }[] = [
  { name: 'C#', afterWhite: 0 },
  { name: 'D#', afterWhite: 1 },
  { name: 'F#', afterWhite: 3 },
  { name: 'G#', afterWhite: 4 },
  { name: 'A#', afterWhite: 5 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getScale(tonic: string, type: string): ScaleEntry | undefined {
  return allScales.find((s) => s.tonic === tonic && s.type === type);
}

function patternToLabels(pattern: number[]): string[] {
  return pattern.map((p) => {
    if (p === 2) return 'W';
    if (p === 1) return 'H';
    return 'A2';
  });
}

function normalizeNote(note: string): string {
  // Normalize note names for comparison (e.g., convert enharmonics)
  const enharmonicMap: Record<string, string> = {
    'Db': 'C#', 'Eb': 'D#', 'Fb': 'E', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#', 'Cb': 'B',
    'E#': 'F', 'B#': 'C',
  };
  return enharmonicMap[note] || note;
}

// ─── Step Badge Component ────────────────────────────────────────────────────

function StepBadge({ step }: { step: string }) {
  const isWhole = step === 'W';
  const isAug = step === 'A2';
  const bgColor = isAug
    ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700'
    : isWhole
      ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
      : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700';

  return (
    <span
      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border text-xs font-bold ${bgColor}`}
    >
      {step}
    </span>
  );
}

// ─── Scale Piano Visualization ───────────────────────────────────────────────

function ScalePianoVisual({
  scale,
  onPlayNote,
}: {
  scale: ScaleEntry;
  onPlayNote: (note: string) => void;
}) {
  // Which notes are in the scale (normalized)
  const scaleNoteSet = useMemo(() => {
    return new Set(scale.notes.map(normalizeNote));
  }, [scale.notes]);

  // Build white and black key arrays
  const whiteKeys = useMemo(() => {
    return WHITE_KEYS.map((name) => ({
      name,
      inScale: scaleNoteSet.has(name) || scaleNoteSet.has(normalizeNote(name)),
    }));
  }, [scaleNoteSet]);

  const blackKeys = useMemo(() => {
    return BLACK_KEY_DEFS.map((def) => {
      const normalized = normalizeNote(def.name);
      return {
        ...def,
        inScale: scaleNoteSet.has(def.name) || scaleNoteSet.has(normalized),
      };
    });
  }, [scaleNoteSet]);

  const containerWidth = (whiteKeys.length + 1) * WHITE_KEY_WIDTH; // +1 for the octave C

  // Scale notes with step labels for display below piano
  const labels = patternToLabels(scale.pattern);

  return (
    <div className="space-y-4">
      {/* Piano keyboard */}
      <div className="overflow-x-auto pb-2">
        <div
          className="relative select-none mx-auto"
          style={{ width: containerWidth, height: WHITE_KEY_HEIGHT }}
        >
          {/* White keys */}
          {whiteKeys.map((key, i) => (
            <button
              key={key.name}
              onClick={() => onPlayNote(`${key.name}4`)}
              className={`absolute border rounded-b-md flex flex-col items-center justify-end pb-2
                         transition-all duration-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-inset ${
                key.inScale
                  ? 'bg-indigo-200 dark:bg-indigo-800 border-indigo-400 dark:border-indigo-500'
                  : 'bg-white dark:bg-gray-100 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-200'
              }`}
              style={{
                left: i * WHITE_KEY_WIDTH,
                top: 0,
                width: WHITE_KEY_WIDTH,
                height: WHITE_KEY_HEIGHT,
                zIndex: 1,
              }}
              aria-label={`Play ${key.name}4`}
            >
              <span className={`text-xs font-medium ${
                key.inScale
                  ? 'text-indigo-700 dark:text-indigo-200'
                  : 'text-gray-500 dark:text-gray-600'
              }`}>
                {key.name}
              </span>
            </button>
          ))}

          {/* Black keys */}
          {blackKeys.map((key) => {
            const leftPos = (key.afterWhite + 1) * WHITE_KEY_WIDTH - BLACK_KEY_WIDTH / 2;
            return (
              <button
                key={key.name}
                onClick={() => onPlayNote(`${key.name}4`)}
                className={`absolute rounded-b-md flex flex-col items-center justify-end pb-1.5
                           transition-all duration-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                  key.inScale
                    ? 'bg-indigo-600 dark:bg-indigo-500 shadow-lg'
                    : 'bg-gray-900 dark:bg-gray-800 hover:bg-gray-700 dark:hover:bg-gray-600'
                }`}
                style={{
                  left: leftPos,
                  top: 0,
                  width: BLACK_KEY_WIDTH,
                  height: BLACK_KEY_HEIGHT,
                  zIndex: 2,
                }}
                aria-label={`Play ${key.name}4`}
              >
                <span className={`text-[10px] font-semibold leading-tight ${
                  key.inScale ? 'text-white' : 'text-gray-200'
                }`}>
                  {key.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scale notes with step labels */}
      <div className="flex items-center gap-1 flex-wrap">
        {scale.notes.map((note, i) => (
          <div key={i} className="flex items-center gap-1">
            <button
              onClick={() => onPlayNote(`${note}4`)}
              className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
              aria-label={`Play ${note}4`}
            >
              {note}
            </button>
            {i < labels.length && (
              <StepBadge step={labels[i]} />
            )}
          </div>
        ))}
      </div>

      {/* Pattern string */}
      <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
        <code className="text-sm font-mono text-gray-600 dark:text-gray-400">
          {labels.join(' - ')}
        </code>
      </div>
    </div>
  );
}

// ─── Scale Builder Section ───────────────────────────────────────────────────

function ScaleBuilderSection() {
  const { t } = useTranslation();
  const { playNote, playScale: playScaleAudio } = useSharedAudio();

  const [tonic, setTonic] = useState('C');
  const [scaleType, setScaleType] = useState('major');

  const scale = useMemo(() => getScale(tonic, scaleType), [tonic, scaleType]);

  const handlePlayNote = useCallback(async (note: string) => {
    await initAudio();
    await playNote(note, '8n');
  }, [playNote]);

  const handlePlayScale = useCallback(async () => {
    if (!scale) return;
    await initAudio();
    await playScaleAudio(scale.notesWithOctave, '8n');
  }, [scale, playScaleAudio]);

  return (
    <section aria-labelledby="section-scale-builder" className="space-y-6">
      <div>
        <h2
          id="section-scale-builder"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group2.demo.scaleBuilder')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group2.intro.majorScaleDesc')}
        </p>
      </div>

      {/* Selectors */}
      <div className="flex flex-wrap gap-4">
        {/* Tonic selector */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="tonic-select"
            className="text-sm font-medium text-gray-600 dark:text-gray-400"
          >
            {t('group2.demo.selectTonic')}
          </label>
          <select
            id="tonic-select"
            value={tonic}
            onChange={(e) => setTonic(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {TONIC_NOTES.map((note) => (
              <option key={note} value={note}>{note}</option>
            ))}
          </select>
        </div>

        {/* Scale type selector */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="scale-type-select"
            className="text-sm font-medium text-gray-600 dark:text-gray-400"
          >
            {t('group2.demo.selectScaleType')}
          </label>
          <select
            id="scale-type-select"
            value={scaleType}
            onChange={(e) => setScaleType(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {SCALE_TYPES.map(({ id, labelKey }) => (
              <option key={id} value={id}>{t(labelKey)}</option>
            ))}
          </select>
        </div>

        {/* Play button */}
        <div className="flex flex-col gap-1.5 justify-end">
          <button
            onClick={handlePlayScale}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            aria-label={t('group2.demo.playScale')}
          >
            ▶ {t('group2.demo.playScale')}
          </button>
        </div>
      </div>

      {/* Scale info */}
      {scale && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
              {scale.displayName}
            </h3>
          </div>

          {/* Resulting notes */}
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
              {t('group2.demo.resultingNotes')}
            </h4>
            <div className="flex items-center gap-2 flex-wrap">
              {scale.notes.map((note, i) => (
                <span
                  key={i}
                  className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 text-sm font-bold text-indigo-700 dark:text-indigo-300"
                >
                  {note}
                </span>
              ))}
            </div>
          </div>

          {/* Pattern */}
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
              {t('group2.demo.scalePattern')}
            </h4>
            <div className="flex items-center gap-1">
              {patternToLabels(scale.pattern).map((label, i) => (
                <StepBadge key={i} step={label} />
              ))}
            </div>
          </div>

          {/* Piano visualization */}
          <div>
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
              {t('group2.demo.pianoKeyboard')}
            </h4>
            <ScalePianoVisual scale={scale} onPlayNote={handlePlayNote} />
          </div>
        </div>
      )}
    </section>
  );
}

// ─── Mode Carousel Section ───────────────────────────────────────────────────

function ModeCarouselSection() {
  const { t } = useTranslation();
  const { playNote, playScale: playScaleAudio } = useSharedAudio();

  const [tonic, setTonic] = useState('C');
  const [modeIndex, setModeIndex] = useState(0);

  const currentModeType = MODE_TYPES[modeIndex];

  const currentMode = useMemo(
    () => getScale(tonic, currentModeType),
    [tonic, currentModeType],
  );

  const handlePrev = useCallback(() => {
    setModeIndex((prev) => (prev - 1 + MODE_TYPES.length) % MODE_TYPES.length);
  }, []);

  const handleNext = useCallback(() => {
    setModeIndex((prev) => (prev + 1) % MODE_TYPES.length);
  }, []);

  const handlePlayAscending = useCallback(async () => {
    if (!currentMode) return;
    await initAudio();
    await playScaleAudio(currentMode.notesWithOctave, '8n');
  }, [currentMode, playScaleAudio]);

  const handlePlayDescending = useCallback(async () => {
    if (!currentMode) return;
    await initAudio();
    const descending = [...currentMode.notesWithOctave].reverse();
    await playScaleAudio(descending, '8n');
  }, [currentMode, playScaleAudio]);

  const handlePlayNote = useCallback(async (note: string) => {
    await initAudio();
    await playNote(note, '8n');
  }, [playNote]);

  const labels = currentMode ? patternToLabels(currentMode.pattern) : [];

  return (
    <section aria-labelledby="section-mode-carousel" className="space-y-6">
      <div>
        <h2
          id="section-mode-carousel"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group2.demo.modeCarousel')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group2.demo.modeCarouselDesc')}
        </p>
      </div>

      {/* Tonic selector */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="mode-tonic-select"
          className="text-sm font-medium text-gray-600 dark:text-gray-400"
        >
          {t('group2.demo.selectTonic')}
        </label>
        <select
          id="mode-tonic-select"
          value={tonic}
          onChange={(e) => setTonic(e.target.value)}
          className="w-48 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                     px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                     focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
        >
          {TONIC_NOTES.map((note) => (
            <option key={note} value={note}>{note}</option>
          ))}
        </select>
      </div>

      {/* Carousel display */}
      {currentMode && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-6">
          {/* Header with navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handlePrev}
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium text-gray-700 dark:text-gray-300"
              aria-label={t('group2.demo.previous')}
            >
              {t('group2.demo.previous')}
            </button>

            <div className="text-center">
              <h3 className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
                {t(MODE_TITLES[currentModeType])}
              </h3>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {t('group2.demo.modeOf', { current: modeIndex + 1 })}
              </span>
            </div>

            <button
              onClick={handleNext}
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium text-gray-700 dark:text-gray-300"
              aria-label={t('group2.demo.next')}
            >
              {t('group2.demo.next')}
            </button>
          </div>

          {/* Mode description */}
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
            {t(MODE_DESCS[currentModeType])}
          </p>

          {/* Notes */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            {currentMode.notes.map((note, i) => (
              <div key={i} className="flex items-center gap-1">
                <button
                  onClick={() => handlePlayNote(`${note}4`)}
                  className="w-10 h-10 rounded-lg bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 flex items-center justify-center text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:shadow-md hover:scale-105 transition-all"
                  aria-label={`Play ${note}4`}
                >
                  {note}
                </button>
                {i < labels.length && <StepBadge step={labels[i]} />}
              </div>
            ))}
          </div>

          {/* Pattern */}
          <div className="mb-4">
            <code className="text-sm font-mono text-gray-600 dark:text-gray-400">
              {labels.join(' - ')}
            </code>
          </div>

          {/* Audio controls */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handlePlayAscending}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-sm"
            >
              ▶ {t('group2.demo.playAscending')}
            </button>
            <button
              onClick={handlePlayDescending}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium text-sm"
            >
              ▶ {t('group2.demo.playDescending')}
            </button>
          </div>
        </div>
      )}

      {/* Mode indicators */}
      <div className="flex justify-center gap-2">
        {MODE_TYPES.map((_, i) => (
          <button
            key={i}
            onClick={() => setModeIndex(i)}
            className={`w-3 h-3 rounded-full transition-colors ${
              i === modeIndex
                ? 'bg-indigo-600 dark:bg-indigo-400'
                : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
            }`}
            aria-label={`Mode ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

// ─── Parallel Mode Explorer Section ──────────────────────────────────────────

function ParallelModeExplorerSection() {
  const { t } = useTranslation();
  const { playNote, playScale: playScaleAudio } = useSharedAudio();

  const [tonic, setTonic] = useState('C');

  const modes = useMemo(() => {
    return MODE_TYPES.map((type) => getScale(tonic, type)).filter(
      (s): s is ScaleEntry => s !== undefined,
    );
  }, [tonic]);

  // Find notes that differ across modes
  const allNotesAcrossModes = useMemo(() => {
    const noteCounts = new Map<string, number>();
    for (const mode of modes) {
      for (const note of mode.notes) {
        const normalized = normalizeNote(note);
        noteCounts.set(normalized, (noteCounts.get(normalized) || 0) + 1);
      }
    }
    return noteCounts;
  }, [modes]);

  const sharedNotes = useMemo(() => {
    const shared = new Set<string>();
    allNotesAcrossModes.forEach((count, note) => {
      if (count === modes.length) shared.add(note);
    });
    return shared;
  }, [allNotesAcrossModes, modes.length]);

  const handlePlayNote = useCallback(async (note: string) => {
    await initAudio();
    await playNote(note, '8n');
  }, [playNote]);

  const handlePlayMode = useCallback(async (mode: ScaleEntry) => {
    await initAudio();
    await playScaleAudio(mode.notesWithOctave, '8n');
  }, [playScaleAudio]);

  return (
    <section aria-labelledby="section-parallel-explorer" className="space-y-6">
      <div>
        <h2
          id="section-parallel-explorer"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group2.demo.parallelExplorer')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group2.demo.parallelExplorerDesc')}
        </p>
      </div>

      {/* Tonic selector */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="parallel-tonic-select"
          className="text-sm font-medium text-gray-600 dark:text-gray-400"
        >
          {t('group2.demo.selectTonicForComparison')}
        </label>
        <select
          id="parallel-tonic-select"
          value={tonic}
          onChange={(e) => setTonic(e.target.value)}
          className="w-48 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                     px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                     focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
        >
          {TONIC_NOTES.map((note) => (
            <option key={note} value={note}>{note}</option>
          ))}
        </select>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-indigo-200 dark:bg-indigo-800 border border-indigo-400 dark:border-indigo-600" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {t('group2.demo.sharedNotes')}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-amber-200 dark:bg-amber-800 border border-amber-400 dark:border-amber-600" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {t('group2.demo.differentNotes')}
          </span>
        </div>
      </div>

      {/* Mode grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {modes.map((mode) => (
          <div
            key={mode.type}
            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-base font-bold text-gray-900 dark:text-white">
                {t(MODE_TITLES[mode.type])}
              </h4>
            </div>

            {/* Notes with shared/different highlighting */}
            <div className="flex items-center gap-1 mb-3 flex-wrap">
              {mode.notes.map((note, i) => {
                const normalized = normalizeNote(note);
                const isShared = sharedNotes.has(normalized);
                return (
                  <button
                    key={i}
                    onClick={() => handlePlayNote(`${note}4`)}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border text-xs font-bold transition-colors ${
                      isShared
                        ? 'bg-indigo-100 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                        : 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                    }`}
                    aria-label={`Play ${note}4`}
                  >
                    {note}
                  </button>
                );
              })}
            </div>

            {/* Pattern */}
            <div className="flex items-center gap-1 mb-3">
              {patternToLabels(mode.pattern).map((label, i) => (
                <StepBadge key={i} step={label} />
              ))}
            </div>

            {/* Play button */}
            <button
              onClick={() => handlePlayMode(mode)}
              className="w-full px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              ▶ {t('group2.demo.playScale')}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Scale Fitness Scoring Section ───────────────────────────────────────────

interface FitnessResult {
  scale: ScaleEntry;
  matchedCount: number;
  totalCount: number;
  extraCount: number;
  score: number;
}

function ScaleFitnessSection() {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();

  const [inputValue, setInputValue] = useState('');
  const [results, setResults] = useState<FitnessResult[]>([]);

  const handleCheckFitness = useCallback(() => {
    // Parse input notes
    const inputNotes = inputValue
      .split(/[\s,]+/)
      .map((n) => n.trim())
      .filter((n) => n.length > 0);

    if (inputNotes.length === 0) return;

    // Normalize input notes
    const normalizedInput = new Set(inputNotes.map(normalizeNote));

    // Score each scale
    const scored: FitnessResult[] = allScales.map((scale) => {
      const scaleNoteSet = new Set(scale.notes.map(normalizeNote));
      let matched = 0;
      for (const note of normalizedInput) {
        if (scaleNoteSet.has(note)) matched++;
      }
      const extra = normalizedInput.size - matched;
      const score = scaleNoteSet.size > 0
        ? Math.round((matched / scaleNoteSet.size) * 100)
        : 0;

      return {
        scale,
        matchedCount: matched,
        totalCount: scaleNoteSet.size,
        extraCount: extra,
        score,
      };
    });

    // Sort by score descending, then by fewer extra notes
    scored.sort((a, b) => b.score - a.score || a.extraCount - b.extraCount);

    // Take top 10
    setResults(scored.slice(0, 10));
  }, [inputValue]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleCheckFitness();
      }
    },
    [handleCheckFitness],
  );

  const handlePlayNote = useCallback(async (note: string) => {
    await initAudio();
    await playNote(`${note}4`, '8n');
  }, [playNote]);

  const parsedNotes = inputValue
    .split(/[\s,]+/)
    .map((n) => n.trim())
    .filter((n) => n.length > 0);

  return (
    <section aria-labelledby="section-fitness" className="space-y-6">
      <div>
        <h2
          id="section-fitness"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-2"
        >
          {t('group2.demo.fitnessScoring')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group2.demo.fitnessScoringDesc')}
        </p>
      </div>

      {/* Input */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-64">
          <label
            htmlFor="fitness-notes-input"
            className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1.5 block"
          >
            {t('group2.demo.enterNotes')}
          </label>
          <input
            id="fitness-notes-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="C D E F G A B"
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-mono
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          />
        </div>
        <button
          onClick={handleCheckFitness}
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {t('group2.demo.checkFitness')}
        </button>
      </div>

      {/* Entered notes display */}
      {parsedNotes.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group2.demo.notesEntered')}:
          </span>
          {parsedNotes.map((note, i) => (
            <button
              key={i}
              onClick={() => handlePlayNote(note)}
              className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
              aria-label={`Play ${note}`}
            >
              {note}
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
          <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <h4 className="font-semibold text-gray-800 dark:text-gray-200">
              {t('group2.demo.topMatches')}
            </h4>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {results.map((result, i) => (
              <div
                key={`${result.scale.tonic}-${result.scale.type}`}
                className="px-5 py-3 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors"
              >
                {/* Rank */}
                <span className="text-sm font-mono text-gray-400 dark:text-gray-500 w-6 text-center">
                  {i + 1}
                </span>

                {/* Scale name */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 dark:text-white">
                    {result.scale.displayName}
                  </div>
                  <div className="flex items-center gap-1 mt-1 flex-wrap">
                    {result.scale.notes.map((note, j) => {
                      const normalized = normalizeNote(note);
                      const isMatched = parsedNotes.some(
                        (input) => normalizeNote(input) === normalized,
                      );
                      return (
                        <span
                          key={j}
                          className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded text-xs font-medium ${
                            isMatched
                              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
                          }`}
                        >
                          {note}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Score */}
                <div className="text-right">
                  <div className={`text-lg font-bold ${
                    result.score === 100
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : result.score >= 70
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {result.score}%
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {result.matchedCount}/{result.totalCount} {t('group2.demo.matchedNotes')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No results message */}
      {results.length === 0 && inputValue.trim().length > 0 && parsedNotes.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          {t('group2.demo.noMatch')}
        </div>
      )}
    </section>
  );
}

// ─── Main Group2Demo Component ───────────────────────────────────────────────

export default function Group2Demo() {
  const { t } = useTranslation();
  const { markVisited } = useProgress();

  useEffect(() => {
    markVisited(2, 'demo');
  }, [markVisited]);

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      {/* Page Title */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group2.demo.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.2.description')}
        </p>
      </header>

      {/* Scale Builder */}
      <ScaleBuilderSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Mode Carousel */}
      <ModeCarouselSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Parallel Mode Explorer */}
      <ParallelModeExplorerSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Scale Fitness Scoring */}
      <ScaleFitnessSection />

      {/* Navigation */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/2/intro"
          className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
        >
          ← {t('groups.2.intro')}
        </Link>
        <Link
          to="/group/2/quiz"
          className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {t('groups.2.quiz')} →
        </Link>
      </div>
    </div>
  );
}
