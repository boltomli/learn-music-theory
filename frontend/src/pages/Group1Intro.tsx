import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSharedAudio } from '../context/AudioContext';
import { useProgress } from '../hooks/useProgress';
import { useEffect } from 'react';
import notesData from '../data/notes.json';

interface NoteEntry {
  name: string;
  octave: number;
  fullName: string;
  frequency: number;
  midi: number;
  solfege: string;
  enharmonic: string | null;
  isSharp: boolean;
  isFlat: boolean;
  isNatural: boolean;
}

const allNotes = notesData.data as NoteEntry[];

/** Get all notes for a given octave */
function getOctaveNotes(octave: number): NoteEntry[] {
  return allNotes.filter((n) => n.octave === octave);
}

/** Get the 7 natural notes for a given octave */
function getNaturalNotes(octave: number): NoteEntry[] {
  return allNotes.filter((n) => n.octave === octave && n.isNatural);
}

/** Get the 5 sharp/enharmonic notes for a given octave */
function getSharpNotes(octave: number): NoteEntry[] {
  return allNotes.filter((n) => n.octave === octave && n.isSharp);
}

/** Enharmonic pairs with both sharp and flat names */
function getEnharmonicPairs(octave: number): { sharp: NoteEntry; flatName: string }[] {
  return getSharpNotes(octave).map((n) => ({
    sharp: n,
    flatName: n.enharmonic ?? '',
  }));
}

// ─── Note Card Component ────────────────────────────────────────────────────

function NoteCard({
  note,
  onPlay,
  variant = 'default',
}: {
  note: NoteEntry;
  onPlay: () => void;
  variant?: 'default' | 'highlight';
}) {
  const { t } = useTranslation();

  const bgColor =
    variant === 'highlight'
      ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700'
      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700';

  return (
    <button
      onClick={onPlay}
      className={`group relative rounded-xl border p-4 text-left transition-all hover:shadow-md hover:scale-[1.02] active:scale-[0.98] ${bgColor}`}
      aria-label={`${note.fullName}: ${note.frequency.toFixed(2)} Hz, MIDI ${note.midi}, ${note.solfege}`}
    >
      {/* Note name */}
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
          {note.name}
          <span className="text-sm font-normal text-gray-400 dark:text-gray-500 ml-0.5">
            {note.octave}
          </span>
        </span>
        <span className="text-xs text-gray-400 dark:text-gray-500 group-hover:text-indigo-500 transition-colors">
          ▶
        </span>
      </div>

      {/* Properties */}
      <div className="space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500 dark:text-gray-400">{t('group1.demo.frequency')}</span>
          <span className="font-mono text-gray-800 dark:text-gray-200">
            {note.frequency.toFixed(2)} Hz
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 dark:text-gray-400">{t('group1.demo.midiNumber')}</span>
          <span className="font-mono text-gray-800 dark:text-gray-200">{note.midi}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 dark:text-gray-400">{t('group1.demo.solfege')}</span>
          <span className="font-medium text-purple-600 dark:text-purple-400">{note.solfege}</span>
        </div>
        {note.enharmonic && (
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">{t('group1.demo.enharmonic')}</span>
            <span className="font-medium text-rose-600 dark:text-rose-400">{note.enharmonic}</span>
          </div>
        )}
      </div>
    </button>
  );
}

// ─── Octave Comparison Card ──────────────────────────────────────────────────

function OctaveComparisonCard({ note1, note2 }: { note1: NoteEntry; note2: NoteEntry }) {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();

  const playBoth = async () => {
    await playNote(note1.fullName, '4n');
    setTimeout(async () => {
      await playNote(note2.fullName, '4n');
    }, 600);
  };

  return (
    <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200">
          {note1.name}
          <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-1">
            ({t('group1.demo.octaveExplorer')})
          </span>
        </h4>
        <button
          onClick={playBoth}
          className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          aria-label={`Play ${note1.fullName} and ${note2.fullName}`}
        >
          ▶ {t('audio.play')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Lower octave */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
          <div className="text-center mb-2">
            <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
              {note1.fullName}
            </span>
          </div>
          <div className="text-center">
            <span className="font-mono text-lg text-gray-800 dark:text-gray-200">
              {note1.frequency.toFixed(2)} Hz
            </span>
          </div>
          <div className="text-center text-sm text-gray-500 dark:text-gray-400 mt-1">
            MIDI {note1.midi}
          </div>
        </div>

        {/* Higher octave */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-indigo-300 dark:border-indigo-700 ring-2 ring-indigo-200 dark:ring-indigo-800">
          <div className="text-center mb-2">
            <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
              {note2.fullName}
            </span>
          </div>
          <div className="text-center">
            <span className="font-mono text-lg text-gray-800 dark:text-gray-200">
              {note2.frequency.toFixed(2)} Hz
            </span>
          </div>
          <div className="text-center text-sm text-gray-500 dark:text-gray-400 mt-1">
            MIDI {note2.midi}
          </div>
        </div>
      </div>

      {/* Frequency ratio */}
      <div className="mt-3 text-center text-sm text-indigo-600 dark:text-indigo-400 font-medium">
        {note2.frequency.toFixed(2)} ÷ {note1.frequency.toFixed(2)} ≈ 2×
      </div>
    </div>
  );
}

// ─── Enharmonic Pair Card ────────────────────────────────────────────────────

function EnharmonicPairCard({ sharp, flatName }: { sharp: NoteEntry; flatName: string }) {
  const { playNote } = useSharedAudio();

  const playPair = async () => {
    await playNote(sharp.fullName, '4n');
  };

  return (
    <button
      onClick={playPair}
      className="flex items-center gap-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-gradient-to-r from-rose-50 to-orange-50 dark:from-rose-950/20 dark:to-orange-950/20 p-4 text-left transition-all hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
      aria-label={`${sharp.name} = ${flatName}, play ${sharp.fullName}`}
    >
      <div className="flex items-center gap-2">
        <span className="text-xl font-bold text-rose-700 dark:text-rose-300">{sharp.name}</span>
        <span className="text-gray-400 dark:text-gray-500">=</span>
        <span className="text-xl font-bold text-orange-700 dark:text-orange-300">{flatName}</span>
      </div>
      <div className="ml-auto text-xs text-gray-400 dark:text-gray-500">
        {sharp.frequency.toFixed(2)} Hz
      </div>
    </button>
  );
}

// ─── Solfege Table ───────────────────────────────────────────────────────────

function SolfegeTable() {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();
  const naturalNotes4 = getNaturalNotes(4);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-indigo-200 dark:border-indigo-800">
            <th className="py-2 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group1.demo.notePicker')}
            </th>
            <th className="py-2 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group1.demo.solfege')}
            </th>
            <th className="py-2 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group1.demo.frequency')}
            </th>
            <th className="py-2 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
              {t('group1.demo.midiNumber')}
            </th>
          </tr>
        </thead>
        <tbody>
          {naturalNotes4.map((note) => (
            <tr
              key={note.fullName}
              className="border-b border-gray-100 dark:border-gray-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors cursor-pointer"
              onClick={() => playNote(note.fullName, '8n')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  playNote(note.fullName, '8n');
                }
              }}
            >
              <td className="py-2.5 px-3 font-bold text-indigo-700 dark:text-indigo-300">
                {note.name}
                <span className="text-xs text-gray-400 dark:text-gray-500 ml-0.5">{note.octave}</span>
              </td>
              <td className="py-2.5 px-3 text-center font-medium text-purple-600 dark:text-purple-400">
                {note.solfege}
              </td>
              <td className="py-2.5 px-3 text-center font-mono text-gray-700 dark:text-gray-300">
                {note.frequency.toFixed(2)} Hz
              </td>
              <td className="py-2.5 px-3 text-center font-mono text-gray-700 dark:text-gray-300">
                {note.midi}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Group1Intro Component ──────────────────────────────────────────────

export default function Group1Intro() {
  const { t } = useTranslation();
  const { playNote } = useSharedAudio();
  const { markVisited } = useProgress();

  // Mark this page as visited
  useEffect(() => {
    markVisited(1, 'intro');
  }, [markVisited]);

  const naturalNotes4 = getNaturalNotes(4);
  const enharmonicPairs = getEnharmonicPairs(4);

  // Octave comparison notes (C4/C5 and A4/A5)
  const c4 = allNotes.find((n) => n.fullName === 'C4');
  const c5 = allNotes.find((n) => n.fullName === 'C5');
  const a4 = allNotes.find((n) => n.fullName === 'A4');
  const a5 = allNotes.find((n) => n.fullName === 'A5');

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Page Title */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group1.intro.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.1.description')}
        </p>
      </header>

      {/* ─── Section 1: Musical Alphabet ──────────────────────────────── */}
      <section aria-labelledby="section-alphabet">
        <h2
          id="section-alphabet"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group1.intro.musicalAlphabet')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group1.intro.musicalAlphabetDesc')}
        </p>

        {/* Natural note cards — octave 4 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {naturalNotes4.map((note) => (
            <NoteCard
              key={note.fullName}
              note={note}
              onPlay={() => playNote(note.fullName, '8n')}
            />
          ))}
        </div>
      </section>

      {/* ─── Section 2: Octaves ───────────────────────────────────────── */}
      <section aria-labelledby="section-octaves">
        <h2
          id="section-octaves"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group1.intro.octaves')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group1.intro.octavesDesc')}
        </p>

        {/* Octave comparisons */}
        <div className="grid md:grid-cols-2 gap-4">
          {c4 && c5 && <OctaveComparisonCard note1={c4} note2={c5} />}
          {a4 && a5 && <OctaveComparisonCard note1={a4} note2={a5} />}
        </div>
      </section>

      {/* ─── Section 3: Frequency ─────────────────────────────────────── */}
      <section aria-labelledby="section-frequency">
        <h2
          id="section-frequency"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group1.intro.frequency')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
          {t('group1.intro.frequencyDesc')}
        </p>

        {/* A4 highlight */}
        {a4 && (
          <div className="rounded-xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 p-5 mb-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <span className="text-3xl font-bold text-amber-700 dark:text-amber-300">
                  A4
                </span>
                <div className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                  {a4.solfege}4
                </div>
              </div>
              <div className="flex-1">
                <div className="text-2xl font-mono font-bold text-gray-800 dark:text-gray-200">
                  440.00 Hz
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  MIDI {a4.midi}
                </div>
              </div>
              <button
                onClick={() => playNote('A4', '4n')}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium"
              >
                ▶ {t('audio.play')}
              </button>
            </div>
          </div>
        )}

        <p className="text-sm text-gray-500 dark:text-gray-400 italic">
          {t('group1.intro.frequencyDesc')}
        </p>
      </section>

      {/* ─── Section 4: MIDI Numbers ──────────────────────────────────── */}
      <section aria-labelledby="section-midi">
        <h2
          id="section-midi"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group1.intro.midi')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
          {t('group1.intro.midiDesc')}
        </p>

        {/* C4 MIDI highlight */}
        <div className="rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 p-4">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-purple-700 dark:text-purple-300">C4</span>
            <span className="text-gray-400">→</span>
            <span className="font-mono text-lg text-gray-800 dark:text-gray-200">MIDI 60</span>
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
              (中央C / Middle C)
            </span>
          </div>
        </div>
      </section>

      {/* ─── Section 5: Solfege ───────────────────────────────────────── */}
      <section aria-labelledby="section-solfege">
        <h2
          id="section-solfege"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group1.intro.solfege')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group1.intro.solfegeDesc')}
        </p>

        <SolfegeTable />
      </section>

      {/* ─── Section 6: Sharps, Flats & Enharmonic Equivalents ────────── */}
      <section aria-labelledby="section-enharmonic">
        <h2
          id="section-enharmonic"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group1.intro.enharmonic')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
          {t('group1.intro.enharmonicDesc')}
        </p>

        {/* Enharmonic pair cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {enharmonicPairs.map(({ sharp, flatName }) => (
            <EnharmonicPairCard key={sharp.fullName} sharp={sharp} flatName={flatName} />
          ))}
        </div>

        {/* All 12 notes in octave 4 (chromatic) */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
            12 {t('group1.intro.equalTemperament')} — Octave 4
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {getOctaveNotes(4).map((note) => (
              <button
                key={note.fullName}
                onClick={() => playNote(note.fullName, '8n')}
                className={`rounded-lg border p-2.5 text-center text-sm transition-all hover:shadow-sm hover:scale-[1.03] active:scale-[0.97] ${
                  note.isNatural
                    ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                    : 'bg-gray-100 dark:bg-gray-900 border-gray-300 dark:border-gray-600'
                }`}
              >
                <div className="font-bold text-indigo-700 dark:text-indigo-300">
                  {note.name}
                  {note.enharmonic && (
                    <span className="text-gray-400 dark:text-gray-500 font-normal">
                      /{note.enharmonic}
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {note.frequency.toFixed(0)} Hz
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 7: Equal Temperament ─────────────────────────────── */}
      <section aria-labelledby="section-equal-temperament">
        <h2
          id="section-equal-temperament"
          className="text-2xl font-bold text-indigo-800 dark:text-indigo-200 mb-3"
        >
          {t('group1.intro.equalTemperament')}
        </h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
          {t('group1.intro.equalTemperamentDesc')}
        </p>

        {/* 12 semitone frequency multiplier diagram */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5">
          <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
            12 Semitones in Equal Temperament
          </h4>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 12 }, (_, i) => {
              const ratio = Math.pow(2, i / 12).toFixed(4);
              const semitoneNames = [
                'Unison', 'm2', 'M2', 'm3', 'M3', 'P4', 'Tritone',
                'P5', 'm6', 'M6', 'm7', 'M7',
              ];
              return (
                <div
                  key={i}
                  className="flex-1 min-w-[70px] text-center p-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800"
                >
                  <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    +{i} st
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {semitoneNames[i]}
                  </div>
                  <div className="font-mono text-xs text-gray-700 dark:text-gray-300 mt-0.5">
                    ×{ratio}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Navigation ───────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/1/demo"
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {t('groups.1.demo')} →
        </Link>
        <Link
          to="/group/1/quiz"
          className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {t('groups.1.quiz')} →
        </Link>
      </div>
    </div>
  );
}
