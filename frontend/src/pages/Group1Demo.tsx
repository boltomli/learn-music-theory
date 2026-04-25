import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { initAudio, type SynthPreset } from '../hooks/useAudio';
import { useSharedAudio } from '../context/AudioContext';
import { useProgress } from '../hooks/useProgress';
import notesData from '../data/notes.json';

// ─── Types ───────────────────────────────────────────────────────────────────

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

// ─── Constants ───────────────────────────────────────────────────────────────

const allNotes = notesData.data as NoteEntry[];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const OCTAVE_RANGE = [0, 1, 2, 3, 4, 5, 6, 7, 8];

// Piano layout
const WHITE_KEY_WIDTH = 56; // px
const BLACK_KEY_WIDTH = 34; // px
const WHITE_KEY_HEIGHT = 160; // px
const BLACK_KEY_HEIGHT = 100; // px
const WHITE_KEYS_PER_OCTAVE = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
// Each entry: [sharpName, whiteKeyIndexToTheLeft]
const BLACK_KEY_DEFS: { name: string; afterWhite: number }[] = [
  { name: 'C#', afterWhite: 0 },
  { name: 'D#', afterWhite: 1 },
  { name: 'F#', afterWhite: 3 },
  { name: 'G#', afterWhite: 4 },
  { name: 'A#', afterWhite: 5 },
];

const SYNTH_PRESETS: { id: SynthPreset; labelKey: string }[] = [
  { id: 'synth', labelKey: 'group1.demo.synthBasic' },
  { id: 'am', labelKey: 'group1.demo.synthAM' },
  { id: 'fm', labelKey: 'group1.demo.synthFM' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getNoteData(name: string, octave: number): NoteEntry | undefined {
  return allNotes.find((n) => n.name === name && n.octave === octave);
}

function getOctaveNotes(octave: number): NoteEntry[] {
  return allNotes.filter((n) => n.octave === octave);
}

/** Format frequency with appropriate precision */
function formatFreq(freq: number): string {
  return freq >= 100 ? freq.toFixed(2) : freq.toFixed(4);
}

// ─── Note Picker Section ─────────────────────────────────────────────────────

function NotePickerSection({
  selectedNote,
  selectedOctave,
  onNoteChange,
  onOctaveChange,
  onPlay,
}: {
  selectedNote: string;
  selectedOctave: number;
  onNoteChange: (note: string) => void;
  onOctaveChange: (octave: number) => void;
  onPlay: (fullName: string) => void;
}) {
  const { t } = useTranslation();
  const noteData = getNoteData(selectedNote, selectedOctave);

  return (
    <section aria-labelledby="section-note-picker" className="space-y-4">
      <h2
        id="section-note-picker"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200"
      >
        {t('group1.demo.notePicker')}
      </h2>

      {/* Selectors */}
      <div className="flex flex-wrap gap-4">
        {/* Note dropdown */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="note-select"
            className="text-sm font-medium text-gray-600 dark:text-gray-400"
          >
            {t('group1.demo.selectNote')}
          </label>
          <select
            id="note-select"
            value={selectedNote}
            onChange={(e) => onNoteChange(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {NOTE_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
                {getNoteData(name, selectedOctave)?.enharmonic
                  ? ` / ${getNoteData(name, selectedOctave)!.enharmonic}`
                  : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Octave dropdown */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="octave-select"
            className="text-sm font-medium text-gray-600 dark:text-gray-400"
          >
            {t('group1.demo.selectOctave')}
          </label>
          <select
            id="octave-select"
            value={selectedOctave}
            onChange={(e) => onOctaveChange(Number(e.target.value))}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            {OCTAVE_RANGE.map((oct) => (
              <option key={oct} value={oct}>
                {t('group1.demo.octave')} {oct}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Note info display */}
      {noteData && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-3xl font-bold text-indigo-700 dark:text-indigo-300">
                {noteData.name}
                <span className="text-lg font-normal text-gray-500 dark:text-gray-400 ml-1">
                  {noteData.octave}
                </span>
              </span>
              {noteData.enharmonic && (
                <span className="ml-3 text-lg text-rose-600 dark:text-rose-400">
                  = {noteData.enharmonic}{noteData.octave}
                </span>
              )}
            </div>
            <button
              onClick={() => onPlay(noteData.fullName)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700
                         transition-colors text-sm font-medium"
              aria-label={`${t('audio.play')} ${noteData.fullName}`}
            >
              ▶ {t('group1.demo.playSelectedNote')}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <InfoCard label={t('group1.demo.frequency')} value={`${formatFreq(noteData.frequency)} Hz`} />
            <InfoCard label={t('group1.demo.midiNumber')} value={String(noteData.midi)} />
            <InfoCard label={t('group1.demo.solfege')} value={noteData.solfege} accent />
            <InfoCard
              label={t('group1.demo.enharmonic')}
              value={noteData.enharmonic ? `${noteData.enharmonic}${noteData.octave}` : t('group1.demo.noEnharmonic')}
              accent={!!noteData.enharmonic}
            />
          </div>
        </div>
      )}
    </section>
  );
}

function InfoCard({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</div>
      <div
        className={`font-mono text-lg font-semibold ${
          accent
            ? 'text-purple-600 dark:text-purple-400'
            : 'text-gray-800 dark:text-gray-200'
        }`}
      >
        {value}
      </div>
    </div>
  );
}

// ─── Piano Keyboard Section ──────────────────────────────────────────────────

function PianoKeyboardSection({
  octave,
  selectedKey,
  onKeyClick,
}: {
  octave: number;
  selectedKey: string | null;
  onKeyClick: (note: NoteEntry) => void;
}) {
  const { t } = useTranslation();

  // Build white keys for this octave + next C
  const whiteKeys = useMemo(() => {
    const keys: NoteEntry[] = [];
    for (const name of WHITE_KEYS_PER_OCTAVE) {
      const note = getNoteData(name, octave);
      if (note) keys.push(note);
    }
    // Add the next C (start of next octave)
    const nextC = getNoteData('C', octave + 1);
    if (nextC) keys.push(nextC);
    return keys;
  }, [octave]);

  // Build black keys for this octave
  const blackKeys = useMemo(() => {
    return BLACK_KEY_DEFS.map((def) => {
      const note = getNoteData(def.name, octave);
      return note ? { ...def, note } : null;
    }).filter(Boolean) as { name: string; afterWhite: number; note: NoteEntry }[];
  }, [octave]);

  const containerWidth = whiteKeys.length * WHITE_KEY_WIDTH;

  return (
    <section aria-labelledby="section-piano" className="space-y-4">
      <h2
        id="section-piano"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200"
      >
        {t('group1.demo.pianoKeyboard')}
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {t('group1.demo.clickKey')}
      </p>

      {/* Piano container */}
      <div className="overflow-x-auto pb-4">
        <div
          className="relative select-none mx-auto"
          style={{ width: containerWidth, height: WHITE_KEY_HEIGHT }}
          role="group"
          aria-label={`Piano keyboard, octave ${octave}`}
        >
          {/* White keys */}
          {whiteKeys.map((key, i) => {
            const isSelected = selectedKey === key.fullName;
            return (
              <button
                key={key.fullName}
                onClick={() => onKeyClick(key)}
                className={`absolute border border-gray-300 dark:border-gray-600 rounded-b-md
                           flex flex-col items-center justify-end pb-2 transition-all duration-100
                           focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-inset ${
                  isSelected
                    ? 'bg-indigo-200 dark:bg-indigo-800 border-indigo-400 dark:border-indigo-500 shadow-inner'
                    : 'bg-white dark:bg-gray-100 hover:bg-gray-50 dark:hover:bg-gray-200 active:bg-gray-100 dark:active:bg-gray-300'
                }`}
                style={{
                  left: i * WHITE_KEY_WIDTH,
                  top: 0,
                  width: WHITE_KEY_WIDTH,
                  height: WHITE_KEY_HEIGHT,
                  zIndex: 1,
                }}
                aria-label={`${key.fullName}: ${key.frequency.toFixed(2)} Hz`}
              >
                <span className={`text-xs font-medium ${
                  isSelected
                    ? 'text-indigo-700 dark:text-indigo-200'
                    : 'text-gray-500 dark:text-gray-600'
                }`}>
                  {key.name}
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">{key.octave}</span>
                </span>
              </button>
            );
          })}

          {/* Black keys */}
          {blackKeys.map(({ note, afterWhite }) => {
            const isSelected = selectedKey === note.fullName;
            const leftPos = (afterWhite + 1) * WHITE_KEY_WIDTH - BLACK_KEY_WIDTH / 2;
            return (
              <button
                key={note.fullName}
                onClick={() => onKeyClick(note)}
                className={`absolute rounded-b-md flex flex-col items-center justify-end pb-1.5
                           transition-all duration-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                  isSelected
                    ? 'bg-indigo-600 dark:bg-indigo-500 shadow-lg'
                    : 'bg-gray-900 dark:bg-gray-800 hover:bg-gray-700 dark:hover:bg-gray-600 active:bg-gray-600 dark:active:bg-gray-500'
                }`}
                style={{
                  left: leftPos,
                  top: 0,
                  width: BLACK_KEY_WIDTH,
                  height: BLACK_KEY_HEIGHT,
                  zIndex: 2,
                }}
                aria-label={`${note.name}/${note.enharmonic}${note.octave}: ${note.frequency.toFixed(2)} Hz`}
              >
                {/* Sharp name */}
                <span className={`text-[10px] font-semibold leading-tight ${
                  isSelected ? 'text-white' : 'text-gray-200'
                }`}>
                  {note.name}
                </span>
                {/* Flat (enharmonic) name */}
                {note.enharmonic && (
                  <span className={`text-[9px] leading-tight ${
                    isSelected ? 'text-indigo-200' : 'text-gray-400'
                  }`}>
                    {note.enharmonic}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected key info */}
      {selectedKey && (() => {
        const note = allNotes.find((n) => n.fullName === selectedKey);
        if (!note) return null;
        return (
          <div className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/20 p-4 flex flex-wrap items-center gap-4">
            <span className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
              {note.name}{note.octave}
            </span>
            {note.enharmonic && (
              <span className="text-sm text-rose-600 dark:text-rose-400 font-medium">
                {t('group1.demo.enharmonic')}: {note.enharmonic}{note.octave}
              </span>
            )}
            <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
              {formatFreq(note.frequency)} Hz
            </span>
            <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
              MIDI {note.midi}
            </span>
            <span className="text-sm text-purple-600 dark:text-purple-400 font-medium">
              {note.solfege}
            </span>
          </div>
        );
      })()}
    </section>
  );
}

// ─── Octave Explorer Section ─────────────────────────────────────────────────

function OctaveExplorerSection({
  baseOctave,
  onPlay,
}: {
  baseOctave: number;
  onPlay: (fullName: string) => void;
}) {
  const { t } = useTranslation();

  const lowerNotes = useMemo(() => getOctaveNotes(baseOctave), [baseOctave]);
  const upperNotes = useMemo(() => getOctaveNotes(baseOctave + 1), [baseOctave]);

  // Only show natural + sharp notes (12 per octave)
  const chromaticLower = lowerNotes;
  const chromaticUpper = upperNotes;

  return (
    <section aria-labelledby="section-octave-explorer" className="space-y-4">
      <h2
        id="section-octave-explorer"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200"
      >
        {t('group1.demo.octaveExplorer')}
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {t('group1.demo.frequencyDoublingDesc')}
      </p>

      {/* Frequency comparison table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-indigo-200 dark:border-indigo-800">
              <th className="py-2 px-3 text-left text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group1.demo.noteName')}
              </th>
              <th className="py-2 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group1.demo.lowerOctave')} ({baseOctave})
              </th>
              <th className="py-2 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group1.demo.higherOctave')} ({baseOctave + 1})
              </th>
              <th className="py-2 px-3 text-center text-indigo-700 dark:text-indigo-300 font-semibold">
                {t('group1.demo.ratio')}
              </th>
            </tr>
          </thead>
          <tbody>
            {chromaticLower.map((lowerNote) => {
              const upperNote = chromaticUpper.find((n) => n.name === lowerNote.name);
              if (!upperNote) return null;
              const ratio = upperNote.frequency / lowerNote.frequency;
              return (
                <tr
                  key={lowerNote.name}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors"
                >
                  <td className="py-2.5 px-3 font-bold text-indigo-700 dark:text-indigo-300">
                    {lowerNote.name}
                    {lowerNote.enharmonic && (
                      <span className="text-xs text-gray-400 dark:text-gray-500 font-normal">
                        /{lowerNote.enharmonic}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => onPlay(lowerNote.fullName)}
                      className="font-mono text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors underline-offset-2 hover:underline"
                      aria-label={`Play ${lowerNote.fullName}`}
                    >
                      {formatFreq(lowerNote.frequency)} Hz
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => onPlay(upperNote.fullName)}
                      className="font-mono text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors underline-offset-2 hover:underline"
                      aria-label={`Play ${upperNote.fullName}`}
                    >
                      {formatFreq(upperNote.frequency)} Hz
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                    {ratio.toFixed(2)}×
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Visual highlight: A4 = 440, A5 = 880 */}
      <div className="rounded-xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 p-4">
        <div className="flex items-center justify-center gap-6 flex-wrap">
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-300">A{baseOctave}</div>
            <div className="font-mono text-lg text-gray-800 dark:text-gray-200">
              {getNoteData('A', baseOctave)?.frequency.toFixed(2) ?? '—'} Hz
            </div>
          </div>
          <div className="text-3xl text-amber-500 dark:text-amber-400 font-bold">→</div>
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-300">A{baseOctave + 1}</div>
            <div className="font-mono text-lg text-gray-800 dark:text-gray-200">
              {getNoteData('A', baseOctave + 1)?.frequency.toFixed(2) ?? '—'} Hz
            </div>
          </div>
          <div className="text-sm text-amber-600 dark:text-amber-400 font-medium">
            2× {t('group1.demo.frequency').toLowerCase()}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Synth Selector Section ──────────────────────────────────────────────────

function SynthSelectorSection({
  currentPreset,
  onPresetChange,
  onPlayPreview,
}: {
  currentPreset: SynthPreset;
  onPresetChange: (preset: SynthPreset) => void;
  onPlayPreview: () => void;
}) {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="section-synth" className="space-y-4">
      <h2
        id="section-synth"
        className="text-2xl font-bold text-indigo-800 dark:text-indigo-200"
      >
        {t('group1.demo.synthSelector')}
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {t('group1.demo.selectSynth')}
      </p>

      <div className="flex flex-wrap gap-3">
        {SYNTH_PRESETS.map(({ id, labelKey }) => (
          <button
            key={id}
            onClick={() => onPresetChange(id)}
            className={`px-5 py-2.5 rounded-lg font-medium transition-all ${
              currentPreset === id
                ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300 dark:ring-indigo-700'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/20'
            }`}
            aria-pressed={currentPreset === id}
          >
            {t(labelKey)}
          </button>
        ))}

        <button
          onClick={onPlayPreview}
          className="px-5 py-2.5 rounded-lg font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors ml-2"
          aria-label={t('audio.play')}
        >
          ▶ {t('audio.play')} A4
        </button>
      </div>
    </section>
  );
}

// ─── Main Group1Demo Component ───────────────────────────────────────────────

export default function Group1Demo() {
  const { t } = useTranslation();
  const {
    playNote,
    synthPreset,
    setSynthPreset,
  } = useSharedAudio();
  const { markVisited } = useProgress();

  // Note picker state
  const [selectedNote, setSelectedNote] = useState('C');
  const [selectedOctave, setSelectedOctave] = useState(4);

  // Piano state (shows octave 4)
  const pianoOctave = 4;
  const [selectedPianoKey, setSelectedPianoKey] = useState<string | null>(null);

  // Octave explorer base octave
  const explorerBaseOctave = 4;

  // Mark page as visited
  useEffect(() => {
    markVisited(1, 'demo');
  }, [markVisited]);

  // Initialize audio on first interaction
  const handlePlayNote = useCallback(
    async (fullName: string) => {
      await initAudio();
      await playNote(fullName, '8n');
    },
    [playNote],
  );

  // Note picker handlers
  const handleNoteChange = useCallback((note: string) => {
    setSelectedNote(note);
    // Also update piano highlight if the note is in piano range
    const noteData = getNoteData(note, 4); // piano is octave 4
    if (noteData) {
      setSelectedPianoKey(noteData.fullName);
    } else {
      setSelectedPianoKey(null);
    }
  }, []);

  const handleOctaveChange = useCallback((octave: number) => {
    setSelectedOctave(octave);
    // If the selected note is in octave 4 (piano range), keep piano highlight
    if (octave === 4) {
      const noteData = getNoteData(selectedNote, 4);
      setSelectedPianoKey(noteData?.fullName ?? null);
    } else {
      setSelectedPianoKey(null);
    }
  }, [selectedNote]);

  // Piano key click handler
  const handlePianoKeyClick = useCallback(
    (note: NoteEntry) => {
      setSelectedPianoKey(note.fullName);
      setSelectedNote(note.name);
      setSelectedOctave(note.octave);
      handlePlayNote(note.fullName);
    },
    [handlePlayNote],
  );

  // Synth preview
  const handleSynthPreview = useCallback(() => {
    handlePlayNote('A4');
  }, [handlePlayNote]);

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Page Title */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group1.demo.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.1.description')}
        </p>
      </header>

      {/* ─── Synth Selector ───────────────────────────────────────────── */}
      <SynthSelectorSection
        currentPreset={synthPreset}
        onPresetChange={setSynthPreset}
        onPlayPreview={handleSynthPreview}
      />

      {/* ─── Note Picker ──────────────────────────────────────────────── */}
      <NotePickerSection
        selectedNote={selectedNote}
        selectedOctave={selectedOctave}
        onNoteChange={handleNoteChange}
        onOctaveChange={handleOctaveChange}
        onPlay={handlePlayNote}
      />

      {/* ─── Piano Keyboard ───────────────────────────────────────────── */}
      <PianoKeyboardSection
        octave={pianoOctave}
        selectedKey={selectedPianoKey}
        onKeyClick={handlePianoKeyClick}
      />

      {/* ─── Octave Explorer ──────────────────────────────────────────── */}
      <OctaveExplorerSection
        baseOctave={explorerBaseOctave}
        onPlay={handlePlayNote}
      />

      {/* ─── Navigation ───────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/1/intro"
          className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
        >
          ← {t('groups.1.intro')}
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
