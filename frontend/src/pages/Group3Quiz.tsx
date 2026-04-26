import { useState, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress';

// ─── Types ────────────────────────────────────────────────────────────

interface MCOption {
  labelKey: string;
  isCorrect: boolean;
}

interface MCQuestion {
  id: string;
  type: 'multiple-choice';
  questionKey: string;
  options: MCOption[];
}

interface ChordBuildQuestion {
  id: string;
  type: 'chord-build';
  questionKey: string;
  root: string;
  chordType: string;
  correctNotes: string[];
}

type Question = MCQuestion | ChordBuildQuestion;

// ─── Note selector options (12 chromatic notes) ───────────────────────

const CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// ─── Question Bank ────────────────────────────────────────────────────

const QUESTIONS: Question[] = [
  // ── Interval Identification (3 questions) ──────────────────────────
  {
    id: 'interval-id-1',
    type: 'multiple-choice',
    questionKey: 'group3.quiz.q1.question',
    options: [
      { labelKey: 'group3.quiz.q1.a', isCorrect: false },
      { labelKey: 'group3.quiz.q1.b', isCorrect: false },
      { labelKey: 'group3.quiz.q1.c', isCorrect: true },
      { labelKey: 'group3.quiz.q1.d', isCorrect: false },
    ],
  },
  {
    id: 'interval-id-2',
    type: 'multiple-choice',
    questionKey: 'group3.quiz.q2.question',
    options: [
      { labelKey: 'group3.quiz.q2.a', isCorrect: false },
      { labelKey: 'group3.quiz.q2.b', isCorrect: true },
      { labelKey: 'group3.quiz.q2.c', isCorrect: false },
      { labelKey: 'group3.quiz.q2.d', isCorrect: false },
    ],
  },
  {
    id: 'interval-id-3',
    type: 'multiple-choice',
    questionKey: 'group3.quiz.q3.question',
    options: [
      { labelKey: 'group3.quiz.q3.a', isCorrect: true },
      { labelKey: 'group3.quiz.q3.b', isCorrect: false },
      { labelKey: 'group3.quiz.q3.c', isCorrect: false },
      { labelKey: 'group3.quiz.q3.d', isCorrect: false },
    ],
  },
  // ── Chord Quality Identification (2 questions) ─────────────────────
  {
    id: 'chord-quality-1',
    type: 'multiple-choice',
    questionKey: 'group3.quiz.q4.question',
    options: [
      { labelKey: 'group3.quiz.q4.a', isCorrect: true },
      { labelKey: 'group3.quiz.q4.b', isCorrect: false },
      { labelKey: 'group3.quiz.q4.c', isCorrect: false },
      { labelKey: 'group3.quiz.q4.d', isCorrect: false },
    ],
  },
  {
    id: 'chord-quality-2',
    type: 'multiple-choice',
    questionKey: 'group3.quiz.q5.question',
    options: [
      { labelKey: 'group3.quiz.q5.a', isCorrect: false },
      { labelKey: 'group3.quiz.q5.b', isCorrect: true },
      { labelKey: 'group3.quiz.q5.c', isCorrect: false },
      { labelKey: 'group3.quiz.q5.d', isCorrect: false },
    ],
  },
  // ── Build Chord from Root + Quality (2 questions) ──────────────────
  {
    id: 'chord-build-1',
    type: 'chord-build',
    questionKey: 'group3.quiz.q6.question',
    root: 'D',
    chordType: 'minor',
    correctNotes: ['D', 'F', 'A'],
  },
  {
    id: 'chord-build-2',
    type: 'chord-build',
    questionKey: 'group3.quiz.q7.question',
    root: 'E',
    chordType: 'major',
    correctNotes: ['E', 'G#', 'B'],
  },
  // ── Inversion Identification (2 questions) ─────────────────────────
  {
    id: 'inversion-id-1',
    type: 'multiple-choice',
    questionKey: 'group3.quiz.q8.question',
    options: [
      { labelKey: 'group3.quiz.q8.a', isCorrect: false },
      { labelKey: 'group3.quiz.q8.b', isCorrect: true },
      { labelKey: 'group3.quiz.q8.c', isCorrect: false },
      { labelKey: 'group3.quiz.q8.d', isCorrect: false },
    ],
  },
  {
    id: 'inversion-id-2',
    type: 'multiple-choice',
    questionKey: 'group3.quiz.q9.question',
    options: [
      { labelKey: 'group3.quiz.q9.a', isCorrect: false },
      { labelKey: 'group3.quiz.q9.b', isCorrect: false },
      { labelKey: 'group3.quiz.q9.c', isCorrect: true },
      { labelKey: 'group3.quiz.q9.d', isCorrect: false },
    ],
  },
];

// ─── Sub-Components ───────────────────────────────────────────────────

function MCQuestionView({
  question,
  submitted,
  selectedAnswer,
  isCorrect,
  onSelect,
}: {
  question: MCQuestion;
  submitted: boolean;
  selectedAnswer: number | undefined;
  isCorrect: boolean | undefined;
  onSelect: (questionId: string, optionIndex: number, isCorrect: boolean) => void;
}) {
  const { t } = useTranslation();

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        {t(question.questionKey)}
      </h2>
      <div className="space-y-3">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrectOption = option.isCorrect;

          let btnClass =
            'w-full text-left px-4 py-3 rounded-lg border-2 transition-all duration-200 font-medium ';

          if (submitted) {
            if (isCorrectOption) {
              btnClass += 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300';
            } else if (isSelected && !isCorrectOption) {
              btnClass += 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300';
            } else {
              btnClass += 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500';
            }
          } else {
            btnClass += isSelected
              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
              : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20';
          }

          return (
            <button
              key={index}
              onClick={() => onSelect(question.id, index, option.isCorrect)}
              disabled={submitted}
              className={btnClass}
            >
              <span className="flex items-center gap-3">
                <span className="w-7 h-7 flex items-center justify-center rounded-full border-2 border-current text-sm font-bold shrink-0">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{t(option.labelKey)}</span>
                {submitted && isCorrectOption && (
                  <svg className="w-5 h-5 ml-auto text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
                {submitted && isSelected && !isCorrectOption && (
                  <svg className="w-5 h-5 ml-auto text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {submitted && (
        <div className={`mt-4 p-3 rounded-lg text-sm font-medium ${isCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
          {isCorrect ? t('group3.quiz.correct') : t('group3.quiz.incorrect')}
        </div>
      )}
    </div>
  );
}

function ChordBuildQuestionView({
  question,
  submitted,
  selectedNotes,
  isCorrect,
  onNoteClick,
  onRemoveNote,
  onSubmit,
  onReset,
}: {
  question: ChordBuildQuestion;
  submitted: boolean;
  selectedNotes: string[];
  isCorrect: boolean | undefined;
  onNoteClick: (note: string) => void;
  onRemoveNote: (index: number) => void;
  onSubmit: () => void;
  onReset: () => void;
}) {
  const { t } = useTranslation();

  const expectedCount = question.correctNotes.length;

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {t(question.questionKey)}
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {t('group3.quiz.chordBuildInstruction', { count: expectedCount })}
      </p>

      {/* Selected notes display */}
      <div className="mb-4 min-h-[56px] p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 flex flex-wrap gap-2 items-center">
        {selectedNotes.length === 0 && (
          <span className="text-gray-400 dark:text-gray-500 text-sm">
            {t('group3.quiz.clickNotesBelow')}
          </span>
        )}
        {selectedNotes.map((note, index) => {
          let noteClass = 'px-3 py-1.5 rounded-lg border-2 font-bold text-sm flex items-center gap-1.5 ';
          if (submitted) {
            const isCorrectNote = question.correctNotes[index] === note;
            noteClass += isCorrectNote
              ? 'border-green-500 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
              : 'border-red-500 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
          } else {
            noteClass += 'border-indigo-400 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 cursor-pointer hover:border-red-400 hover:bg-red-50 dark:hover:bg-red-900/20';
          }

          return (
            <button
              key={`${note}-${index}`}
              onClick={() => !submitted && onRemoveNote(index)}
              disabled={submitted}
              className={noteClass}
            >
              <span>{index + 1}.</span>
              <span>{note}</span>
              {!submitted && (
                <svg className="w-3.5 h-3.5 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      {/* Note selector grid */}
      <div className="mb-4">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
          {t('group3.quiz.selectNoteToAdd')}
        </p>
        <div className="grid grid-cols-6 gap-2">
          {CHROMATIC_NOTES.map((note) => {
            const isBlack = note.includes('#');
            const noteClass = `px-3 py-2.5 rounded-lg border-2 font-bold text-sm transition-all ${
              submitted
                ? 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-default'
                : isBlack
                  ? 'border-gray-700 dark:border-gray-500 bg-gray-800 dark:bg-gray-700 text-white hover:border-indigo-400 hover:bg-gray-700 dark:hover:bg-gray-600 cursor-pointer'
                  : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 cursor-pointer'
            }`;

            return (
              <button
                key={note}
                onClick={() => onNoteClick(note)}
                disabled={submitted || selectedNotes.length >= expectedCount}
                className={noteClass}
              >
                {note}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action buttons */}
      {!submitted && (
        <div className="flex gap-3">
          <button
            onClick={onSubmit}
            disabled={selectedNotes.length !== expectedCount}
            className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {t('group3.quiz.submit')}
          </button>
          <button
            onClick={onReset}
            disabled={selectedNotes.length === 0}
            className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {t('group3.quiz.reset')}
          </button>
        </div>
      )}

      {/* Feedback */}
      {submitted && (
        <div className={`mt-4 p-3 rounded-lg text-sm font-medium ${isCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
          {isCorrect ? (
            <span>{t('group3.quiz.correct')}</span>
          ) : (
            <span>
              {t('group3.quiz.incorrect')} &mdash; {t('group3.quiz.correctAnswer')}: {question.correctNotes.join(', ')}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────

export default function Group3Quiz() {
  const { t } = useTranslation();
  const { markVisited, recordQuizScore } = useProgress();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, boolean>>({});
  const [quizComplete, setQuizComplete] = useState(false);

  // Chord building state
  const [buildNotes, setBuildNotes] = useState<string[]>([]);

  const currentQuestion = QUESTIONS[currentIndex];
  const totalQuestions = QUESTIONS.length;
  const isCurrentSubmitted = submitted[currentQuestion.id];

  // Mark quiz page as visited
  useEffect(() => {
    markVisited(3, 'quiz');
  }, [markVisited]);

  // ─── Handlers ──────────────────────────────────────────────────────

  const handleMCAnswer = useCallback(
    (questionId: string, optionIndex: number, isCorrect: boolean) => {
      if (submitted[questionId]) return;
      setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
      setFeedback((prev) => ({ ...prev, [questionId]: isCorrect }));
      setSubmitted((prev) => ({ ...prev, [questionId]: true }));
    },
    [submitted],
  );

  const handleNoteClick = useCallback(
    (note: string) => {
      if (submitted[currentQuestion.id]) return;
      setBuildNotes((prev) => [...prev, note]);
    },
    [currentQuestion, submitted],
  );

  const handleRemoveNote = useCallback(
    (index: number) => {
      if (submitted[currentQuestion.id]) return;
      setBuildNotes((prev) => prev.filter((_, i) => i !== index));
    },
    [currentQuestion, submitted],
  );

  const handleChordBuildSubmit = useCallback(() => {
    const q = currentQuestion as ChordBuildQuestion;
    if (submitted[q.id]) return;
    const isCorrect =
      buildNotes.length === q.correctNotes.length &&
      buildNotes.every((note, i) => note === q.correctNotes[i]);
    setAnswers((prev) => ({ ...prev, [q.id]: [...buildNotes] }));
    setFeedback((prev) => ({ ...prev, [q.id]: isCorrect }));
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
  }, [currentQuestion, buildNotes, submitted]);

  const handleChordBuildReset = useCallback(() => {
    setBuildNotes([]);
  }, []);

  const handleNext = useCallback(() => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
      setBuildNotes([]);
    } else {
      // Quiz complete - calculate final score
      const finalScore = QUESTIONS.reduce((acc, q) => acc + (feedback[q.id] ? 1 : 0), 0);
      recordQuizScore(3, finalScore, totalQuestions);
      setQuizComplete(true);
    }
  }, [currentIndex, totalQuestions, feedback, recordQuizScore]);

  const handleRetry = useCallback(() => {
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted({});
    setFeedback({});
    setQuizComplete(false);
    setBuildNotes([]);
  }, []);

  // ─── Score ─────────────────────────────────────────────────────────

  const score = useMemo(() => {
    return QUESTIONS.reduce((acc, q) => acc + (feedback[q.id] ? 1 : 0), 0);
  }, [feedback]);

  // ─── Render: Quiz Complete ──────────────────────────────────────────

  if (quizComplete) {
    const percentage = Math.round((score / totalQuestions) * 100);
    let resultKey = 'group3.quiz.resultNeedsWork';
    if (percentage === 100) resultKey = 'group3.quiz.resultPerfect';
    else if (percentage >= 80) resultKey = 'group3.quiz.resultGreat';
    else if (percentage >= 60) resultKey = 'group3.quiz.resultGood';

    return (
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          {t('group3.quiz.complete')}
        </h1>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-sm border border-gray-100 dark:border-gray-700 text-center">
          {/* Score display */}
          <div className="mb-6">
            <div className="text-6xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">
              {score}/{totalQuestions}
            </div>
            <div className="text-2xl text-gray-600 dark:text-gray-300">
              {percentage}%
            </div>
          </div>

          {/* Result message */}
          <p className="text-gray-600 dark:text-gray-300 mb-8 text-lg">{t(resultKey)}</p>

          {/* Question-by-question summary */}
          <div className="grid grid-cols-9 gap-2 mb-8 max-w-md mx-auto">
            {QUESTIONS.map((q, i) => (
              <div
                key={q.id}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  feedback[q.id]
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                }`}
              >
                {i + 1}
              </div>
            ))}
          </div>

          {/* Category breakdown */}
          <div className="grid grid-cols-2 gap-3 mb-8 max-w-sm mx-auto text-left text-sm">
            {[
              { key: 'interval-id', label: t('group3.quiz.categoryInterval'), ids: QUESTIONS.filter(q => q.id.startsWith('interval-id')) },
              { key: 'chord-quality', label: t('group3.quiz.categoryChordQuality'), ids: QUESTIONS.filter(q => q.id.startsWith('chord-quality')) },
              { key: 'chord-build', label: t('group3.quiz.categoryChordBuild'), ids: QUESTIONS.filter(q => q.id.startsWith('chord-build')) },
              { key: 'inversion-id', label: t('group3.quiz.categoryInversion'), ids: QUESTIONS.filter(q => q.id.startsWith('inversion-id')) },
            ].map(({ key, label, ids }) => {
              const correct = ids.filter(q => feedback[q.id]).length;
              return (
                <div key={key} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                  <div className="font-medium text-gray-700 dark:text-gray-300">{label}</div>
                  <div className="text-gray-500 dark:text-gray-400">{correct}/{ids.length}</div>
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
            >
              {t('group3.quiz.retry')}
            </button>
            <Link
              to="/group/4/intro"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              {t('group3.quiz.nextGroup')} →
            </Link>
          </div>
        </div>

        {/* Footer navigation */}
        <div className="mt-8 flex gap-4">
          <Link
            to="/"
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            {t('group3.quiz.backToHome')}
          </Link>
        </div>
      </div>
    );
  }

  // ─── Render: Active Quiz ────────────────────────────────────────────

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        {t('group3.quiz.title')}
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {t('group3.quiz.questionCount', { current: currentIndex + 1, total: totalQuestions })}
      </p>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-8">
        <div
          className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + (isCurrentSubmitted ? 1 : 0)) / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-100 dark:border-gray-700 mb-6">
        {currentQuestion.type === 'multiple-choice' && (
          <MCQuestionView
            question={currentQuestion}
            submitted={!!isCurrentSubmitted}
            selectedAnswer={answers[currentQuestion.id] as number | undefined}
            isCorrect={feedback[currentQuestion.id]}
            onSelect={handleMCAnswer}
          />
        )}
        {currentQuestion.type === 'chord-build' && (
          <ChordBuildQuestionView
            question={currentQuestion}
            submitted={!!isCurrentSubmitted}
            selectedNotes={buildNotes}
            isCorrect={feedback[currentQuestion.id]}
            onNoteClick={handleNoteClick}
            onRemoveNote={handleRemoveNote}
            onSubmit={handleChordBuildSubmit}
            onReset={handleChordBuildReset}
          />
        )}
      </div>

      {/* Next button */}
      {isCurrentSubmitted && (
        <div className="flex justify-end mb-6">
          <button
            onClick={handleNext}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            {currentIndex < totalQuestions - 1
              ? t('group3.quiz.next')
              : t('group3.quiz.viewResults')}
          </button>
        </div>
      )}

      {/* Footer navigation */}
      <div className="flex gap-4">
        <Link
          to="/group/3/demo"
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          ← {t('groups.3.demo')}
        </Link>
        <Link
          to="/"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          {t('nav.home')}
        </Link>
      </div>
    </div>
  );
}
