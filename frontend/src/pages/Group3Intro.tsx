import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSharedAudio } from '../context/AudioContext';
import { useProgress } from '../hooks/useProgress';
import { useEffect } from 'react';
import intervalsData from '../data/intervals.json';
import chordsData from '../data/chords.json';

// ─── Types ──────────────────────────────────────────────────────────────────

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

const allIntervals = intervalsData.data as IntervalEntry[];
const allChords = chordsData.data as ChordEntry[];

// ─── Helpers ────────────────────────────────────────────────────────────────

function getCChord(type: string): ChordEntry | undefined {
  return allChords.find((c) => c.root === 'C' && c.type === type);
}

/** Rotate notes array for inversions */
function getInversion(notes: string[], inversion: number): string[] {
  const len = notes.length;
  const rotated: string[] = [];
  for (let i = 0; i < len; i++) {
    rotated.push(notes[(i + inversion) % len]);
  }
  return rotated;
}

// ─── Interval Quality Badge ─────────────────────────────────────────────────

function QualityBadge({ quality }: { quality: string }) {
  const colors: Record<string, string> = {
    perfect:
      'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    major:
      'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
    minor:
      'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700',
    'augmented/diminished':
      'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700',
  };
  const cls =
    colors[quality] ||
    'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium ${cls}`}
    >
      {quality}
    </span>
  );
}

// ─── Consonance Badge ───────────────────────────────────────────────────────

function ConsonanceBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    perfect:
      'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
    imperfect:
      'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
    dissonant:
      'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300',
  };
  const cls =
    colors[level] ||
    'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${cls}`}
    >
      {level}
    </span>
  );
}

// ─── Interval Table Component ───────────────────────────────────────────────

function IntervalTable() {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();

  // Map interval names to i18n keys
  const intervalKeys: Record<string, string> = {
    Unison: 'unison',
    'Minor Second': 'minorSecond',
    'Major Second': 'majorSecond',
    'Minor Third': 'minorThird',
    'Major Third': 'majorThird',
    'Perfect Fourth': 'perfectFourth',
    Tritone: 'tritone',
    'Perfect Fifth': 'perfectFifth',
    'Minor Sixth': 'minorSixth',
    'Major Sixth': 'majorSixth',
    'Minor Seventh': 'minorSeventh',
    'Major Seventh': 'majorSeventh',
    Octave: 'octave',
  };

  // Parse example to get two notes for playback
  const parseExample = (example: string): [string, string] | null => {
    const parts = example.split(' to ');
    if (parts.length === 2) return [parts[0].trim(), parts[1].trim()];
    return null;
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20">
            <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group3.intro.semitones')}
            </th>
            <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group3.intro.intervalName')}
            </th>
            <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group3.intro.shortNameLabel')}
            </th>
            <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group3.intro.qualityLabel')}
            </th>
            <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group3.intro.consonanceLabel')}
            </th>
            <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group3.intro.example')}
            </th>
          </tr>
        </thead>
        <tbody>
          {allIntervals.map((interval) => {
            const i18nKey = intervalKeys[interval.name];
            const notes = parseExample(interval.example);
            return (
              <tr
                key={interval.semitones}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer"
                onClick={() => {
                  if (notes) {
                    playNote(notes[0], '8n');
                    setTimeout(() => playNote(notes[1], '8n'), 200);
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (notes) {
                      playNote(notes[0], '8n');
                      setTimeout(() => playNote(notes[1], '8n'), 200);
                    }
                  }
                }}
              >
                <td className="py-2.5 px-3 font-mono text-gray-500 dark:text-gray-400">
                  {interval.semitones}
                </td>
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">
                  {i18nKey ? t(`group3.intro.${i18nKey}`) : interval.name}
                </td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                  {interval.shortName}
                </td>
                <td className="py-2.5 px-3">
                  <QualityBadge quality={interval.quality} />
                </td>
                <td className="py-2.5 px-3">
                  <ConsonanceBadge level={interval.consonance} />
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400 font-mono text-xs">
                  {interval.example}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Consonance Category Card ───────────────────────────────────────────────

function ConsonanceCard({
  title,
  description,
  intervals,
  color,
}: {
  title: string;
  description: string;
  intervals: string[];
  color: 'emerald' | 'amber' | 'rose';
}) {
  const colorMap = {
    emerald: {
      border: 'border-emerald-200 dark:border-emerald-800',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      heading: 'text-emerald-800 dark:text-emerald-200',
      badge:
        'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    },
    amber: {
      border: 'border-amber-200 dark:border-amber-800',
      bg: 'bg-amber-50 dark:bg-amber-900/20',
      heading: 'text-amber-800 dark:text-amber-200',
      badge:
        'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700',
    },
    rose: {
      border: 'border-rose-200 dark:border-rose-800',
      bg: 'bg-rose-50 dark:bg-rose-900/20',
      heading: 'text-rose-800 dark:text-rose-200',
      badge:
        'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700',
    },
  };
  const c = colorMap[color];

  return (
    <div
      className={`rounded-xl border ${c.border} ${c.bg} p-5 hover:shadow-md transition-shadow`}
    >
      <h3 className={`text-lg font-bold ${c.heading} mb-2`}>{title}</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
        {description}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {intervals.map((name) => (
          <span
            key={name}
            className={`inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium ${c.badge}`}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Triad Card Component ───────────────────────────────────────────────────

function TriadCard({
  chord,
  titleKey,
  descKey,
  formula,
}: {
  chord: ChordEntry | undefined;
  titleKey: string;
  descKey: string;
  formula: string;
}) {
  const { t } = useTranslation();
  const { playChord } = useSharedAudio();

  if (!chord) return null;

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-lg font-bold text-gray-900 dark:text-white">
          {t(`group3.intro.${titleKey}`)}
        </h4>
        <span className="text-sm font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-900/20 px-2 py-0.5 rounded">
          {chord.symbol}
        </span>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
        {t(`group3.intro.${descKey}`)}
      </p>

      {/* Notes */}
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        {chord.notes.map((note, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 text-sm font-bold text-indigo-700 dark:text-indigo-300">
              {note}
            </span>
            {i < chord.notes.length - 1 && (
              <span className="text-gray-400 dark:text-gray-500 text-xs">+</span>
            )}
          </div>
        ))}
      </div>

      {/* Formula */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {t('group3.intro.formula')}:
        </span>
        <code className="text-xs font-mono text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-2 py-0.5 rounded">
          {formula}
        </code>
      </div>

      {/* Intervals (semitones) */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {t('group3.intro.intervals')}:
        </span>
        <code className="text-xs font-mono text-gray-600 dark:text-gray-400">
          [{chord.semitonesFromRoot.join(', ')}]
        </code>
      </div>

      {/* Play button */}
      <button
        onClick={() => playChord(chord.notesWithOctave, '2n')}
        className="w-full px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        aria-label={`Play ${chord.displayName}`}
      >
        ▶ {t('group3.intro.playChord')}
      </button>
    </div>
  );
}

// ─── Seventh Chord Card Component ──────────────────────────────────────────

function SeventhChordCard({
  chord,
  titleKey,
  descKey,
  formula,
}: {
  chord: ChordEntry | undefined;
  titleKey: string;
  descKey: string;
  formula: string;
}) {
  const { t } = useTranslation();
  const { playChord } = useSharedAudio();

  if (!chord) return null;

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-lg font-bold text-gray-900 dark:text-white">
          {t(`group3.intro.${titleKey}`)}
        </h4>
        <span className="text-sm font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-900/20 px-2 py-0.5 rounded">
          {chord.symbol}
        </span>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
        {t(`group3.intro.${descKey}`)}
      </p>

      {/* Notes */}
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        {chord.notes.map((note, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 text-sm font-bold text-purple-700 dark:text-purple-300">
              {note}
            </span>
            {i < chord.notes.length - 1 && (
              <span className="text-gray-400 dark:text-gray-500 text-xs">+</span>
            )}
          </div>
        ))}
      </div>

      {/* Formula */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {t('group3.intro.formula')}:
        </span>
        <code className="text-xs font-mono text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-2 py-0.5 rounded">
          {formula}
        </code>
      </div>

      {/* Intervals (semitones) */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {t('group3.intro.intervals')}:
        </span>
        <code className="text-xs font-mono text-gray-600 dark:text-gray-400">
          [{chord.semitonesFromRoot.join(', ')}]
        </code>
      </div>

      {/* Play button */}
      <button
        onClick={() => playChord(chord.notesWithOctave, '2n')}
        className="w-full px-3 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
        aria-label={`Play ${chord.displayName}`}
      >
        ▶ {t('group3.intro.playChord')}
      </button>
    </div>
  );
}

// ─── Inversion Example Component ────────────────────────────────────────────

function InversionExample({
  rootNotes,
  chordSymbol,
  label,
  inversionIndex,
}: {
  rootNotes: string[];
  chordSymbol: string;
  label: string;
  inversionIndex: number;
}) {
  const { playChord } = useSharedAudio();
  const inverted = getInversion(rootNotes, inversionIndex);

  // Add octave numbers for playback
  const baseOctave = 4;
  const withOctave = inverted.map((note, i) => {
    // Simple heuristic: if note seems lower than previous, bump octave
    return `${note}${baseOctave + (i > 0 && inverted[i] < inverted[i - 1] ? 1 : 0)}`;
  });

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
      <h5 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {label}
      </h5>
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        {inverted.map((note, i) => (
          <div key={i} className="flex items-center gap-1">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 text-sm font-bold text-indigo-700 dark:text-indigo-300">
              {note}
            </span>
            {i === 0 && (
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium ml-0.5">
                bass
              </span>
            )}
            {i < inverted.length - 1 && (
              <span className="text-gray-400 dark:text-gray-500 text-xs">-</span>
            )}
          </div>
        ))}
      </div>
      <button
        onClick={() => playChord(withOctave, '2n')}
        className="w-full px-2 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        aria-label={`Play ${label} ${chordSymbol}`}
      >
        ▶ Play
      </button>
    </div>
  );
}

// ─── Voicing Example Component ──────────────────────────────────────────────

function VoicingExample({
  notes,
  label,
  description,
}: {
  notes: string[];
  label: string;
  description: string;
}) {
  const { playChord } = useSharedAudio();

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
      <h5 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
        {label}
      </h5>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
        {description}
      </p>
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
        onClick={() => playChord(notes, '2n')}
        className="w-full px-2 py-1.5 text-xs bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        aria-label={`Play ${label}`}
      >
        ▶ Play
      </button>
    </div>
  );
}

// ─── Main Group3Intro Component ─────────────────────────────────────────────

export default function Group3Intro() {
  const { t } = useTranslation();
  const { markVisited } = useProgress();

  useEffect(() => {
    markVisited(3, 'intro');
  }, [markVisited]);

  // Get C chords for examples
  const cMajor = getCChord('major');
  const cMinor = getCChord('minor');
  const cDim = getCChord('diminished');
  const cAug = getCChord('augmented');
  const cMaj7 = getCChord('major 7th');
  const cM7 = getCChord('minor 7th');
  const cDom7 = getCChord('dominant 7th');
  const cDim7 = getCChord('diminished 7th');
  const cHalfDim = getCChord('half-diminished 7th');

  // Interval categories for consonance section — use short names as labels
  const perfectLabels = allIntervals
    .filter((i) => i.consonance === 'perfect')
    .map((i) => `${i.shortName} (${i.name})`);
  const imperfectLabels = allIntervals
    .filter((i) => i.consonance === 'imperfect')
    .map((i) => `${i.shortName} (${i.name})`);
  const dissonantLabels = allIntervals
    .filter((i) => i.consonance === 'dissonant')
    .map((i) => `${i.shortName} (${i.name})`);

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* ─── Page Title ──────────────────────────────────────────────── */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group3.intro.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.3.description')}
        </p>
      </header>

      {/* ─── Section 1: Interval Terminology (VAL-G3I-001) ────────── */}
      <section aria-labelledby="section-interval-terminology">
        <h2
          id="section-interval-terminology"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group3.intro.intervalTerminology')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
          {t('group3.intro.intervalTerminologyDesc')}
        </p>

        {/* Semitone explanation */}
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5 mb-6">
          <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2">
            {t('group3.intro.semitone')}
          </h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            {t('group3.intro.semitoneDesc')}
          </p>
        </div>

        {/* Interval quality legend */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <QualityBadge quality="perfect" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t('group3.intro.qualityPerfect')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <QualityBadge quality="major" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t('group3.intro.qualityMajor')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <QualityBadge quality="minor" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t('group3.intro.qualityMinor')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <QualityBadge quality="augmented/diminished" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t('group3.intro.qualityAugDim')}
            </span>
          </div>
        </div>

        {/* Complete interval table */}
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
          {t('group3.intro.intervalTable')}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          {t('group3.intro.intervalTableDesc')}
        </p>
        <IntervalTable />
      </section>

      {/* ─── Section 2: Consonance vs Dissonance (VAL-G3I-002) ────── */}
      <section aria-labelledby="section-consonance">
        <h2
          id="section-consonance"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group3.intro.consonance')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group3.intro.consonanceDesc')}
        </p>

        <div className="grid sm:grid-cols-3 gap-4">
          <ConsonanceCard
            title={t('group3.intro.perfectConsonance')}
            description={t('group3.intro.perfectConsonanceDesc')}
            intervals={perfectLabels}
            color="emerald"
          />
          <ConsonanceCard
            title={t('group3.intro.imperfectConsonance')}
            description={t('group3.intro.imperfectConsonanceDesc')}
            intervals={imperfectLabels}
            color="amber"
          />
          <ConsonanceCard
            title={t('group3.intro.dissonanceCategory')}
            description={t('group3.intro.dissonanceCategoryDesc')}
            intervals={dissonantLabels}
            color="rose"
          />
        </div>

        {/* Additional explanation */}
        <div className="mt-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-4">
          <p className="text-sm text-amber-700 dark:text-amber-300 font-medium">
            ✦ {t('group3.intro.consonanceInsight')}
          </p>
        </div>
      </section>

      {/* ─── Section 3: Triads (VAL-G3I-003) ───────────────────────── */}
      <section aria-labelledby="section-triads">
        <h2
          id="section-triads"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group3.intro.triads')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group3.intro.triadsDesc')}
        </p>

        {/* Triad formula explanation */}
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/20 p-4 mb-6">
          <p className="text-sm text-indigo-700 dark:text-indigo-300">
            {t('group3.intro.triadFormulaNote')}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <TriadCard
            chord={cMajor}
            titleKey="majorTriad"
            descKey="majorTriadDesc"
            formula="R + M3 + m3"
          />
          <TriadCard
            chord={cMinor}
            titleKey="minorTriad"
            descKey="minorTriadDesc"
            formula="R + m3 + M3"
          />
          <TriadCard
            chord={cDim}
            titleKey="diminishedTriad"
            descKey="diminishedTriadDesc"
            formula="R + m3 + m3"
          />
          <TriadCard
            chord={cAug}
            titleKey="augmentedTriad"
            descKey="augmentedTriadDesc"
            formula="R + M3 + M3"
          />
        </div>
      </section>

      {/* ─── Section 4: Seventh Chords (VAL-G3I-004) ──────────────── */}
      <section aria-labelledby="section-seventh-chords">
        <h2
          id="section-seventh-chords"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group3.intro.seventhChords')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group3.intro.seventhChordsDesc')}
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SeventhChordCard
            chord={cMaj7}
            titleKey="maj7"
            descKey="maj7Desc"
            formula="R + M3 + m3 + M3"
          />
          <SeventhChordCard
            chord={cM7}
            titleKey="min7"
            descKey="min7Desc"
            formula="R + m3 + M3 + m3"
          />
          <SeventhChordCard
            chord={cDom7}
            titleKey="dom7"
            descKey="dom7Desc"
            formula="R + M3 + m3 + m3"
          />
          <SeventhChordCard
            chord={cDim7}
            titleKey="dim7"
            descKey="dim7Desc"
            formula="R + m3 + m3 + m3"
          />
          <SeventhChordCard
            chord={cHalfDim}
            titleKey="halfDim7"
            descKey="halfDimDesc"
            formula="R + m3 + m3 + M3"
          />
        </div>
      </section>

      {/* ─── Section 5: Inversions & Voicings (VAL-G3I-005) ──────── */}
      <section aria-labelledby="section-inversions-voicings">
        <h2
          id="section-inversions-voicings"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group3.intro.inversions')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group3.intro.inversionsDesc')}
        </p>

        {/* ── Inversions Subsection ── */}
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
          {t('group3.intro.inversionsSection')}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
          {t('group3.intro.inversionsSectionDesc')}
        </p>

        {/* Triad inversions example (C Major) */}
        {cMajor && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
              {t('group3.intro.triadInversions')} — C {t('group3.intro.majorTriad')}
            </h4>
            <div className="grid sm:grid-cols-3 gap-3">
              <InversionExample
                rootNotes={cMajor.notes}
                chordSymbol="C"
                label={t('group3.intro.rootPosition')}
                inversionIndex={0}
              />
              <InversionExample
                rootNotes={cMajor.notes}
                chordSymbol="C/E"
                label={t('group3.intro.firstInversion')}
                inversionIndex={1}
              />
              <InversionExample
                rootNotes={cMajor.notes}
                chordSymbol="C/G"
                label={t('group3.intro.secondInversion')}
                inversionIndex={2}
              />
            </div>
          </div>
        )}

        {/* Seventh chord inversions example (Cmaj7) */}
        {cMaj7 && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
              {t('group3.intro.seventhChordInversions')} — Cmaj7
            </h4>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <InversionExample
                rootNotes={cMaj7.notes}
                chordSymbol="Cmaj7"
                label={t('group3.intro.rootPosition')}
                inversionIndex={0}
              />
              <InversionExample
                rootNotes={cMaj7.notes}
                chordSymbol="Cmaj7/E"
                label={t('group3.intro.firstInversion')}
                inversionIndex={1}
              />
              <InversionExample
                rootNotes={cMaj7.notes}
                chordSymbol="Cmaj7/G"
                label={t('group3.intro.secondInversion')}
                inversionIndex={2}
              />
              <InversionExample
                rootNotes={cMaj7.notes}
                chordSymbol="Cmaj7/B"
                label={t('group3.intro.thirdInversion')}
                inversionIndex={3}
              />
            </div>
          </div>
        )}

        {/* ── Voicings Subsection ── */}
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2 mt-8">
          {t('group3.intro.voicingsSection')}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
          {t('group3.intro.voicingsSectionDesc')}
        </p>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <VoicingExample
            notes={['C4', 'E4', 'G4', 'B4']}
            label={t('group3.intro.closeVoicing')}
            description={t('group3.intro.closeVoicingDesc')}
          />
          <VoicingExample
            notes={['C4', 'G4', 'E5', 'B5']}
            label={t('group3.intro.openVoicing')}
            description={t('group3.intro.openVoicingDesc')}
          />
          <VoicingExample
            notes={['G3', 'C4', 'E4', 'B4']}
            label={t('group3.intro.drop2')}
            description={t('group3.intro.drop2Desc')}
          />
          <VoicingExample
            notes={['E3', 'C4', 'G4', 'B4']}
            label={t('group3.intro.drop3')}
            description={t('group3.intro.drop3Desc')}
          />
        </div>

        {/* ── Chord Symbols Subsection ── */}
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2 mt-8">
          {t('group3.intro.chordSymbols')}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
          {t('group3.intro.chordSymbolsDesc')}
        </p>

        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20">
                <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                  {t('group3.intro.chordType')}
                </th>
                <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                  {t('group3.intro.symbol')}
                </th>
                <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                  {t('group3.intro.example')}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.majorTriad')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">C, Cmaj</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">C, G, F</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.minorTriad')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">Cm, Cmin</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">Cm, Am, Dm</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.diminishedTriad')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">Cdim, C°</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">Cdim, B°</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.augmentedTriad')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">Caug, C+</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">Caug, Gaug</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.maj7')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">Cmaj7, CΔ7</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">Cmaj7, Fmaj7</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.min7')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">Cm7, C-7</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">Dm7, Am7</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.dom7')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">C7</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">G7, D7, A7</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.dim7')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">Cdim7, C°7</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">Bdim7</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.halfDim7')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">Cm7♭5, Cø7</td>
                <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-400">Bm7♭5</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ── Figured Bass Subsection ── */}
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
          {t('group3.intro.figuredBass')}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
          {t('group3.intro.figuredBassDesc')}
        </p>

        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20">
                <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                  {t('group3.intro.position')}
                </th>
                <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                  {t('group3.intro.triadFigures')}
                </th>
                <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                  {t('group3.intro.seventhChordFigures')}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.rootPosition')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">5/3</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">7/5/3</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.firstInversion')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">6/3</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">6/5</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.secondInversion')}</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">6/4</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">4/3</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">{t('group3.intro.thirdInversion')}</td>
                <td className="py-2.5 px-3 text-gray-400 dark:text-gray-500">—</td>
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400">4/2</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ─── Navigation ───────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/3/demo"
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {t('groups.3.demo')} →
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
