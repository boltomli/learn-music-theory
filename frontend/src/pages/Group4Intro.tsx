import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress';
import { useEffect } from 'react';
import keysData from '../data/keys.json';

// ─── Types ──────────────────────────────────────────────────────────────────

interface DiatonicChord {
  degree: string;
  chord: string;
  quality: string;
  fullName: string;
}

interface KeySignature {
  sharps: number;
  flats: number;
  accidentals: string[];
}

interface KeyEntry {
  tonic: string;
  mode: string;
  name: string;
  signature: KeySignature;
  notes: string[];
  diatonicChords: DiatonicChord[];
  seventhChords: DiatonicChord[];
  relative: string;
  parallel: string;
  commonProgressions: Record<
    string,
    { chords: string[]; description: string }
  >;
}

const allKeys = keysData.data as KeyEntry[];

// ─── Helpers ────────────────────────────────────────────────────────────────

function getKey(tonic: string, mode: string): KeyEntry | undefined {
  return allKeys.find((k) => k.tonic === tonic && k.mode === mode);
}

const sharpMajorKeys = allKeys
  .filter((k) => k.mode === 'major' && k.signature.sharps > 0)
  .sort((a, b) => a.signature.sharps - b.signature.sharps);

const flatMajorKeys = allKeys
  .filter((k) => k.mode === 'major' && k.signature.flats > 0)
  .sort((a, b) => a.signature.flats - b.signature.flats);

const cMajor = getKey('C', 'major');

// ─── Info Box Component ─────────────────────────────────────────────────────

function InfoBox({
  children,
  color = 'indigo',
}: {
  children: React.ReactNode;
  color?: 'indigo' | 'emerald' | 'amber' | 'purple';
}) {
  const colorMap = {
    indigo:
      'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/20',
    emerald:
      'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20',
    amber:
      'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20',
    purple:
      'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/20',
  };
  return (
    <div
      className={`rounded-xl border ${colorMap[color]} p-4 mb-6`}
    >
      {children}
    </div>
  );
}

// ─── Quality Badge ──────────────────────────────────────────────────────────

function QualityBadge({ quality }: { quality: string }) {
  const colors: Record<string, string> = {
    major:
      'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
    minor:
      'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700',
    diminished:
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

// ─── Key Signatures Section ─────────────────────────────────────────────────

function KeySignaturesSection() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="section-key-signatures">
      <h2
        id="section-key-signatures"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group4.intro.keySignatures')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group4.intro.keySignaturesDesc')}
      </p>

      {/* How it works */}
      <InfoBox color="indigo">
        <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2">
          {t('group4.intro.keySignatureHowItWorks')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group4.intro.keySignatureHowItWorksDesc')}
        </p>
      </InfoBox>

      {/* Order of accidentals */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
            {t('group4.intro.orderOfSharps')}
          </h4>
          <div className="flex items-center gap-1.5 flex-wrap">
            {['F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'E♯', 'B♯'].map((note, i) => (
              <span key={note} className="flex items-center gap-1">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm font-bold text-blue-700 dark:text-blue-300 font-mono">
                  {note}
                </span>
                {i < 6 && (
                  <span className="text-gray-400 dark:text-gray-500 text-xs">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
            {t('group4.intro.orderOfFlats')}
          </h4>
          <div className="flex items-center gap-1.5 flex-wrap">
            {['B♭', 'E♭', 'A♭', 'D♭', 'G♭', 'C♭', 'F♭'].map((note, i) => (
              <span key={note} className="flex items-center gap-1">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 text-sm font-bold text-purple-700 dark:text-purple-300 font-mono">
                  {note}
                </span>
                {i < 6 && (
                  <span className="text-gray-400 dark:text-gray-500 text-xs">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* C Major note */}
      <InfoBox color="emerald">
        <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
          ♦ {t('group4.intro.keySignatureDiagramNote')}
        </p>
      </InfoBox>

      {/* Sharp keys table */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
        {t('group4.intro.sharpKeysTable')}
      </h3>
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20">
              <th className="py-2.5 px-3 text-left text-blue-700 dark:text-blue-300 font-semibold">
                {t('group4.intro.keyColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-blue-700 dark:text-blue-300 font-semibold">
                # {t('group4.intro.accidentalsColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-blue-700 dark:text-blue-300 font-semibold">
                {t('group4.intro.accidentalsColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-blue-700 dark:text-blue-300 font-semibold">
                {t('group4.intro.relativeMinorColumn')}
              </th>
            </tr>
          </thead>
          <tbody>
            {/* C Major - no sharps */}
            <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors">
              <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white font-mono">
                C Major
              </td>
              <td className="py-2.5 px-3 text-gray-500 dark:text-gray-400">0</td>
              <td className="py-2.5 px-3 text-gray-400 dark:text-gray-500 text-xs italic">
                {t('group4.intro.noSharpsOrFlats')}
              </td>
              <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                A minor
              </td>
            </tr>
            {sharpMajorKeys.map((key) => (
              <tr
                key={key.name}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white font-mono">
                  {key.name}
                </td>
                <td className="py-2.5 px-3 font-mono text-blue-600 dark:text-blue-400 font-bold">
                  {key.signature.sharps}
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-1 flex-wrap">
                    {key.signature.accidentals.map((acc) => (
                      <span
                        key={acc}
                        className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold"
                      >
                        {acc}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                  {key.relative}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Flat keys table */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
        {t('group4.intro.flatKeysTable')}
      </h3>
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/20">
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.keyColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                ♭ {t('group4.intro.accidentalsColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.accidentalsColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.relativeMinorColumn')}
              </th>
            </tr>
          </thead>
          <tbody>
            {flatMajorKeys.map((key) => (
              <tr
                key={key.name}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-purple-50/50 dark:hover:bg-purple-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white font-mono">
                  {key.name}
                </td>
                <td className="py-2.5 px-3 font-mono text-purple-600 dark:text-purple-400 font-bold">
                  {key.signature.flats}
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-1 flex-wrap">
                    {key.signature.accidentals.map((acc) => (
                      <span
                        key={acc}
                        className="inline-flex items-center px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-mono font-bold"
                      >
                        {acc}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                  {key.relative}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ─── Diatonic Chords Section ────────────────────────────────────────────────

function DiatonicChordsSection() {
  const { t } = useTranslation();

  if (!cMajor) return null;

  return (
    <section aria-labelledby="section-diatonic-chords">
      <h2
        id="section-diatonic-chords"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group4.intro.diatonicChords')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group4.intro.diatonicChordsDesc')}
      </p>

      {/* Roman Numeral Explanation */}
      <InfoBox color="indigo">
        <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2">
          {t('group4.intro.romanNumeralExplanation')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
          {t('group4.intro.romanNumeralExplanationDesc')}
        </p>
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-lg">
              I IV V
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              → {t('group4.intro.uppercaseMajorDesc')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-purple-600 dark:text-purple-400 text-lg">
              ii iii vi
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              → {t('group4.intro.lowercaseMinorDesc')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400 text-lg">
              vii°
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              → {t('group4.intro.diminishedSymbolDesc')}
            </span>
          </div>
        </div>
      </InfoBox>

      {/* Diatonic pattern description */}
      <InfoBox color="emerald">
        <h3 className="text-base font-semibold text-emerald-800 dark:text-emerald-200 mb-1">
          {t('group4.intro.diatonicPattern')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300">
          {t('group4.intro.diatonicPatternDesc')}
        </p>
      </InfoBox>

      {/* Diatonic chords table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20">
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group4.intro.degreeColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group4.intro.numeralColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                Chord
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group4.intro.qualityColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group4.intro.functionColumn')}
              </th>
            </tr>
          </thead>
          <tbody>
            {cMajor.diatonicChords.map((dc, i) => {
              const functionKeys = [
                'degreeI',
                'degreeII',
                'degreeIII',
                'degreeIV',
                'degreeV',
                'degreeVI',
                'degreeVII',
              ];
              return (
                <tr
                  key={dc.degree}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors"
                >
                  <td className="py-2.5 px-3 font-mono text-gray-500 dark:text-gray-400 font-bold">
                    {i + 1}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400 font-bold text-lg">
                    {dc.degree}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">
                    {dc.fullName}
                  </td>
                  <td className="py-2.5 px-3">
                    <QualityBadge quality={dc.quality} />
                  </td>
                  <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400 text-sm">
                    {t(`group4.intro.${functionKeys[i]}`)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Seventh chords */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {t('group4.intro.seventhChordsInKey')}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        {t('group4.intro.seventhChordsInKeyDesc')}
      </p>
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/20">
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.numeralColumn')}
              </th>
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                Chord
              </th>
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.qualityColumn')}
              </th>
            </tr>
          </thead>
          <tbody>
            {cMajor.seventhChords.map((dc) => (
              <tr
                key={dc.degree}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-purple-50/50 dark:hover:bg-purple-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-mono text-purple-600 dark:text-purple-400 font-bold text-lg">
                  {dc.degree}
                </td>
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">
                  {dc.fullName}
                </td>
                <td className="py-2.5 px-3">
                  <QualityBadge quality={dc.quality} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ─── Common Progressions Section ────────────────────────────────────────────

function ProgressionCard({
  title,
  formula,
  chords,
  description,
  genre,
  color,
}: {
  title: string;
  formula: string;
  chords: string[];
  description: string;
  genre: string;
  color: 'blue' | 'purple' | 'emerald' | 'amber';
}) {
  const colorMap = {
    blue: {
      border: 'border-blue-200 dark:border-blue-800',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      heading: 'text-blue-800 dark:text-blue-200',
      badge:
        'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
      genreBadge:
        'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    },
    purple: {
      border: 'border-purple-200 dark:border-purple-800',
      bg: 'bg-purple-50 dark:bg-purple-900/20',
      heading: 'text-purple-800 dark:text-purple-200',
      badge:
        'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700',
      genreBadge:
        'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    },
    emerald: {
      border: 'border-emerald-200 dark:border-emerald-800',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      heading: 'text-emerald-800 dark:text-emerald-200',
      badge:
        'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
      genreBadge:
        'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
    },
    amber: {
      border: 'border-amber-200 dark:border-amber-800',
      bg: 'bg-amber-50 dark:bg-amber-900/20',
      heading: 'text-amber-800 dark:text-amber-200',
      badge:
        'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700',
      genreBadge:
        'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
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

      {/* Formula */}
      <div className="mb-3">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mr-2">
          Formula:
        </span>
        <code className="text-sm font-mono font-bold text-gray-800 dark:text-gray-200">
          {formula}
        </code>
      </div>

      {/* Chords in C */}
      <div className="mb-3">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mr-2">
          C Major:
        </span>
        <div className="flex items-center gap-1.5 flex-wrap mt-1">
          {chords.map((chord, i) => (
            <span key={i} className="flex items-center gap-1">
              <span
                className={`inline-flex items-center px-2 py-1 rounded-md border text-xs font-bold ${c.badge}`}
              >
                {chord}
              </span>
              {i < chords.length - 1 && (
                <span className="text-gray-400 dark:text-gray-500 text-xs">
                  →
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Genre */}
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${c.genreBadge}`}
      >
        {genre}
      </span>
    </div>
  );
}

function CommonProgressionsSection() {
  const { t } = useTranslation();

  if (!cMajor) return null;

  const progressions = cMajor.commonProgressions;

  return (
    <section aria-labelledby="section-common-progressions">
      <h2
        id="section-common-progressions"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group4.intro.commonProgressions')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
        {t('group4.intro.commonProgressionsDesc')}
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <ProgressionCard
          title={t('group4.intro.progI_IV_V_I')}
          formula="I – IV – V – I"
          chords={progressions['I-IV-V-I']?.chords || []}
          description={t('group4.intro.progI_IV_V_I_Desc')}
          genre={t('group4.intro.progI_IV_V_I_Genre')}
          color="blue"
        />
        <ProgressionCard
          title={t('group4.intro.progI_V_vi_IV')}
          formula="I – V – vi – IV"
          chords={progressions['I-V-vi-IV']?.chords || []}
          description={t('group4.intro.progI_V_vi_IV_Desc')}
          genre={t('group4.intro.progI_V_vi_IV_Genre')}
          color="purple"
        />
        <ProgressionCard
          title={t('group4.intro.progii_V_I')}
          formula="ii – V – I"
          chords={progressions['ii-V-I']?.chords || []}
          description={t('group4.intro.progii_V_I_Desc')}
          genre={t('group4.intro.progii_V_I_Genre')}
          color="emerald"
        />
        <ProgressionCard
          title={t('group4.intro.prog12BarBlues')}
          formula="I – IV – V"
          chords={progressions['12-bar blues']?.chords?.slice(0, 4) || []}
          description={t('group4.intro.prog12BarBlues_Desc')}
          genre={t('group4.intro.prog12BarBlues_Genre')}
          color="amber"
        />
      </div>

      {/* 12-bar blues pattern detail */}
      <InfoBox color="amber">
        <h3 className="text-base font-semibold text-amber-800 dark:text-amber-200 mb-1">
          {t('group4.intro.twelveBarPattern')}
        </h3>
        <p className="text-sm font-mono text-gray-700 dark:text-gray-300">
          {t('group4.intro.twelveBarPatternDesc')}
        </p>
      </InfoBox>
    </section>
  );
}

// ─── Secondary Dominants Section ────────────────────────────────────────────

function SecondaryDominantsSection() {
  const { t } = useTranslation();

  const secondaryDominants = [
    { notation: 'V/V', target: 'V (G)', chord: 'D7', resolvesTo: 'G' },
    { notation: 'V/vi', target: 'vi (Am)', chord: 'E7', resolvesTo: 'Am' },
    { notation: 'V/ii', target: 'ii (Dm)', chord: 'A7', resolvesTo: 'Dm' },
    { notation: 'V/IV', target: 'IV (F)', chord: 'C7', resolvesTo: 'F' },
    { notation: 'V/iii', target: 'iii (Em)', chord: 'B7', resolvesTo: 'Em' },
  ];

  return (
    <section aria-labelledby="section-secondary-dominants">
      <h2
        id="section-secondary-dominants"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group4.intro.secondaryDominants')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group4.intro.secondaryDominantsDesc')}
      </p>

      {/* How it works */}
      <InfoBox color="indigo">
        <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2">
          {t('group4.intro.secondaryDominantHowItWorks')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group4.intro.secondaryDominantHowItWorksDesc')}
        </p>
      </InfoBox>

      {/* Example */}
      <InfoBox color="emerald">
        <h3 className="text-base font-semibold text-emerald-800 dark:text-emerald-200 mb-1">
          {t('group4.intro.secondaryDominantExample')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300">
          {t('group4.intro.secondaryDominantExampleDesc')}
        </p>
      </InfoBox>

      {/* Table */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
        {t('group4.intro.commonSecondaryDominants')}
      </h3>
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20">
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group4.intro.sdNotation')}
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group4.intro.sdTarget')}
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group4.intro.sdChord')}
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group4.intro.sdResolvesTo')}
              </th>
            </tr>
          </thead>
          <tbody>
            {secondaryDominants.map((sd) => (
              <tr
                key={sd.notation}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400 font-bold text-lg">
                  {sd.notation}
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                  {sd.target}
                </td>
                <td className="py-2.5 px-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700 text-xs font-bold font-mono">
                    {sd.chord}
                  </span>
                </td>
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">
                  → {sd.resolvesTo}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ─── Borrowed Chords Section ────────────────────────────────────────────────

function BorrowedChordsSection() {
  const { t } = useTranslation();

  const borrowedChords = [
    {
      chord: '♭VII — B♭',
      source: 'C minor (VII)',
      type: 'Major',
      effect: t('group4.intro.borrowedBbVIIDesc'),
    },
    {
      chord: '♭III — E♭',
      source: 'C minor (III)',
      type: 'Major',
      effect: t('group4.intro.borrowedBbIIIDesc'),
    },
    {
      chord: '♭VI — A♭',
      source: 'C minor (VI)',
      type: 'Major',
      effect: t('group4.intro.borrowedBbVIDesc'),
    },
    {
      chord: 'iv — Fm',
      source: 'C minor (iv)',
      type: 'Minor',
      effect: t('group4.intro.borrowedIVDesc'),
    },
  ];

  return (
    <section aria-labelledby="section-borrowed-chords">
      <h2
        id="section-borrowed-chords"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group4.intro.borrowedChords')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group4.intro.borrowedChordsDesc')}
      </p>

      {/* How it works */}
      <InfoBox color="purple">
        <h3 className="text-lg font-semibold text-purple-800 dark:text-purple-200 mb-2">
          {t('group4.intro.borrowedHowItWorks')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group4.intro.borrowedHowItWorksDesc')}
        </p>
      </InfoBox>

      {/* Table */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
        {t('group4.intro.commonBorrowedChords')}
      </h3>
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/20">
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.borrowedChordLabel')}
              </th>
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.borrowedFromLabel')}
              </th>
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.borrowedTypeLabel')}
              </th>
              <th className="py-2.5 px-3 text-left text-purple-700 dark:text-purple-300 font-semibold">
                {t('group4.intro.borrowedEffectLabel')}
              </th>
            </tr>
          </thead>
          <tbody>
            {borrowedChords.map((bc) => (
              <tr
                key={bc.chord}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-purple-50/50 dark:hover:bg-purple-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-mono text-purple-600 dark:text-purple-400 font-bold">
                  {bc.chord}
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400 text-sm">
                  {bc.source}
                </td>
                <td className="py-2.5 px-3">
                  <QualityBadge quality={bc.type === 'Major' ? 'major' : 'minor'} />
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400 text-sm">
                  {bc.effect}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ─── Relative & Parallel Keys + Modulation Section ──────────────────────────

function RelativeParallelModulationSection() {
  const { t } = useTranslation();

  // Sample relative/parallel key pairs
  const relativePairs = [
    { major: 'C Major', minor: 'A minor', signature: 'No sharps/flats' },
    { major: 'G Major', minor: 'E minor', signature: '1 sharp (F♯)' },
    { major: 'F Major', minor: 'D minor', signature: '1 flat (B♭)' },
    { major: 'D Major', minor: 'B minor', signature: '2 sharps (F♯, C♯)' },
    { major: 'B♭ Major', minor: 'G minor', signature: '2 flats (B♭, E♭)' },
  ];

  const parallelPairs = [
    { major: 'C Major', minor: 'C minor', majorSig: 'None', minorSig: '3 flats (B♭, E♭, A♭)' },
    { major: 'G Major', minor: 'G minor', majorSig: '1 sharp (F♯)', minorSig: '2 flats (B♭, E♭)' },
    { major: 'D Major', minor: 'D minor', majorSig: '2 sharps (F♯, C♯)', minorSig: '1 flat (B♭)' },
  ];

  return (
    <section aria-labelledby="section-relative-parallel">
      <h2
        id="section-relative-parallel"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group4.intro.relativeAndParallel')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
        {t('group4.intro.relativeAndParallelDesc')}
      </p>

      {/* Relative Keys */}
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {t('group4.intro.relativeKeys')}
      </h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
        {t('group4.intro.relativeKeysDesc')}
      </p>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20">
              <th className="py-2.5 px-3 text-left text-emerald-700 dark:text-emerald-300 font-semibold">
                Major Key
              </th>
              <th className="py-2.5 px-3 text-left text-emerald-700 dark:text-emerald-300 font-semibold">
                Relative Minor
              </th>
              <th className="py-2.5 px-3 text-left text-emerald-700 dark:text-emerald-300 font-semibold">
                Shared Signature
              </th>
            </tr>
          </thead>
          <tbody>
            {relativePairs.map((pair) => (
              <tr
                key={pair.major}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-medium text-blue-700 dark:text-blue-300 font-mono">
                  {pair.major}
                </td>
                <td className="py-2.5 px-3 font-medium text-purple-700 dark:text-purple-300 font-mono">
                  {pair.minor}
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400 text-sm">
                  {pair.signature}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Parallel Keys */}
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {t('group4.intro.parallelKeys')}
      </h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
        {t('group4.intro.parallelKeysDesc')}
      </p>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
              <th className="py-2.5 px-3 text-left text-amber-700 dark:text-amber-300 font-semibold">
                Major Key
              </th>
              <th className="py-2.5 px-3 text-left text-amber-700 dark:text-amber-300 font-semibold">
                Parallel Minor
              </th>
              <th className="py-2.5 px-3 text-left text-amber-700 dark:text-amber-300 font-semibold">
                Major Signature
              </th>
              <th className="py-2.5 px-3 text-left text-amber-700 dark:text-amber-300 font-semibold">
                Minor Signature
              </th>
            </tr>
          </thead>
          <tbody>
            {parallelPairs.map((pair) => (
              <tr
                key={pair.major}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-amber-50/50 dark:hover:bg-amber-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-medium text-blue-700 dark:text-blue-300 font-mono">
                  {pair.major}
                </td>
                <td className="py-2.5 px-3 font-medium text-purple-700 dark:text-purple-300 font-mono">
                  {pair.minor}
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400 text-sm">
                  {pair.majorSig}
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400 text-sm">
                  {pair.minorSig}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modulation Basics */}
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2 mt-8">
        {t('group4.intro.modulationBasics')}
      </h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
        {t('group4.intro.modulationBasicsDesc')}
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
            {t('group4.intro.directModulation')}
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            {t('group4.intro.directModulationDesc')}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
            {t('group4.intro.pivotChordModulation')}
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            {t('group4.intro.pivotChordModulationDesc')}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
            {t('group4.intro.secondaryDominantModulation')}
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            {t('group4.intro.secondaryDominantModulationDesc')}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
            {t('group4.intro.chromaticModulation')}
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            {t('group4.intro.chromaticModulationDesc')}
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── Main Group4Intro Component ─────────────────────────────────────────────

export default function Group4Intro() {
  const { t } = useTranslation();
  const { markVisited } = useProgress();

  useEffect(() => {
    markVisited(4, 'intro');
  }, [markVisited]);

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* ─── Page Title ──────────────────────────────────────────────── */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group4.intro.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.4.description')}
        </p>
      </header>

      {/* ─── Section 1: Key Signatures (VAL-G4I-001) ──────────────── */}
      <KeySignaturesSection />

      {/* ─── Section 2: Diatonic Chords (VAL-G4I-002) ─────────────── */}
      <DiatonicChordsSection />

      {/* ─── Section 3: Common Progressions (VAL-G4I-003) ──────────── */}
      <CommonProgressionsSection />

      {/* ─── Section 4: Secondary Dominants (VAL-G4I-004) ──────────── */}
      <SecondaryDominantsSection />

      {/* ─── Section 5: Borrowed Chords (VAL-G4I-004) ──────────────── */}
      <BorrowedChordsSection />

      {/* ─── Section 6: Relative/Parallel + Modulation (VAL-G4I-005) ─ */}
      <RelativeParallelModulationSection />

      {/* ─── Navigation ───────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/4/demo"
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {t('groups.4.demo')} →
        </Link>
        <Link
          to="/group/4/quiz"
          className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {t('groups.4.quiz')} →
        </Link>
      </div>
    </div>
  );
}
