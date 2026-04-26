import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { initAudio } from '../hooks/useAudio';
import { useSharedAudio } from '../context/AudioContext';
import { useProgress } from '../hooks/useProgress';
import keysData from '../data/keys.json';
import chordsData from '../data/chords.json';

// ─── Types ───────────────────────────────────────────────────────────────────

interface DiatonicChord {
  degree: string;
  chord: string;
  quality: string;
  fullName: string;
}

interface KeyEntry {
  tonic: string;
  mode: string;
  name: string;
  signature: { sharps: number; flats: number; accidentals: string[] };
  notes: string[];
  diatonicChords: DiatonicChord[];
  seventhChords: DiatonicChord[];
  relative: string;
  parallel: string;
  commonProgressions: Record<string, { chords: string[]; description: string }>;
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

const allKeys = keysData.data as KeyEntry[];
const allChords = chordsData.data as ChordEntry[];

// ─── Constants ───────────────────────────────────────────────────────────────

const ROOT_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** Roman numeral indices into diatonicChords array */
const ROMAN_NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];

/** Progression definitions: name → array of diatonic chord indices */
const PROGRESSION_DEFS: Record<string, { numerals: number[]; labelKey: string }> = {
  'I-IV-V-I': { numerals: [0, 3, 4, 0], labelKey: 'group4.intro.progI_IV_V_I' },
  'I-V-vi-IV': { numerals: [0, 4, 5, 3], labelKey: 'group4.intro.progI_V_vi_IV' },
  'ii-V-I': { numerals: [1, 4, 0], labelKey: 'group4.intro.progii_V_I' },
  'I-vi-IV-V': { numerals: [0, 5, 3, 4], labelKey: 'group4.intro.progI_V_vi_IV' },
  'vi-IV-I-V': { numerals: [5, 3, 0, 4], labelKey: 'group4.intro.progI_V_vi_IV' },
  'I-vi-ii-V': { numerals: [0, 5, 1, 4], labelKey: 'group4.intro.progii_V_I' },
};

/** Chord suggestion transitions: degree index → common next degree indices */
const CHORD_SUGGESTIONS: Record<number, number[]> = {
  0: [3, 4, 5, 1], // I → IV, V, vi, ii
  1: [4, 6, 3],    // ii → V, vii°, IV
  2: [3, 5, 1],    // iii → IV, vi, ii
  3: [4, 0, 1],    // IV → V, I, ii
  4: [0, 5],       // V → I, vi
  5: [1, 3, 4, 0], // vi → ii, IV, V, I
  6: [0, 2],       // vii° → I, iii
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function noteIndex(note: string): number {
  return ROOT_NOTES.indexOf(note);
}

function getChordEntry(root: string, quality: string): ChordEntry | undefined {
  return allChords.find((c) => c.root === root && c.quality === quality);
}

function getChordNotesWithOctave(root: string, quality: string, baseOctave = 4): string[] {
  const entry = getChordEntry(root, quality);
  if (entry) {
    return entry.notes.map((n) => `${n}${baseOctave}`);
  }
  return [`${root}${baseOctave}`];
}

/** Get the secondary dominant root for a target chord root (up a P5 = 7 semitones) */
function getSecondaryDominantRoot(targetRoot: string): string {
  const idx = noteIndex(targetRoot);
  if (idx === -1) return targetRoot;
  return ROOT_NOTES[(idx + 7) % 12];
}

/** Get signature display string */
function getSignatureDisplay(sig: KeyEntry['signature']): string {
  if (sig.sharps === 0 && sig.flats === 0) return '♮';
  if (sig.sharps > 0) return `${sig.sharps} ♯ (${sig.accidentals.join(', ')})`;
  return `${sig.flats} ♭ (${sig.accidentals.join(', ')})`;
}

// ─── Section 1: Key Explorer ─────────────────────────────────────────────────

function KeyExplorerSection() {
  const { t } = useTranslation();
  const { playScale, playChord } = useSharedAudio();
  const [selectedKeyIdx, setSelectedKeyIdx] = useState(0);

  const keyEntry = allKeys[selectedKeyIdx];

  const handlePlayScale = useCallback(async () => {
    await initAudio();
    const notes = keyEntry.notes.map((n) => `${n}4`);
    notes.push(`${keyEntry.notes[0]}5`);
    playScale(notes, '8n');
  }, [keyEntry, playScale]);

  const handlePlayChord = useCallback(async (root: string, quality: string) => {
    await initAudio();
    const notes = getChordNotesWithOctave(root, quality);
    playChord(notes, '4n');
  }, [playChord]);

  return (
    <section aria-labelledby="section-key-explorer" className="space-y-6">
      <div>
        <h2
          id="section-key-explorer"
          className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-2"
        >
          {t('group4.demo.keyExplorer')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group4.demo.keyExplorerDesc')}
        </p>
      </div>

      {/* Key selector */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group4.demo.selectKey')}
          </label>
          <select
            value={selectedKeyIdx}
            onChange={(e) => setSelectedKeyIdx(Number(e.target.value))}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
          >
            {allKeys.map((k, i) => (
              <option key={k.name} value={i}>{k.name}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handlePlayScale}
          className="px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        >
          ▶ {t('group4.demo.playScale')}
        </button>
      </div>

      {/* Key info */}
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 p-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('group4.demo.keySignature')}</div>
            <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
              {getSignatureDisplay(keyEntry.signature)}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('group4.demo.relativeKey')}</div>
            <div className="font-semibold text-gray-800 dark:text-gray-200">{keyEntry.relative}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('group4.demo.parallelKey')}</div>
            <div className="font-semibold text-gray-800 dark:text-gray-200">{keyEntry.parallel}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('group4.demo.scaleNotes')}</div>
            <div className="font-mono text-sm font-semibold text-gray-800 dark:text-gray-200">
              {keyEntry.notes.join(' ')}
            </div>
          </div>
        </div>
      </div>

      {/* Diatonic chords table */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
          {t('group4.demo.diatonicChordsLabel')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-emerald-200 dark:border-emerald-800">
                <th className="text-left py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{t('group4.demo.degree')}</th>
                <th className="text-left py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{t('group4.demo.chord')}</th>
                <th className="text-left py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{t('group4.demo.quality')}</th>
                <th className="text-left py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{t('group4.demo.fullName')}</th>
                <th className="text-center py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">▶</th>
              </tr>
            </thead>
            <tbody>
              {keyEntry.diatonicChords.map((dc) => (
                <tr
                  key={dc.degree}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                >
                  <td className="py-2 px-3 font-mono font-bold text-gray-800 dark:text-gray-200">{dc.degree}</td>
                  <td className="py-2 px-3 font-semibold text-gray-700 dark:text-gray-300">{dc.chord}</td>
                  <td className="py-2 px-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      dc.quality === 'major'
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : dc.quality === 'minor'
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                    }`}>
                      {dc.quality}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{dc.fullName}</td>
                  <td className="py-2 px-3 text-center">
                    <button
                      onClick={() => handlePlayChord(dc.chord, dc.quality)}
                      className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-200 font-bold text-lg"
                      title={`Play ${dc.fullName}`}
                    >
                      ▶
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// ─── Section 2: Progression Player ───────────────────────────────────────────

function ProgressionPlayerSection() {
  const { t } = useTranslation();
  const { playProgression, isPlaying, stop } = useSharedAudio();
  const [selectedKeyIdx, setSelectedKeyIdx] = useState(0);
  const [selectedProg, setSelectedProg] = useState('I-IV-V-I');

  const keyEntry = allKeys[selectedKeyIdx];
  const progDef = PROGRESSION_DEFS[selectedProg];

  const progressionChords = useMemo(() => {
    if (!progDef) return [];
    return progDef.numerals.map((idx) => {
      const dc = keyEntry.diatonicChords[idx];
      if (!dc) return null;
      return {
        degree: ROMAN_NUMERALS[idx],
        root: dc.chord,
        quality: dc.quality,
        fullName: dc.fullName,
      };
    }).filter(Boolean);
  }, [keyEntry, progDef]);

  const handlePlay = useCallback(async () => {
    if (isPlaying) {
      stop();
      return;
    }
    await initAudio();
    const chordNotes = progressionChords.map((c) =>
      getChordNotesWithOctave(c!.root, c!.quality)
    );
    playProgression(chordNotes, '2n');
  }, [progressionChords, playProgression, isPlaying, stop]);

  return (
    <section aria-labelledby="section-progression-player" className="space-y-6">
      <div>
        <h2
          id="section-progression-player"
          className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-2"
        >
          {t('group4.demo.progressionPlayer')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group4.demo.progressionPlayerDesc')}
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group4.demo.selectProgression')}
          </label>
          <select
            value={selectedProg}
            onChange={(e) => setSelectedProg(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
          >
            {Object.keys(PROGRESSION_DEFS).map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group4.demo.selectKeyForProgression')}
          </label>
          <select
            value={selectedKeyIdx}
            onChange={(e) => setSelectedKeyIdx(Number(e.target.value))}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
          >
            {allKeys.filter((k) => k.mode === 'major').map((k) => {
              const realIdx = allKeys.indexOf(k);
              return <option key={k.name} value={realIdx}>{k.name}</option>;
            })}
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={handlePlay}
            className={`px-5 py-2.5 rounded-lg font-medium transition-colors ${
              isPlaying
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {isPlaying ? `⏹ ${t('group4.demo.stopPlayback')}` : `▶ ${t('group4.demo.playProgression')}`}
          </button>
        </div>
      </div>

      {/* Chord display */}
      <div className="flex flex-wrap gap-3">
        {progressionChords.map((c, i) => (
          <div
            key={`${c!.degree}-${i}`}
            className="flex flex-col items-center bg-white dark:bg-gray-800 rounded-xl border border-emerald-200 dark:border-emerald-800 p-4 min-w-[100px]"
          >
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mb-1">{c!.degree}</div>
            <div className="text-lg font-bold text-gray-800 dark:text-gray-200">{c!.root}</div>
            <div className={`text-xs px-2 py-0.5 rounded-full mt-1 ${
              c!.quality === 'major'
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                : c!.quality === 'minor'
                ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
            }`}>
              {c!.quality}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Section 3: Roman Numeral Builder ────────────────────────────────────────

function RomanNumeralBuilderSection() {
  const { t } = useTranslation();
  const { playProgression, isPlaying, stop } = useSharedAudio();
  const [selectedKeyIdx, setSelectedKeyIdx] = useState(0);
  const [progression, setProgression] = useState<number[]>([]);

  const keyEntry = allKeys[selectedKeyIdx];

  const addChord = useCallback((degreeIdx: number) => {
    setProgression((prev) => [...prev, degreeIdx]);
  }, []);

  const removeLast = useCallback(() => {
    setProgression((prev) => prev.slice(0, -1));
  }, []);

  const clearAll = useCallback(() => {
    setProgression([]);
  }, []);

  const handlePlay = useCallback(async () => {
    if (isPlaying) {
      stop();
      return;
    }
    if (progression.length === 0) return;
    await initAudio();
    const chordNotes = progression.map((idx) => {
      const dc = keyEntry.diatonicChords[idx];
      return getChordNotesWithOctave(dc.chord, dc.quality);
    });
    playProgression(chordNotes, '2n');
  }, [progression, keyEntry, playProgression, isPlaying, stop]);

  const qualityColor = (quality: string) => {
    if (quality === 'major') return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700';
    if (quality === 'minor') return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-blue-700';
    return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700';
  };

  return (
    <section aria-labelledby="section-roman-numeral-builder" className="space-y-6">
      <div>
        <h2
          id="section-roman-numeral-builder"
          className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-2"
        >
          {t('group4.demo.romanNumeralBuilder')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group4.demo.romanNumeralBuilderDesc')}
        </p>
      </div>

      {/* Key selector */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
          {t('group4.demo.selectKeyForBuilder')}
        </label>
        <select
          value={selectedKeyIdx}
          onChange={(e) => {
            setSelectedKeyIdx(Number(e.target.value));
            setProgression([]);
          }}
          className="w-60 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                     px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                     focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
        >
          {allKeys.filter((k) => k.mode === 'major').map((k) => {
            const realIdx = allKeys.indexOf(k);
            return <option key={k.name} value={realIdx}>{k.name}</option>;
          })}
        </select>
      </div>

      {/* Available numerals */}
      <div>
        <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
          {t('group4.demo.availableNumerals')}
        </div>
        <div className="flex flex-wrap gap-2">
          {keyEntry.diatonicChords.map((dc, i) => (
            <button
              key={dc.degree}
              onClick={() => addChord(i)}
              className={`px-4 py-3 rounded-lg font-bold border-2 transition-all hover:scale-105 active:scale-95 ${qualityColor(dc.quality)}`}
              title={`${dc.fullName} (${dc.quality})`}
            >
              <div className="text-lg">{ROMAN_NUMERALS[i]}</div>
              <div className="text-xs opacity-75">{dc.chord} {dc.quality}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Built progression */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group4.demo.yourProgression')}
          </div>
          <div className="flex gap-2">
            {progression.length > 0 && (
              <>
                <button
                  onClick={removeLast}
                  className="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  {t('group4.demo.removeLast')}
                </button>
                <button
                  onClick={clearAll}
                  className="px-3 py-1.5 text-sm bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                >
                  {t('group4.demo.clearAll')}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="min-h-[80px] rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 p-4">
          {progression.length === 0 ? (
            <p className="text-gray-400 dark:text-gray-500 text-center py-4">
              {t('group4.demo.emptyProgression')}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 items-center">
              {progression.map((idx, i) => {
                const dc = keyEntry.diatonicChords[idx];
                return (
                  <div key={`${idx}-${i}`} className="flex items-center gap-2">
                    <div className={`px-3 py-2 rounded-lg border font-bold ${qualityColor(dc.quality)}`}>
                      <span className="text-lg">{ROMAN_NUMERALS[idx]}</span>
                      <span className="text-xs ml-1 opacity-75">{dc.chord}</span>
                    </div>
                    {i < progression.length - 1 && (
                      <span className="text-gray-400 dark:text-gray-500 font-bold">→</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {progression.length > 0 && (
          <button
            onClick={handlePlay}
            className={`mt-3 px-5 py-2.5 rounded-lg font-medium transition-colors ${
              isPlaying
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {isPlaying ? `⏹ ${t('group4.demo.stopPlayback')}` : `▶ ${t('group4.demo.playCustom')}`}
          </button>
        )}
      </div>
    </section>
  );
}

// ─── Section 4: Secondary Dominant Finder ────────────────────────────────────

function SecondaryDominantFinderSection() {
  const { t } = useTranslation();
  const { playProgression } = useSharedAudio();
  const [selectedKeyIdx, setSelectedKeyIdx] = useState(0);

  const keyEntry = allKeys[selectedKeyIdx];

  const secondaryDominants = useMemo(() => {
    return keyEntry.diatonicChords.slice(1).map((dc, i) => {
      const degreeIdx = i + 1;
      const targetRoot = dc.chord;
      const sdRoot = getSecondaryDominantRoot(targetRoot);
      const sdQuality = 'dominant 7th';
      const notation = `V${'/'}${ROMAN_NUMERALS[degreeIdx]}`;
      const sdEntry = getChordEntry(sdRoot, sdQuality);
      return {
        notation,
        targetDegree: ROMAN_NUMERALS[degreeIdx],
        targetChord: dc.fullName,
        sdRoot,
        sdQuality,
        sdName: sdEntry ? sdEntry.displayName : `${sdRoot}7`,
        sdSymbol: sdEntry ? sdEntry.symbol : `${sdRoot}7`,
        resolvesTo: dc.fullName,
      };
    });
  }, [keyEntry]);

  const handlePlaySD = useCallback(async (sdRoot: string, sdQuality: string, targetRoot: string, targetQuality: string) => {
    await initAudio();
    const sdNotes = getChordNotesWithOctave(sdRoot, sdQuality);
    const targetNotes = getChordNotesWithOctave(targetRoot, targetQuality);
    playProgression([sdNotes, targetNotes], '2n');
  }, [playProgression]);

  return (
    <section aria-labelledby="section-secondary-dominant-finder" className="space-y-6">
      <div>
        <h2
          id="section-secondary-dominant-finder"
          className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-2"
        >
          {t('group4.demo.secondaryDominantFinder')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group4.demo.secondaryDominantFinderDesc')}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
          {t('group4.demo.selectKeyForSD')}
        </label>
        <select
          value={selectedKeyIdx}
          onChange={(e) => setSelectedKeyIdx(Number(e.target.value))}
          className="w-60 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                     px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                     focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
        >
          {allKeys.filter((k) => k.mode === 'major').map((k) => {
            const realIdx = allKeys.indexOf(k);
            return <option key={k.name} value={realIdx}>{k.name}</option>;
          })}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-emerald-200 dark:border-emerald-800">
              <th className="text-left py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{t('group4.demo.sdNotation')}</th>
              <th className="text-left py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{t('group4.demo.targetChord')}</th>
              <th className="text-left py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{t('group4.demo.secondaryDominantChord')}</th>
              <th className="text-left py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">{t('group4.demo.resolvesTo')}</th>
              <th className="text-center py-2 px-3 text-emerald-700 dark:text-emerald-300 font-semibold">▶</th>
            </tr>
          </thead>
          <tbody>
            {secondaryDominants.map((sd) => (
              <tr
                key={sd.notation}
                className="border-b border-gray-200 dark:border-gray-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
              >
                <td className="py-2 px-3 font-mono font-bold text-amber-700 dark:text-amber-300">{sd.notation}</td>
                <td className="py-2 px-3 text-gray-700 dark:text-gray-300">{sd.targetDegree} — {sd.targetChord}</td>
                <td className="py-2 px-3 font-semibold text-gray-800 dark:text-gray-200">{sd.sdName}</td>
                <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{sd.resolvesTo}</td>
                <td className="py-2 px-3 text-center">
                  <button
                    onClick={() => {
                      const dc = keyEntry.diatonicChords[ROMAN_NUMERALS.indexOf(sd.targetDegree)];
                      if (dc) handlePlaySD(sd.sdRoot, sd.sdQuality, dc.chord, dc.quality);
                    }}
                    className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-200 font-medium"
                  >
                    {t('group4.demo.playResolution')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ─── Section 5: Chord Suggestion Engine ──────────────────────────────────────

function ChordSuggestionEngineSection() {
  const { t } = useTranslation();
  const { playProgression } = useSharedAudio();
  const [selectedKeyIdx, setSelectedKeyIdx] = useState(0);
  const [currentDegreeIdx, setCurrentDegreeIdx] = useState(0);

  const keyEntry = allKeys[selectedKeyIdx];
  const currentChord = keyEntry.diatonicChords[currentDegreeIdx];
  const suggestions = CHORD_SUGGESTIONS[currentDegreeIdx] || [];

  const handlePlayTransition = useCallback(async (targetIdx: number) => {
    await initAudio();
    const fromChord = keyEntry.diatonicChords[currentDegreeIdx];
    const toChord = keyEntry.diatonicChords[targetIdx];
    const fromNotes = getChordNotesWithOctave(fromChord.chord, fromChord.quality);
    const toNotes = getChordNotesWithOctave(toChord.chord, toChord.quality);
    playProgression([fromNotes, toNotes], '2n');
  }, [keyEntry, currentDegreeIdx, playProgression]);

  return (
    <section aria-labelledby="section-chord-suggestion" className="space-y-6">
      <div>
        <h2
          id="section-chord-suggestion"
          className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-2"
        >
          {t('group4.demo.chordSuggestion')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group4.demo.chordSuggestionDesc')}
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group4.demo.selectKeyForBuilder')}
          </label>
          <select
            value={selectedKeyIdx}
            onChange={(e) => {
              setSelectedKeyIdx(Number(e.target.value));
              setCurrentDegreeIdx(0);
            }}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
          >
            {allKeys.filter((k) => k.mode === 'major').map((k) => {
              const realIdx = allKeys.indexOf(k);
              return <option key={k.name} value={realIdx}>{k.name}</option>;
            })}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t('group4.demo.currentChord')}
          </label>
          <select
            value={currentDegreeIdx}
            onChange={(e) => setCurrentDegreeIdx(Number(e.target.value))}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800
                       px-4 py-2.5 text-gray-900 dark:text-gray-100 font-medium
                       focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
          >
            {keyEntry.diatonicChords.map((dc, i) => (
              <option key={dc.degree} value={i}>{ROMAN_NUMERALS[i]} — {dc.fullName}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Current chord display */}
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-4">
        <div className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1">{t('group4.demo.currentChord')}</div>
        <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">
          {ROMAN_NUMERALS[currentDegreeIdx]} — {currentChord.fullName}
        </div>
      </div>

      {/* Suggestions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
          {t('group4.demo.suggestions')}
        </h3>
        <div className="flex flex-wrap gap-3">
          {suggestions.map((targetIdx, i) => {
            const targetChord = keyEntry.diatonicChords[targetIdx];
            const likelihood = i === 0 ? '★★★' : i === 1 ? '★★' : '★';
            return (
              <div
                key={targetIdx}
                className="flex flex-col items-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 min-w-[120px] hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors"
              >
                <div className="text-sm text-amber-500 dark:text-amber-400 mb-1">{likelihood}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{ROMAN_NUMERALS[targetIdx]}</div>
                <div className="font-bold text-gray-800 dark:text-gray-200">{targetChord.chord}</div>
                <div className={`text-xs px-2 py-0.5 rounded-full mt-1 mb-2 ${
                  targetChord.quality === 'major'
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                    : targetChord.quality === 'minor'
                    ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                }`}>
                  {targetChord.quality}
                </div>
                <button
                  onClick={() => handlePlayTransition(targetIdx)}
                  className="text-sm text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-200 font-medium"
                >
                  {t('group4.demo.playTransition')}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Section 6: Key Detection ────────────────────────────────────────────────

function KeyDetectionSection() {
  const { t } = useTranslation();
  const { playChord } = useSharedAudio();
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [results, setResults] = useState<Array<{ key: KeyEntry; matchCount: number; matchedNotes: string[] }>>([]);

  const toggleNote = useCallback((note: string) => {
    setSelectedNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note]
    );
    setResults([]);
  }, []);

  const clearNotes = useCallback(() => {
    setSelectedNotes([]);
    setResults([]);
  }, []);

  const detectKey = useCallback(() => {
    if (selectedNotes.length === 0) return;
    const normalizedSelected = selectedNotes.map((n) => n);

    const matches = allKeys.map((key) => {
      const keyNotes = key.notes;
      const matchedNotes = normalizedSelected.filter((n) => keyNotes.includes(n));
      return {
        key,
        matchCount: matchedNotes.length,
        matchedNotes,
      };
    })
    .filter((m) => m.matchCount >= 2)
    .sort((a, b) => b.matchCount - a.matchCount || a.key.name.localeCompare(b.key.name));

    setResults(matches.slice(0, 10));
  }, [selectedNotes]);

  const handlePlayKey = useCallback(async (keyEntry: KeyEntry) => {
    await initAudio();
    const notes = keyEntry.notes.map((n) => `${n}4`);
    notes.push(`${keyEntry.notes[0]}5`);
    // Play as chord for quick preview
    playChord(notes.slice(0, 4), '4n');
  }, [playChord]);

  return (
    <section aria-labelledby="section-key-detection" className="space-y-6">
      <div>
        <h2
          id="section-key-detection"
          className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 mb-2"
        >
          {t('group4.demo.keyDetection')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('group4.demo.keyDetectionDesc')}
        </p>
      </div>

      {/* Note selector */}
      <div>
        <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
          {t('group4.demo.clickToSelect')}
        </div>
        <div className="flex flex-wrap gap-2">
          {ROOT_NOTES.map((note) => {
            const isSelected = selectedNotes.includes(note);
            const isBlack = note.includes('#');
            return (
              <button
                key={note}
                onClick={() => toggleNote(note)}
                className={`w-12 h-12 rounded-lg font-mono font-bold text-sm transition-all border-2 ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-700 scale-110 shadow-lg'
                    : isBlack
                    ? 'bg-gray-800 dark:bg-gray-600 text-white border-gray-700 dark:border-gray-500 hover:bg-gray-700 dark:hover:bg-gray-500'
                    : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
              >
                {note}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected notes + actions */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {t('group4.demo.selectedNotesLabel')}:
        </div>
        <div className="flex flex-wrap gap-1">
          {selectedNotes.length === 0 ? (
            <span className="text-gray-400 dark:text-gray-500 text-sm">—</span>
          ) : (
            selectedNotes.map((n) => (
              <span
                key={n}
                className="inline-block px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded font-mono text-sm font-bold"
              >
                {n}
              </span>
            ))
          )}
        </div>
        <button
          onClick={detectKey}
          disabled={selectedNotes.length < 2}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
        >
          {t('group4.demo.detectKey')}
        </button>
        <button
          onClick={clearNotes}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium text-sm"
        >
          {t('group4.demo.clearNotes')}
        </button>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
            {t('group4.demo.matchingKeys')}
          </h3>
          <div className="space-y-2">
            {results.map((r) => (
              <div
                key={r.key.name}
                className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-800 dark:text-gray-200">{r.key.name}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {r.matchCount}/7 {t('group4.demo.ofNotesInKey')}
                  </span>
                  {r.matchCount === 7 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-medium">
                      {t('group4.demo.perfectMatch')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    {r.key.notes.map((n) => (
                      <span
                        key={n}
                        className={`w-6 h-6 rounded text-xs flex items-center justify-center font-mono font-bold ${
                          r.matchedNotes.includes(n)
                            ? 'bg-emerald-500 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => handlePlayKey(r.key)}
                    className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-200 font-bold"
                  >
                    ▶
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedNotes.length >= 2 && results.length === 0 && (
        <p className="text-gray-400 dark:text-gray-500 text-sm">
          {t('group4.demo.noMatches')}
        </p>
      )}
    </section>
  );
}

// ─── Main Group4Demo Component ───────────────────────────────────────────────

export default function Group4Demo() {
  const { t } = useTranslation();
  const { markVisited } = useProgress();

  useEffect(() => {
    markVisited(4, 'demo');
  }, [markVisited]);

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      {/* Page Title */}
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {t('group4.demo.title')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('groups.4.description')}
        </p>
      </header>

      {/* Key Explorer */}
      <KeyExplorerSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Progression Player */}
      <ProgressionPlayerSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Roman Numeral Builder */}
      <RomanNumeralBuilderSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Secondary Dominant Finder */}
      <SecondaryDominantFinderSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Chord Suggestion Engine */}
      <ChordSuggestionEngineSection />

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Key Detection */}
      <KeyDetectionSection />

      {/* Navigation */}
      <div className="flex flex-wrap gap-3 pt-4 pb-8 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/group/4/intro"
          className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
        >
          ← {t('groups.4.intro')}
        </Link>
        <Link
          to="/group/4/quiz"
          className="px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        >
          {t('groups.4.quiz')} →
        </Link>
      </div>
    </div>
  );
}
