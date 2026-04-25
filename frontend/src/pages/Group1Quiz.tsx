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

interface FillInQuestion {
  id: string;
  type: 'fill-in-blank';
  questionKey: string;
  placeholderKey: string;
  answer: number;
}

interface MatchingQuestion {
  id: string;
  type: 'matching';
  instructionKey: string;
  leftItems: string[];
  rightItems: string[];
  correctPairs: Record<string, string>;
}

interface TFQuestion {
  id: string;
  type: 'true-false';
  questionKey: string;
  trueKey: string;
  falseKey: string;
  answer: boolean;
}

type Question = MCQuestion | FillInQuestion | MatchingQuestion | TFQuestion;

// ─── Question Bank ────────────────────────────────────────────────────

const QUESTIONS: Question[] = [
  {
    id: 'freq-a4',
    type: 'multiple-choice',
    questionKey: 'group1.quiz.q1.question',
    options: [
      { labelKey: 'group1.quiz.q1.a', isCorrect: true },
      { labelKey: 'group1.quiz.q1.b', isCorrect: false },
      { labelKey: 'group1.quiz.q1.c', isCorrect: false },
      { labelKey: 'group1.quiz.q1.d', isCorrect: false },
    ],
  },
  {
    id: 'freq-c4',
    type: 'multiple-choice',
    questionKey: 'group1.quiz.q2.question',
    options: [
      { labelKey: 'group1.quiz.q2.a', isCorrect: false },
      { labelKey: 'group1.quiz.q2.b', isCorrect: true },
      { labelKey: 'group1.quiz.q2.c', isCorrect: false },
      { labelKey: 'group1.quiz.q2.d', isCorrect: false },
    ],
  },
  {
    id: 'midi-a4',
    type: 'fill-in-blank',
    questionKey: 'group1.quiz.q3.question',
    placeholderKey: 'group1.quiz.q3.placeholder',
    answer: 69,
  },
  {
    id: 'midi-c4',
    type: 'fill-in-blank',
    questionKey: 'group1.quiz.q4.question',
    placeholderKey: 'group1.quiz.q4.placeholder',
    answer: 60,
  },
  {
    id: 'matching-1',
    type: 'matching',
    instructionKey: 'group1.quiz.q5.instruction',
    leftItems: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    rightItems: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti'],
    correctPairs: { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Ti' },
  },
  {
    id: 'tf-cs-db',
    type: 'true-false',
    questionKey: 'group1.quiz.q6.question',
    trueKey: 'group1.quiz.q6.true',
    falseKey: 'group1.quiz.q6.false',
    answer: true,
  },
  {
    id: 'tf-eq-f',
    type: 'true-false',
    questionKey: 'group1.quiz.q7.question',
    trueKey: 'group1.quiz.q7.true',
    falseKey: 'group1.quiz.q7.false',
    answer: false,
  },
];

// ─── Shuffle utility ──────────────────────────────────────────────────

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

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
          {isCorrect ? t('group1.quiz.correct') : t('group1.quiz.incorrect')}
        </div>
      )}
    </div>
  );
}

function FillInQuestionView({
  question,
  submitted,
  value,
  onChange,
  onSubmit,
  isCorrect,
}: {
  question: FillInQuestion;
  submitted: boolean;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isCorrect: boolean | undefined;
}) {
  const { t } = useTranslation();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !submitted && value.trim()) {
      onSubmit();
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        {t(question.questionKey)}
      </h2>
      <div className="flex items-center gap-3">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t(question.placeholderKey)}
          disabled={submitted}
          className={`w-40 px-4 py-3 rounded-lg border-2 text-lg font-mono text-center outline-none transition-colors ${
            submitted
              ? isCorrect
                ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                : 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300'
              : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-indigo-500'
          }`}
        />
        {!submitted && (
          <button
            onClick={onSubmit}
            disabled={!value.trim()}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {t('group1.quiz.submit')}
          </button>
        )}
      </div>
      {submitted && (
        <div className={`mt-4 p-3 rounded-lg text-sm font-medium ${isCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
          {isCorrect ? (
            <span>{t('group1.quiz.correct')}</span>
          ) : (
            <span>
              {t('group1.quiz.incorrect')} &mdash; {t('group1.quiz.correctAnswer')}: {question.answer}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function MatchingQuestionView({
  question,
  shuffledRight,
  submitted,
  selectedNote,
  matches,
  isCorrect,
  onNoteClick,
  onSolfegeClick,
  onSubmit,
}: {
  question: MatchingQuestion;
  shuffledRight: string[];
  submitted: boolean;
  selectedNote: string | null;
  matches: Record<string, string>;
  isCorrect: boolean | undefined;
  onNoteClick: (note: string) => void;
  onSolfegeClick: (solfege: string) => void;
  onSubmit: () => void;
}) {
  const { t } = useTranslation();

  const allMatched = question.leftItems.every((note) => matches[note]);

  const getNoteButtonClass = (note: string) => {
    const isMatched = !!matches[note];
    const isSelected = selectedNote === note;

    if (submitted) {
      const correctSolfege = question.correctPairs[note];
      const isCorrectPair = matches[note] === correctSolfege;
      return `px-4 py-3 rounded-lg border-2 font-bold text-lg transition-all ${
        isCorrectPair
          ? 'border-green-500 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
          : 'border-red-500 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
      }`;
    }

    if (isMatched) {
      return 'px-4 py-3 rounded-lg border-2 border-indigo-400 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-bold text-lg transition-all cursor-pointer';
    }

    if (isSelected) {
      return 'px-4 py-3 rounded-lg border-2 border-blue-500 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-bold text-lg ring-2 ring-blue-300 transition-all cursor-pointer';
    }

    return 'px-4 py-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-bold text-lg hover:border-indigo-300 transition-all cursor-pointer';
  };

  const getSolfegeButtonClass = (solfege: string) => {
    const isMatched = Object.values(matches).includes(solfege);

    if (submitted) {
      // Find which note this solfege was matched to
      const matchedNote = Object.entries(matches).find(([, s]) => s === solfege)?.[0];
      const correctNote = Object.entries(question.correctPairs).find(([, s]) => s === solfege)?.[0];
      const isCorrectPair = matchedNote === correctNote;
      return `px-4 py-3 rounded-lg border-2 font-medium text-lg transition-all ${
        isCorrectPair
          ? 'border-green-500 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
          : matchedNote
            ? 'border-red-500 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
            : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500'
      }`;
    }

    if (isMatched) {
      return 'px-4 py-3 rounded-lg border-2 border-indigo-400 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium text-lg transition-all cursor-pointer';
    }

    if (selectedNote) {
      return 'px-4 py-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium text-lg hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all cursor-pointer';
    }

    return 'px-4 py-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 font-medium text-lg transition-all cursor-default';
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {t(question.instructionKey)}
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {submitted ? '' : selectedNote ? t('group1.quiz.q5.selectSolfege') : t('group1.quiz.q5.selectNote')}
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Left column: Notes */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 text-center">
            {t('group1.quiz.q5.notes')}
          </h3>
          <div className="space-y-2">
            {question.leftItems.map((note) => (
              <button
                key={note}
                onClick={() => onNoteClick(note)}
                disabled={submitted}
                className={getNoteButtonClass(note)}
              >
                <span className="flex items-center justify-between w-full">
                  <span>{note}</span>
                  {matches[note] && (
                    <span className="text-sm font-normal opacity-75">
                      → {matches[note]}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right column: Solfege */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 text-center">
            {t('group1.quiz.q5.solfege')}
          </h3>
          <div className="space-y-2">
            {shuffledRight.map((solfege) => (
              <button
                key={solfege}
                onClick={() => onSolfegeClick(solfege)}
                disabled={submitted}
                className={getSolfegeButtonClass(solfege)}
              >
                {solfege}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Submit button */}
      {!submitted && (
        <button
          onClick={onSubmit}
          disabled={!allMatched}
          className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {t('group1.quiz.submit')}
        </button>
      )}

      {/* Feedback */}
      {submitted && (
        <div className={`mt-4 p-3 rounded-lg text-sm font-medium ${isCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
          {isCorrect ? (
            <span>{t('group1.quiz.correct')}</span>
          ) : (
            <span>
              {t('group1.quiz.incorrect')} &mdash;{' '}
              {Object.entries(question.correctPairs)
                .filter(([note]) => matches[note] !== question.correctPairs[note])
                .map(([note, solfege]) => `${note}→${solfege}`)
                .join(', ')}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function TFQuestionView({
  question,
  submitted,
  selectedAnswer,
  isCorrect,
  onSelect,
}: {
  question: TFQuestion;
  submitted: boolean;
  selectedAnswer: boolean | undefined;
  isCorrect: boolean | undefined;
  onSelect: (questionId: string, answer: boolean, correctAnswer: boolean) => void;
}) {
  const { t } = useTranslation();

  const getButtonClass = (value: boolean) => {
    const isSelected = selectedAnswer === value;

    if (submitted) {
      if (value === question.answer) {
        return 'flex-1 px-6 py-4 rounded-lg border-2 border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-bold text-lg transition-all';
      }
      if (isSelected && value !== question.answer) {
        return 'flex-1 px-6 py-4 rounded-lg border-2 border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 font-bold text-lg transition-all';
      }
      return 'flex-1 px-6 py-4 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500 font-bold text-lg transition-all';
    }

    if (isSelected) {
      return 'flex-1 px-6 py-4 rounded-lg border-2 border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-bold text-lg transition-all cursor-pointer';
    }

    return 'flex-1 px-6 py-4 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-bold text-lg hover:border-indigo-300 transition-all cursor-pointer';
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        {t(question.questionKey)}
      </h2>
      <div className="flex gap-4">
        <button
          onClick={() => onSelect(question.id, true, question.answer)}
          disabled={submitted}
          className={getButtonClass(true)}
        >
          <span className="flex items-center justify-center gap-2">
            <span className="text-2xl">✓</span>
            <span>{t(question.trueKey)}</span>
            {submitted && question.answer === true && (
              <svg className="w-5 h-5 ml-1 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </span>
        </button>
        <button
          onClick={() => onSelect(question.id, false, question.answer)}
          disabled={submitted}
          className={getButtonClass(false)}
        >
          <span className="flex items-center justify-center gap-2">
            <span className="text-2xl">✗</span>
            <span>{t(question.falseKey)}</span>
            {submitted && question.answer === false && (
              <svg className="w-5 h-5 ml-1 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </span>
        </button>
      </div>
      {submitted && (
        <div className={`mt-4 p-3 rounded-lg text-sm font-medium ${isCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
          {isCorrect ? t('group1.quiz.correct') : t('group1.quiz.incorrect')}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────

export default function Group1Quiz() {
  const { t } = useTranslation();
  const { markVisited, recordQuizScore } = useProgress();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, boolean>>({});
  const [quizComplete, setQuizComplete] = useState(false);

  // Matching exercise state
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const shuffledRight = useMemo(() => shuffleArray(['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti']), []);

  // Fill-in-blank input
  const [fillInValue, setFillInValue] = useState('');

  const currentQuestion = QUESTIONS[currentIndex];
  const totalQuestions = QUESTIONS.length;
  const isCurrentSubmitted = submitted[currentQuestion.id];

  // Mark quiz page as visited
  useEffect(() => {
    markVisited(1, 'quiz');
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

  const handleFillInSubmit = useCallback(() => {
    const q = currentQuestion as FillInQuestion;
    if (submitted[q.id]) return;
    const value = parseInt(fillInValue, 10);
    const isCorrect = value === q.answer;
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
    setFeedback((prev) => ({ ...prev, [q.id]: isCorrect }));
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
  }, [currentQuestion, fillInValue, submitted]);

  const handleTFAnswer = useCallback(
    (questionId: string, answer: boolean, correctAnswer: boolean) => {
      if (submitted[questionId]) return;
      setAnswers((prev) => ({ ...prev, [questionId]: answer }));
      setFeedback((prev) => ({ ...prev, [questionId]: answer === correctAnswer }));
      setSubmitted((prev) => ({ ...prev, [questionId]: true }));
    },
    [submitted],
  );

  const handleMatchingSubmit = useCallback(() => {
    const q = currentQuestion as MatchingQuestion;
    if (submitted[q.id]) return;
    const allCorrect = Object.entries(q.correctPairs).every(
      ([note, solfege]) => matches[note] === solfege,
    );
    setAnswers((prev) => ({ ...prev, [q.id]: { ...matches } }));
    setFeedback((prev) => ({ ...prev, [q.id]: allCorrect }));
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
  }, [currentQuestion, matches, submitted]);

  const handleNoteClick = useCallback(
    (note: string) => {
      if (submitted['matching-1']) return;
      if (matches[note]) {
        // Unmatch this note
        setMatches((prev) => {
          const next = { ...prev };
          delete next[note];
          return next;
        });
        setSelectedNote(null);
      } else {
        setSelectedNote(note);
      }
    },
    [matches, submitted],
  );

  const handleSolfegeClick = useCallback(
    (solfege: string) => {
      if (submitted['matching-1'] || !selectedNote) return;
      setMatches((prev) => {
        const next = { ...prev };
        // Remove any note previously matched to this solfege
        for (const [n, s] of Object.entries(next)) {
          if (s === solfege) delete next[n];
        }
        next[selectedNote] = solfege;
        return next;
      });
      setSelectedNote(null);
    },
    [selectedNote, submitted],
  );

  const handleNext = useCallback(() => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
      setFillInValue('');
      setSelectedNote(null);
    } else {
      // Quiz complete - calculate final score
      const finalScore = QUESTIONS.reduce((acc, q) => acc + (feedback[q.id] ? 1 : 0), 0);
      recordQuizScore(1, finalScore, totalQuestions);
      setQuizComplete(true);
    }
  }, [currentIndex, totalQuestions, feedback, recordQuizScore]);

  const handleRetry = useCallback(() => {
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted({});
    setFeedback({});
    setQuizComplete(false);
    setFillInValue('');
    setSelectedNote(null);
    setMatches({});
  }, []);

  // ─── Score ─────────────────────────────────────────────────────────

  const score = useMemo(() => {
    return QUESTIONS.reduce((acc, q) => acc + (feedback[q.id] ? 1 : 0), 0);
  }, [feedback]);

  // ─── Render: Quiz Complete ──────────────────────────────────────────

  if (quizComplete) {
    const percentage = Math.round((score / totalQuestions) * 100);
    let resultKey = 'group1.quiz.resultNeedsWork';
    if (percentage === 100) resultKey = 'group1.quiz.resultPerfect';
    else if (percentage >= 80) resultKey = 'group1.quiz.resultGreat';
    else if (percentage >= 60) resultKey = 'group1.quiz.resultGood';

    return (
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          {t('group1.quiz.complete')}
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
          <div className="grid grid-cols-7 gap-2 mb-8 max-w-xs mx-auto">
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

          {/* Action buttons */}
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
            >
              {t('group1.quiz.retry')}
            </button>
            <Link
              to="/group/2/intro"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              {t('group1.quiz.nextGroup')} →
            </Link>
          </div>
        </div>

        {/* Footer navigation */}
        <div className="mt-8 flex gap-4">
          <Link
            to="/"
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            {t('group1.quiz.backToHome')}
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
        {t('group1.quiz.title')}
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {t('group1.quiz.questionCount', { current: currentIndex + 1, total: totalQuestions })}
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
        {currentQuestion.type === 'fill-in-blank' && (
          <FillInQuestionView
            question={currentQuestion}
            submitted={!!isCurrentSubmitted}
            value={fillInValue}
            onChange={setFillInValue}
            onSubmit={handleFillInSubmit}
            isCorrect={feedback[currentQuestion.id]}
          />
        )}
        {currentQuestion.type === 'matching' && (
          <MatchingQuestionView
            question={currentQuestion}
            shuffledRight={shuffledRight}
            submitted={!!isCurrentSubmitted}
            selectedNote={selectedNote}
            matches={matches}
            isCorrect={feedback[currentQuestion.id]}
            onNoteClick={handleNoteClick}
            onSolfegeClick={handleSolfegeClick}
            onSubmit={handleMatchingSubmit}
          />
        )}
        {currentQuestion.type === 'true-false' && (
          <TFQuestionView
            question={currentQuestion}
            submitted={!!isCurrentSubmitted}
            selectedAnswer={answers[currentQuestion.id] as boolean | undefined}
            isCorrect={feedback[currentQuestion.id]}
            onSelect={handleTFAnswer}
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
              ? t('group1.quiz.next')
              : t('group1.quiz.viewResults')}
          </button>
        </div>
      )}

      {/* Footer navigation */}
      <div className="flex gap-4">
        <Link
          to="/group/1/demo"
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          ← {t('groups.1.demo')}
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
