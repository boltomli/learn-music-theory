import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSharedAudio } from '../context/AudioContext';
import { useProgress } from '../hooks/useProgress';
import { useEffect } from 'react';
import scalesData from '../data/scales.json';

// ─── Types ──────────────────────────────────────────────────────────────────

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

// ─── Helpers ────────────────────────────────────────────────────────────────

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

// ─── Step Indicator Component ────────────────────────────────────────────────

function StepIndicator({ step }: { step: string }) {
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

// ─── Scale Pattern Visual Component ─────────────────────────────────────────

function ScalePatternVisual({
  notes,
  pattern,
  label,
}: {
  notes: string[];
  pattern: number[];
  label: string;
}) {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();
  const labels = patternToLabels(pattern);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5">
      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4">
        {label}
      </h4>
      <div className="flex items-center gap-1 flex-wrap">
        {notes.map((note, i) => (
          <div key={i} className="flex items-center gap-1">
            <button
              onClick={() => playNote(`${note}4`, '8n')}
              className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
              aria-label={`Play ${note}4`}
            >
              {note}
            </button>
            {i < labels.length && (
              <div className="flex flex-col items-center">
                <StepIndicator step={labels[i]} />
                <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                  {labels[i] === 'W'
                    ? t('group2.intro.wholeStep')
                    : labels[i] === 'H'
                      ? t('group2.intro.halfStep')
                      : t('group2.intro.augmentedSecond')}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pattern string */}
      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
        <code className="text-sm font-mono text-gray-600 dark:text-gray-400">
          {labels.join('-')}
        </code>
      </div>
    </div>
  );
}

// ─── Mode Card Component ────────────────────────────────────────────────────

function ModeCard({
  mode,
  index,
}: {
  mode: ScaleEntry;
  index: number;
}) {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();

  const modeType = mode.type;
  const labels = patternToLabels(mode.pattern);

  const modeKey = modeType.toLowerCase().replace(/\s+/g, '') as
    | 'ionian'
    | 'dorian'
    | 'phrygian'
    | 'lydian'
    | 'mixolydian'
    | 'aeolian'
    | 'locrian';

  const modeNames: Record<string, string> = {
    ionian: 'Ionian',
    dorian: 'Dorian',
    phrygian: 'Phrygian',
    lydian: 'Lydian',
    mixolydian: 'Mixolydian',
    aeolian: 'Aeolian',
    locrian: 'Locrian',
  };

  // Roman numeral for the starting degree
  const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

  const playScale = async () => {
    for (const note of mode.notesWithOctave) {
      await playNote(note, '8n');
      await new Promise((r) => setTimeout(r, 300));
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
            {romanNumerals[index]}
          </span>
          <h4 className="text-lg font-bold text-gray-900 dark:text-white">
            {t(`group2.intro.${modeKey}`)}
          </h4>
        </div>
        <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
          {modeNames[modeType]}
        </span>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
        {t(`group2.intro.${modeKey}Desc`)}
      </p>

      {/* Notes */}
      <div className="flex items-center gap-1 mb-3 flex-wrap">
        {mode.notes.map((note, i) => (
          <span
            key={i}
            className="inline-flex items-center justify-center px-2 py-1 rounded bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            {note}
          </span>
        ))}
      </div>

      {/* Pattern */}
      <div className="flex items-center gap-1 mb-3">
        {labels.map((label, i) => (
          <StepIndicator key={i} step={label} />
        ))}
      </div>

      {/* Play button */}
      <button
        onClick={playScale}
        className="w-full px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        aria-label={`Play ${mode.displayName} scale`}
      >
        ▶ Play Scale
      </button>
    </div>
  );
}

// ─── Scale Degree Table Component ───────────────────────────────────────────

function ScaleDegreeTable({ scale }: { scale: ScaleEntry }) {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();

  const degreeKeys = [
    'degreeTonic',
    'degreeSupertonic',
    'degreeMediant',
    'degreeSubdominant',
    'degreeDominant',
    'degreeSubmediant',
    'degreeLeadingTone',
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-indigo-200 dark:border-indigo-800">
            <th className="py-2 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              #
            </th>
            <th className="py-2 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group2.intro.majorScaleExample')}
            </th>
            <th className="py-2 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              Name
            </th>
            <th className="py-2 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              Description
            </th>
          </tr>
        </thead>
        <tbody>
          {scale.degrees.map((deg, i) => (
            <tr
              key={deg.degree}
              className="border-b border-gray-100 dark:border-gray-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer"
              onClick={() => playNote(`${deg.note}4`, '8n')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  playNote(`${deg.note}4`, '8n');
                }
              }}
            >
              <td className="py-2.5 px-3 font-mono text-gray-500 dark:text-gray-400">
                {deg.degree}
              </td>
              <td className="py-2.5 px-3 font-bold text-indigo-700 dark:text-indigo-300">
                {deg.note}
              </td>
              <td className="py-2.5 px-3 font-medium text-purple-600 dark:text-purple-400">
                {t(`group2.intro.${degreeKeys[i]}`)}
              </td>
              <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                {t(`group2.intro.${degreeKeys[i]}Desc`)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Group2Intro Component ─────────────────────────────────────────────

export default function Group2Intro() {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();
  const { markVisited } = useProgress();

  // Mark this page as visited
  useEffect(() => {
    markVisited(2, 'intro');
  }, [markVisited]);

  // Get C scale examples from data
  const cMajor = getScale('C', 'major');
  const cNaturalMinor = getScale('C', 'minor');
  const cHarmonicMinor = getScale('C', 'harmonic minor');

  // Get all C modes
  const cModes = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian']
    .map((type) => getScale('C', type))
    .filter((s): s is ScaleEntry => s !== undefined);

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Page Title */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group2.intro.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.2.description')}
        </p>
      </header>

      {/* ─── Section 1: What is a Scale? (VAL-G2I-005) ──────────────── */}
      <section aria-labelledby="section-scale-definition">
        <h2
          id="section-scale-definition"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group2.intro.scaleDefinition')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
          {t('group2.intro.scaleDefinitionDesc')}
        </p>

        {/* Visual: C major notes as an ordered set */}
        {cMajor && (
          <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5">
            <h4 className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 mb-3">
              {t('group2.intro.majorScaleExample')}
            </h4>
            <div className="flex items-center gap-2 flex-wrap">
              {cMajor.notes.map((note, i) => (
                <div key={i} className="flex items-center gap-2">
                  <button
                    onClick={() => playNote(`${note}4`, '8n')}
                    className="w-12 h-12 rounded-xl bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 flex items-center justify-center text-lg font-bold text-indigo-700 dark:text-indigo-300 hover:shadow-md hover:scale-105 transition-all"
                    aria-label={`Play ${note}4`}
                  >
                    {note}
                  </button>
                  {i < cMajor.notes.length - 1 && (
                    <span className="text-gray-400 dark:text-gray-500 text-lg">→</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ─── Section 2: Major Scale (VAL-G2I-001) ────────────────────── */}
      <section aria-labelledby="section-major-scale">
        <h2
          id="section-major-scale"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group2.intro.majorScale')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
          {t('group2.intro.majorScaleDesc')}
        </p>

        {/* Step legend */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2">
            <StepIndicator step="W" />
            <div>
              <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                {t('group2.intro.wholeStep')}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {t('group2.intro.wholeStepDesc')}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StepIndicator step="H" />
            <div>
              <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                {t('group2.intro.halfStep')}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {t('group2.intro.halfStepDesc')}
              </div>
            </div>
          </div>
        </div>

        {/* C Major pattern visualization */}
        {cMajor && (
          <ScalePatternVisual
            notes={cMajor.notes}
            pattern={cMajor.pattern}
            label={t('group2.intro.majorScalePattern')}
          />
        )}
      </section>

      {/* ─── Section 3: Minor Scales (VAL-G2I-002) ──────────────────── */}
      <section aria-labelledby="section-minor-scales">
        <h2
          id="section-minor-scales"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group2.intro.naturalMinor')} & {t('group2.intro.harmonicMinor')}
        </h2>

        {/* Natural Minor */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
            {t('group2.intro.naturalMinor')}
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
            {t('group2.intro.naturalMinorDesc')}
          </p>

          {cNaturalMinor && (
            <ScalePatternVisual
              notes={cNaturalMinor.notes}
              pattern={cNaturalMinor.pattern}
              label={t('group2.intro.naturalMinorPattern')}
            />
          )}
        </div>

        {/* Harmonic Minor */}
        <div>
          <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
            {t('group2.intro.harmonicMinor')}
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
            {t('group2.intro.harmonicMinorDesc')}
          </p>

          {/* Augmented 2nd explanation */}
          <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20 p-4 mb-4">
            <div className="flex items-start gap-3">
              <StepIndicator step="A2" />
              <div>
                <h4 className="text-sm font-semibold text-rose-700 dark:text-rose-300 mb-1">
                  {t('group2.intro.augmentedSecond')}
                </h4>
                <p className="text-sm text-rose-600 dark:text-rose-400">
                  {t('group2.intro.augmentedSecondDesc')}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-4 mb-4">
            <p className="text-sm text-amber-700 dark:text-amber-300 font-medium">
              ✦ {t('group2.intro.harmonicMinorFeature')}
            </p>
          </div>

          {cHarmonicMinor && (
            <ScalePatternVisual
              notes={cHarmonicMinor.notes}
              pattern={cHarmonicMinor.pattern}
              label={t('group2.intro.harmonicMinorPattern')}
            />
          )}
        </div>
      </section>

      {/* ─── Section 4: The 7 Church Modes (VAL-G2I-003) ────────────── */}
      <section aria-labelledby="section-church-modes">
        <h2
          id="section-church-modes"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group2.intro.churchModes')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group2.intro.churchModesDesc')}
        </p>

        {/* Mode legend */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2">
            <StepIndicator step="W" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t('group2.intro.wholeStep')} (2 semitones)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <StepIndicator step="H" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t('group2.intro.halfStep')} (1 semitone)
            </span>
          </div>
        </div>

        {/* Mode cards grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cModes.map((mode, i) => (
            <ModeCard key={mode.type} mode={mode} index={i} />
          ))}
        </div>
      </section>

      {/* ─── Section 5: Scale Degree Names (VAL-G2I-004) ────────────── */}
      <section aria-labelledby="section-scale-degrees">
        <h2
          id="section-scale-degrees"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group2.intro.scaleDegrees')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group2.intro.scaleDegreesDesc')}
        </p>

        {/* Scale degree table using C major */}
        {cMajor && <ScaleDegreeTable scale={cMajor} />}
      </section>

      {/* ─── Navigation ───────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/2/demo"
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {t('groups.2.demo')} →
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
