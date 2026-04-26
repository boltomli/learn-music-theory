import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress';
import { useEffect } from 'react';

// ─── Info Box Component ─────────────────────────────────────────────────────

function InfoBox({
  children,
  color = 'indigo',
}: {
  children: React.ReactNode;
  color?: 'indigo' | 'emerald' | 'amber' | 'purple' | 'rose';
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
    rose:
      'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/20',
  };
  return (
    <div
      className={`rounded-xl border ${colorMap[color]} p-4 mb-6`}
    >
      {children}
    </div>
  );
}

// ─── Section 1: Rhythm Fundamentals ─────────────────────────────────────────

function RhythmFundamentalsSection() {
  const { t } = useTranslation();

  const timeSignatures = [
    {
      key: '4/4',
      nameKey: 'group5.intro.timeSig44',
      descKey: 'group5.intro.timeSig44Desc',
      beats: [1, 2, 3, 4],
      strongBeats: [0],
      secondaryBeats: [2],
      color: 'blue',
    },
    {
      key: '3/4',
      nameKey: 'group5.intro.timeSig34',
      descKey: 'group5.intro.timeSig34Desc',
      beats: [1, 2, 3],
      strongBeats: [0],
      secondaryBeats: [],
      color: 'purple',
    },
    {
      key: '6/8',
      nameKey: 'group5.intro.timeSig68',
      descKey: 'group5.intro.timeSig68Desc',
      beats: [1, 2, 3, 4, 5, 6],
      strongBeats: [0, 3],
      secondaryBeats: [],
      color: 'emerald',
    },
  ];

  return (
    <section aria-labelledby="section-rhythm-fundamentals">
      <h2
        id="section-rhythm-fundamentals"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group5.intro.rhythmFundamentals')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group5.intro.rhythmFundamentalsDesc')}
      </p>

      {/* Beats */}
      <InfoBox color="indigo">
        <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2">
          {t('group5.intro.beats')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.beatsDesc')}
        </p>
      </InfoBox>

      {/* Tempo */}
      <InfoBox color="emerald">
        <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-200 mb-2">
          {t('group5.intro.tempo')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.tempoDesc')}
        </p>
      </InfoBox>

      {/* Time Signatures */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {t('group5.intro.timeSignatures')}
      </h3>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group5.intro.timeSignaturesDesc')}
      </p>

      {/* Time Signature Cards */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {timeSignatures.map((ts) => {
          const colorClasses: Record<string, { border: string; bg: string; heading: string; beat: string; strongBeat: string }> = {
            blue: {
              border: 'border-blue-200 dark:border-blue-800',
              bg: 'bg-blue-50 dark:bg-blue-900/20',
              heading: 'text-blue-800 dark:text-blue-200',
              beat: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
              strongBeat: 'bg-blue-500 text-white border-blue-600 dark:bg-blue-600',
            },
            purple: {
              border: 'border-purple-200 dark:border-purple-800',
              bg: 'bg-purple-50 dark:bg-purple-900/20',
              heading: 'text-purple-800 dark:text-purple-200',
              beat: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700',
              strongBeat: 'bg-purple-500 text-white border-purple-600 dark:bg-purple-600',
            },
            emerald: {
              border: 'border-emerald-200 dark:border-emerald-800',
              bg: 'bg-emerald-50 dark:bg-emerald-900/20',
              heading: 'text-emerald-800 dark:text-emerald-200',
              beat: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
              strongBeat: 'bg-emerald-500 text-white border-emerald-600 dark:bg-emerald-600',
            },
          };
          const c = colorClasses[ts.color];

          return (
            <div
              key={ts.key}
              className={`rounded-xl border ${c.border} ${c.bg} p-5 hover:shadow-md transition-shadow`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className={`text-3xl font-bold font-mono ${c.heading}`}>
                  {ts.key}
                </span>
              </div>
              <h4 className={`text-base font-semibold ${c.heading} mb-2`}>
                {t(ts.nameKey)}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-3">
                {t(ts.descKey)}
              </p>
              {/* Beat grid visualization */}
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  Beats:
                </span>
                <div className="flex gap-1.5">
                  {ts.beats.map((beat, i) => (
                    <span
                      key={i}
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border text-sm font-bold ${
                        ts.strongBeats.includes(i)
                          ? c.strongBeat
                          : ts.secondaryBeats.includes(i)
                            ? `${c.beat} ring-2 ring-offset-1 ring-gray-300 dark:ring-gray-600`
                            : c.beat
                      }`}
                    >
                      {beat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison note */}
      <InfoBox color="amber">
        <h3 className="text-base font-semibold text-amber-800 dark:text-amber-200 mb-1">
          {t('group5.intro.timeSigComparison')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300">
          {t('group5.intro.timeSigComparisonDesc')}
        </p>
      </InfoBox>
    </section>
  );
}

// ─── Section 2: Note Durations ──────────────────────────────────────────────

function NoteDurationsSection() {
  const { t } = useTranslation();

  const durations = [
    {
      nameKey: 'group5.intro.wholeNote',
      descKey: 'group5.intro.wholeNoteDesc',
      symbol: '○',
      beats: 4,
      rest: '𝄻',
      perMeasure: 1,
      color: 'rose',
    },
    {
      nameKey: 'group5.intro.halfNote',
      descKey: 'group5.intro.halfNoteDesc',
      symbol: '𝅗𝅥',
      beats: 2,
      rest: '𝄼',
      perMeasure: 2,
      color: 'amber',
    },
    {
      nameKey: 'group5.intro.quarterNote',
      descKey: 'group5.intro.quarterNoteDesc',
      symbol: '♩',
      beats: 1,
      rest: '𝄽',
      perMeasure: 4,
      color: 'blue',
    },
    {
      nameKey: 'group5.intro.eighthNote',
      descKey: 'group5.intro.eighthNoteDesc',
      symbol: '♪',
      beats: 0.5,
      rest: '𝄾',
      perMeasure: 8,
      color: 'emerald',
    },
    {
      nameKey: 'group5.intro.sixteenthNote',
      descKey: 'group5.intro.sixteenthNoteDesc',
      symbol: '𝅘𝅥𝅯',
      beats: 0.25,
      rest: '𝄿',
      perMeasure: 16,
      color: 'purple',
    },
  ];

  const colorClassesMap: Record<string, string> = {
    rose: 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/20',
    amber: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20',
    blue: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20',
    emerald: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20',
    purple: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/20',
  };

  const headingColorMap: Record<string, string> = {
    rose: 'text-rose-800 dark:text-rose-200',
    amber: 'text-amber-800 dark:text-amber-200',
    blue: 'text-blue-800 dark:text-blue-200',
    emerald: 'text-emerald-800 dark:text-emerald-200',
    purple: 'text-purple-800 dark:text-purple-200',
  };

  return (
    <section aria-labelledby="section-note-durations">
      <h2
        id="section-note-durations"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group5.intro.noteDurations')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group5.intro.noteDurationsDesc')}
      </p>

      {/* Duration table */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {t('group5.intro.durationTable')}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        {t('group5.intro.durationTableDesc')}
      </p>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20">
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group5.intro.noteType')}
              </th>
              <th className="py-2.5 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
                Symbol
              </th>
              <th className="py-2.5 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group5.intro.durationBeats')}
              </th>
              <th className="py-2.5 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group5.intro.restSymbol')}
              </th>
              <th className="py-2.5 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group5.intro.beatsPerMeasure')}
              </th>
            </tr>
          </thead>
          <tbody>
            {durations.map((d) => (
              <tr
                key={d.nameKey}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">
                  {t(d.nameKey).split('(')[0].trim()}
                </td>
                <td className="py-2.5 px-3 text-center text-2xl text-gray-700 dark:text-gray-300">
                  {d.symbol}
                </td>
                <td className="py-2.5 px-3 text-center font-mono font-bold text-gray-800 dark:text-gray-200">
                  {d.beats}
                </td>
                <td className="py-2.5 px-3 text-center text-2xl text-gray-500 dark:text-gray-400">
                  {d.rest}
                </td>
                <td className="py-2.5 px-3 text-center font-mono text-gray-600 dark:text-gray-400">
                  {d.perMeasure}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detailed descriptions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {durations.map((d) => (
          <div
            key={d.nameKey}
            className={`rounded-xl border ${colorClassesMap[d.color]} p-4`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-3xl">{d.symbol}</span>
              <h4 className={`text-base font-semibold ${headingColorMap[d.color]}`}>
                {t(d.nameKey).split('(')[0].trim()}
              </h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {t(d.descKey)}
            </p>
          </div>
        ))}
      </div>

      {/* Dotted notes, triplets, rests */}
      <div className="grid sm:grid-cols-3 gap-4">
        <InfoBox color="amber">
          <h3 className="text-base font-semibold text-amber-800 dark:text-amber-200 mb-2">
            {t('group5.intro.dottedNotes').split('(')[0].trim()}
          </h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            {t('group5.intro.dottedNotesDesc')}
          </p>
        </InfoBox>

        <InfoBox color="purple">
          <h3 className="text-base font-semibold text-purple-800 dark:text-purple-200 mb-2">
            {t('group5.intro.triplets')}
          </h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            {t('group5.intro.tripletsDesc')}
          </p>
        </InfoBox>

        <InfoBox color="rose">
          <h3 className="text-base font-semibold text-rose-800 dark:text-rose-200 mb-2">
            {t('group5.intro.rests')}
          </h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            {t('group5.intro.restsDesc')}
          </p>
        </InfoBox>
      </div>
    </section>
  );
}

// ─── Section 3: Drum Patterns & Percussion ──────────────────────────────────

function DrumPatternsSection() {
  const { t } = useTranslation();

  const instruments = [
    { nameKey: 'group5.intro.kickDrum', descKey: 'group5.intro.kickDrumDesc', icon: '🥁', color: 'amber' },
    { nameKey: 'group5.intro.snareDrum', descKey: 'group5.intro.snareDrumDesc', icon: '🪘', color: 'blue' },
    { nameKey: 'group5.intro.hiHat', descKey: 'group5.intro.hiHatDesc', icon: '🔔', color: 'emerald' },
    { nameKey: 'group5.intro.cymbals', descKey: 'group5.intro.cymbalsDesc', icon: '🎵', color: 'purple' },
    { nameKey: 'group5.intro.tomToms', descKey: 'group5.intro.tomTomsDesc', icon: '🎶', color: 'rose' },
  ];

  const instrumentColorMap: Record<string, string> = {
    amber: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20',
    blue: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20',
    emerald: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20',
    purple: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/20',
    rose: 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/20',
  };

  const instrumentHeadingMap: Record<string, string> = {
    amber: 'text-amber-800 dark:text-amber-200',
    blue: 'text-blue-800 dark:text-blue-200',
    emerald: 'text-emerald-800 dark:text-emerald-200',
    purple: 'text-purple-800 dark:text-purple-200',
    rose: 'text-rose-800 dark:text-rose-200',
  };

  const patterns = [
    { nameKey: 'group5.intro.patternRock', descKey: 'group5.intro.patternRockDesc', color: 'blue' },
    { nameKey: 'group5.intro.patternBackbeat', descKey: 'group5.intro.patternBackbeatDesc', color: 'emerald' },
    { nameKey: 'group5.intro.patternSyncopated', descKey: 'group5.intro.patternSyncopatedDesc', color: 'purple' },
  ];

  const patternColorMap: Record<string, string> = {
    blue: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20',
    emerald: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20',
    purple: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/20',
  };

  const patternHeadingMap: Record<string, string> = {
    blue: 'text-blue-800 dark:text-blue-200',
    emerald: 'text-emerald-800 dark:text-emerald-200',
    purple: 'text-purple-800 dark:text-purple-200',
  };

  return (
    <section aria-labelledby="section-drum-patterns">
      <h2
        id="section-drum-patterns"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group5.intro.drumPatterns')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group5.intro.drumPatternsDesc')}
      </p>

      {/* Percussion instruments */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {t('group5.intro.percussionInstruments')}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        {t('group5.intro.percussionInstrumentsDesc')}
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {instruments.map((inst) => (
          <div
            key={inst.nameKey}
            className={`rounded-xl border ${instrumentColorMap[inst.color]} p-4 hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{inst.icon}</span>
              <h4 className={`text-base font-semibold ${instrumentHeadingMap[inst.color]}`}>
                {t(inst.nameKey)}
              </h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {t(inst.descKey)}
            </p>
          </div>
        ))}
      </div>

      {/* Drum notation */}
      <InfoBox color="indigo">
        <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2">
          {t('group5.intro.drumNotation')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.drumNotationDesc')}
        </p>
      </InfoBox>

      {/* Basic drum patterns */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {t('group5.intro.basicDrumPatterns')}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        {t('group5.intro.basicDrumPatternsDesc')}
      </p>

      <div className="grid sm:grid-cols-3 gap-4">
        {patterns.map((pat) => (
          <div
            key={pat.nameKey}
            className={`rounded-xl border ${patternColorMap[pat.color]} p-4 hover:shadow-md transition-shadow`}
          >
            <h4 className={`text-base font-bold ${patternHeadingMap[pat.color]} mb-2`}>
              {t(pat.nameKey)}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {t(pat.descKey)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Section 4: Building Musical Scores ─────────────────────────────────────

function ScoreBuildingSection() {
  const { t } = useTranslation();

  const components = [
    { nameKey: 'group5.intro.parts', descKey: 'group5.intro.partsDesc', icon: '🎼', color: 'blue' },
    { nameKey: 'group5.intro.sections', descKey: 'group5.intro.sectionsDesc', icon: '📐', color: 'emerald' },
    { nameKey: 'group5.intro.measures', descKey: 'group5.intro.measuresDesc', icon: '📏', color: 'amber' },
  ];

  const compColorMap: Record<string, string> = {
    blue: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20',
    emerald: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20',
    amber: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20',
  };

  const compHeadingMap: Record<string, string> = {
    blue: 'text-blue-800 dark:text-blue-200',
    emerald: 'text-emerald-800 dark:text-emerald-200',
    amber: 'text-amber-800 dark:text-amber-200',
  };

  return (
    <section aria-labelledby="section-score-building">
      <h2
        id="section-score-building"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group5.intro.scoreBuilding')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group5.intro.scoreBuildingDesc')}
      </p>

      {/* Score components */}
      <InfoBox color="indigo">
        <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2">
          {t('group5.intro.scoreComponents')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.scoreComponentsDesc')}
        </p>
      </InfoBox>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {components.map((comp) => (
          <div
            key={comp.nameKey}
            className={`rounded-xl border ${compColorMap[comp.color]} p-5 hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{comp.icon}</span>
              <h4 className={`text-base font-bold ${compHeadingMap[comp.color]}`}>
                {t(comp.nameKey)}
              </h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {t(comp.descKey)}
            </p>
          </div>
        ))}
      </div>

      {/* Dynamics and Tempo markings */}
      <div className="grid sm:grid-cols-2 gap-4">
        <InfoBox color="purple">
          <h3 className="text-base font-semibold text-purple-800 dark:text-purple-200 mb-2">
            {t('group5.intro.dynamics')}
          </h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            {t('group5.intro.dynamicsDesc')}
          </p>
        </InfoBox>

        <InfoBox color="emerald">
          <h3 className="text-base font-semibold text-emerald-800 dark:text-emerald-200 mb-2">
            {t('group5.intro.tempoMarkings')}
          </h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            {t('group5.intro.tempoMarkingsDesc')}
          </p>
        </InfoBox>
      </div>
    </section>
  );
}

// ─── Section 5: Instruments & Fretboards ────────────────────────────────────

function InstrumentsSection() {
  const { t } = useTranslation();

  const families = [
    { nameKey: 'group5.intro.strings', descKey: 'group5.intro.stringsDesc', icon: '🎸', color: 'amber' },
    { nameKey: 'group5.intro.woodwinds', descKey: 'group5.intro.woodwindsDesc', icon: '🎷', color: 'blue' },
    { nameKey: 'group5.intro.brass', descKey: 'group5.intro.brassDesc', icon: '🎺', color: 'purple' },
    { nameKey: 'group5.intro.percussionFamily', descKey: 'group5.intro.percussionFamilyDesc', icon: '🥁', color: 'rose' },
  ];

  const familyColorMap: Record<string, string> = {
    amber: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20',
    blue: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20',
    purple: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/20',
    rose: 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/20',
  };

  const familyHeadingMap: Record<string, string> = {
    amber: 'text-amber-800 dark:text-amber-200',
    blue: 'text-blue-800 dark:text-blue-200',
    purple: 'text-purple-800 dark:text-purple-200',
    rose: 'text-rose-800 dark:text-rose-200',
  };

  // Standard guitar tuning fretboard data
  const guitarStrings = [
    { name: 'E', frets: ['E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E'] },
    { name: 'B', frets: ['B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] },
    { name: 'G', frets: ['G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G'] },
    { name: 'D', frets: ['D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D'] },
    { name: 'A', frets: ['A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A'] },
    { name: 'E', frets: ['E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E'] },
  ];

  return (
    <section aria-labelledby="section-instruments">
      <h2
        id="section-instruments"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group5.intro.instruments')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group5.intro.instrumentsDesc')}
      </p>

      {/* Instrument families */}
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
        {t('group5.intro.instrumentFamilies')}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        {t('group5.intro.instrumentFamiliesDesc')}
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        {families.map((fam) => (
          <div
            key={fam.nameKey}
            className={`rounded-xl border ${familyColorMap[fam.color]} p-5 hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{fam.icon}</span>
              <h4 className={`text-base font-bold ${familyHeadingMap[fam.color]}`}>
                {t(fam.nameKey).split('(')[0].trim()}
              </h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {t(fam.descKey)}
            </p>
          </div>
        ))}
      </div>

      {/* Guitar Fretboard */}
      <InfoBox color="amber">
        <h3 className="text-lg font-semibold text-amber-800 dark:text-amber-200 mb-2">
          {t('group5.intro.guitarFretboard')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
          {t('group5.intro.guitarFretboardDesc')}
        </p>
      </InfoBox>

      {/* Fretboard visualization */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 mb-6 overflow-x-auto">
        <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">
          {t('group5.intro.fretboardDiagram')} — Standard Tuning (E A D G B E)
        </h4>
        <div className="font-mono text-xs">
          {/* Fret numbers header */}
          <div className="flex items-center mb-1">
            <span className="w-8 text-right pr-2 text-gray-400 dark:text-gray-500"></span>
            <div className="flex">
              {Array.from({ length: 13 }, (_, i) => (
                <span
                  key={i}
                  className="w-9 text-center text-gray-400 dark:text-gray-500 font-semibold"
                >
                  {i === 0 ? 'Open' : i}
                </span>
              ))}
            </div>
          </div>
          {/* Strings */}
          {guitarStrings.map((string, si) => (
            <div key={si} className="flex items-center">
              <span className="w-8 text-right pr-2 text-gray-500 dark:text-gray-400 font-semibold">
                {string.name}
              </span>
              <div className="flex">
                {string.frets.map((note, fi) => (
                  <span
                    key={fi}
                    className={`w-9 text-center py-1 border-b-2 ${
                      fi === 0
                        ? 'border-amber-400 dark:border-amber-500 font-bold text-amber-700 dark:text-amber-300'
                        : fi === 12
                          ? 'border-indigo-400 dark:border-indigo-500 font-bold text-indigo-700 dark:text-indigo-300'
                          : [3, 5, 7, 9].includes(fi)
                            ? 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/30'
                            : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {/* Fret markers */}
          <div className="flex items-center mt-1">
            <span className="w-8"></span>
            <div className="flex">
              {Array.from({ length: 13 }, (_, i) => (
                <span
                  key={i}
                  className="w-9 text-center text-gray-400 dark:text-gray-500 text-[10px]"
                >
                  {i === 0 ? 'Nut' : [3, 5, 7, 9, 12].includes(i) ? '•' : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <InfoBox color="emerald">
        <h3 className="text-base font-semibold text-emerald-800 dark:text-emerald-200 mb-1">
          {t('group5.intro.fretboardDiagram')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300">
          {t('group5.intro.fretboardDiagramDesc')}
        </p>
      </InfoBox>

      {/* Sound presets */}
      <InfoBox color="purple">
        <h3 className="text-base font-semibold text-purple-800 dark:text-purple-200 mb-2">
          {t('group5.intro.soundPresets')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.soundPresetsDesc')}
        </p>
      </InfoBox>
    </section>
  );
}

// ─── Section 6: Export (MIDI & Audio) ───────────────────────────────────────

function ExportSection() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="section-export">
      <h2
        id="section-export"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
      >
        {t('group5.intro.export')}
      </h2>
      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
        {t('group5.intro.exportDesc')}
      </p>

      {/* MIDI Export */}
      <InfoBox color="indigo">
        <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2">
          {t('group5.intro.midiExport')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.midiExportDesc')}
        </p>
      </InfoBox>

      {/* What MIDI contains */}
      <InfoBox color="emerald">
        <h3 className="text-base font-semibold text-emerald-800 dark:text-emerald-200 mb-2">
          {t('group5.intro.midiCapabilities')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.midiCapabilitiesDesc')}
        </p>
      </InfoBox>

      {/* Audio Export */}
      <InfoBox color="amber">
        <h3 className="text-lg font-semibold text-amber-800 dark:text-amber-200 mb-2">
          {t('group5.intro.audioExport')}
        </h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.audioExportDesc')}
        </p>
      </InfoBox>

      {/* Audio format comparison */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 mb-6">
        <h4 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
          {t('group5.intro.audioFormats')}
        </h4>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {t('group5.intro.audioFormatsDesc')}
        </p>
      </div>

      {/* MIDI vs Audio comparison table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20">
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                Feature
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                MIDI
              </th>
              <th className="py-2.5 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                Audio (WAV/MP3)
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Contains', 'Note data (pitch, timing, velocity)', 'Actual sound waveform'],
              ['File size', 'Very small (KB)', 'Larger (MB)'],
              ['Editable', 'Yes — change notes, instruments, tempo', 'No — baked-in sound'],
              ['Playback', 'Requires instrument/sound source', 'Plays on any device'],
              ['Best for', 'Composition, arrangement, notation', 'Distribution, final mix'],
            ].map(([feature, midi, audio], i) => (
              <tr
                key={i}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors"
              >
                <td className="py-2.5 px-3 font-medium text-gray-900 dark:text-white">
                  {feature}
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                  {midi}
                </td>
                <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                  {audio}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ─── Main Page Component ────────────────────────────────────────────────────

export default function Group5Intro() {
  const { t } = useTranslation();
  const { markVisited } = useProgress();

  useEffect(() => {
    markVisited(5, 'intro');
  }, [markVisited]);

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* ─── Page Title ──────────────────────────────────────────────── */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group5.intro.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.5.description')}
        </p>
      </header>

      {/* ─── Section 1: Rhythm Fundamentals (VAL-G5I-001) ───────────── */}
      <RhythmFundamentalsSection />

      {/* ─── Section 2: Note Durations (VAL-G5I-002) ────────────────── */}
      <NoteDurationsSection />

      {/* ─── Section 3: Drum Patterns (VAL-G5I-003) ─────────────────── */}
      <DrumPatternsSection />

      {/* ─── Section 4: Score Building (VAL-G5I-004) ─────────────────── */}
      <ScoreBuildingSection />

      {/* ─── Section 5: Instruments & Fretboards (VAL-G5I-005) ──────── */}
      <InstrumentsSection />

      {/* ─── Section 6: Export (VAL-G5I-006) ─────────────────────────── */}
      <ExportSection />

      {/* ─── Navigation ───────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/5/demo"
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {t('groups.5.demo')} →
        </Link>
        <Link
          to="/group/5/quiz"
          className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {t('groups.5.quiz')} →
        </Link>
      </div>
    </div>
  );
}
