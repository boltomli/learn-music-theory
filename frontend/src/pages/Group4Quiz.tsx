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

type Question = MCQuestion;

// ─── Question Bank ────────────────────────────────────────────────────

const QUESTIONS: Question[] = [
  // ── Key Identification from Signature (3 questions) ────────────────
  {
    id: 'key-id-1',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q1.question',
    options: [
      { labelKey: 'group4.quiz.q1.a', isCorrect: false },
      { labelKey: 'group4.quiz.q1.b', isCorrect: false },
      { labelKey: 'group4.quiz.q1.c', isCorrect: true },
      { labelKey: 'group4.quiz.q1.d', isCorrect: false },
    ],
  },
  {
    id: 'key-id-2',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q2.question',
    options: [
      { labelKey: 'group4.quiz.q2.a', isCorrect: false },
      { labelKey: 'group4.quiz.q2.b', isCorrect: true },
      { labelKey: 'group4.quiz.q2.c', isCorrect: false },
      { labelKey: 'group4.quiz.q2.d', isCorrect: false },
    ],
  },
  {
    id: 'key-id-3',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q3.question',
    options: [
      { labelKey: 'group4.quiz.q3.a', isCorrect: false },
      { labelKey: 'group4.quiz.q3.b', isCorrect: false },
      { labelKey: 'group4.quiz.q3.c', isCorrect: true },
      { labelKey: 'group4.quiz.q3.d', isCorrect: false },
    ],
  },
  // ── Roman Numeral Analysis (2 questions) ───────────────────────────
  {
    id: 'roman-numeral-1',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q4.question',
    options: [
      { labelKey: 'group4.quiz.q4.a', isCorrect: false },
      { labelKey: 'group4.quiz.q4.b', isCorrect: true },
      { labelKey: 'group4.quiz.q4.c', isCorrect: false },
      { labelKey: 'group4.quiz.q4.d', isCorrect: false },
    ],
  },
  {
    id: 'roman-numeral-2',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q5.question',
    options: [
      { labelKey: 'group4.quiz.q5.a', isCorrect: false },
      { labelKey: 'group4.quiz.q5.b', isCorrect: false },
      { labelKey: 'group4.quiz.q5.c', isCorrect: true },
      { labelKey: 'group4.quiz.q5.d', isCorrect: false },
    ],
  },
  // ── Progression Completion (2 questions) ───────────────────────────
  {
    id: 'progression-1',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q6.question',
    options: [
      { labelKey: 'group4.quiz.q6.a', isCorrect: false },
      { labelKey: 'group4.quiz.q6.b', isCorrect: false },
      { labelKey: 'group4.quiz.q6.c', isCorrect: true },
      { labelKey: 'group4.quiz.q6.d', isCorrect: false },
    ],
  },
  {
    id: 'progression-2',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q7.question',
    options: [
      { labelKey: 'group4.quiz.q7.a', isCorrect: false },
      { labelKey: 'group4.quiz.q7.b', isCorrect: true },
      { labelKey: 'group4.quiz.q7.c', isCorrect: false },
      { labelKey: 'group4.quiz.q7.d', isCorrect: false },
    ],
  },
  // ── Secondary Dominant Identification (2 questions) ────────────────
  {
    id: 'secondary-dominant-1',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q8.question',
    options: [
      { labelKey: 'group4.quiz.q8.a', isCorrect: false },
      { labelKey: 'group4.quiz.q8.b', isCorrect: true },
      { labelKey: 'group4.quiz.q8.c', isCorrect: false },
      { labelKey: 'group4.quiz.q8.d', isCorrect: false },
    ],
  },
  {
    id: 'secondary-dominant-2',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q9.question',
    options: [
      { labelKey: 'group4.quiz.q9.a', isCorrect: false },
      { labelKey: 'group4.quiz.q9.b', isCorrect: false },
      { labelKey: 'group4.quiz.q9.c', isCorrect: false },
      { labelKey: 'group4.quiz.q9.d', isCorrect: true },
    ],
  },
  // ── Relative / Parallel Key Questions (2 questions) ────────────────
  {
    id: 'key-relation-1',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q10.question',
    options: [
      { labelKey: 'group4.quiz.q10.a', isCorrect: true },
      { labelKey: 'group4.quiz.q10.b', isCorrect: false },
      { labelKey: 'group4.quiz.q10.c', isCorrect: false },
      { labelKey: 'group4.quiz.q10.d', isCorrect: false },
    ],
  },
  {
    id: 'key-relation-2',
    type: 'multiple-choice',
    questionKey: 'group4.quiz.q11.question',
    options: [
      { labelKey: 'group4.quiz.q11.a', isCorrect: false },
      { labelKey: 'group4.quiz.q11.b', isCorrect: false },
      { labelKey: 'group4.quiz.q11.c', isCorrect: true },
      { labelKey: 'group4.quiz.q11.d', isCorrect: false },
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
          {isCorrect ? t('group4.quiz.correct') : t('group4.quiz.incorrect')}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────

export default function Group4Quiz() {
  const { t } = useTranslation();
  const { markVisited, recordQuizScore } = useProgress();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, boolean>>({});
  const [quizComplete, setQuizComplete] = useState(false);

  const currentQuestion = QUESTIONS[currentIndex];
  const totalQuestions = QUESTIONS.length;
  const isCurrentSubmitted = submitted[currentQuestion.id];

  // Mark quiz page as visited
  useEffect(() => {
    markVisited(4, 'quiz');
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

  const handleNext = useCallback(() => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Quiz complete - calculate final score
      const finalScore = QUESTIONS.reduce((acc, q) => acc + (feedback[q.id] ? 1 : 0), 0);
      recordQuizScore(4, finalScore, totalQuestions);
      setQuizComplete(true);
    }
  }, [currentIndex, totalQuestions, feedback, recordQuizScore]);

  const handleRetry = useCallback(() => {
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted({});
    setFeedback({});
    setQuizComplete(false);
  }, []);

  // ─── Score ─────────────────────────────────────────────────────────

  const score = useMemo(() => {
    return QUESTIONS.reduce((acc, q) => acc + (feedback[q.id] ? 1 : 0), 0);
  }, [feedback]);

  // ─── Render: Quiz Complete ──────────────────────────────────────────

  if (quizComplete) {
    const percentage = Math.round((score / totalQuestions) * 100);
    let resultKey = 'group4.quiz.resultNeedsWork';
    if (percentage === 100) resultKey = 'group4.quiz.resultPerfect';
    else if (percentage >= 80) resultKey = 'group4.quiz.resultGreat';
    else if (percentage >= 60) resultKey = 'group4.quiz.resultGood';

    return (
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          {t('group4.quiz.complete')}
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
          <div className="grid grid-cols-11 gap-2 mb-8 max-w-lg mx-auto">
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
              { key: 'key-id', label: t('group4.quiz.categoryKeyID'), ids: QUESTIONS.filter(q => q.id.startsWith('key-id')) },
              { key: 'roman-numeral', label: t('group4.quiz.categoryRomanNumeral'), ids: QUESTIONS.filter(q => q.id.startsWith('roman-numeral')) },
              { key: 'progression', label: t('group4.quiz.categoryProgression'), ids: QUESTIONS.filter(q => q.id.startsWith('progression')) },
              { key: 'secondary-dominant', label: t('group4.quiz.categorySecondaryDominant'), ids: QUESTIONS.filter(q => q.id.startsWith('secondary-dominant')) },
              { key: 'key-relation', label: t('group4.quiz.categoryKeyRelation'), ids: QUESTIONS.filter(q => q.id.startsWith('key-relation')) },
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
              {t('group4.quiz.retry')}
            </button>
            <Link
              to="/group/5/intro"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              {t('group4.quiz.nextGroup')} →
            </Link>
          </div>
        </div>

        {/* Footer navigation */}
        <div className="mt-8 flex gap-4">
          <Link
            to="/"
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            {t('group4.quiz.backToHome')}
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
        {t('group4.quiz.title')}
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {t('group4.quiz.questionCount', { current: currentIndex + 1, total: totalQuestions })}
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
      </div>

      {/* Next button */}
      {isCurrentSubmitted && (
        <div className="flex justify-end mb-6">
          <button
            onClick={handleNext}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            {currentIndex < totalQuestions - 1
              ? t('group4.quiz.next')
              : t('group4.quiz.viewResults')}
          </button>
        </div>
      )}

      {/* Footer navigation */}
      <div className="flex gap-4">
        <Link
          to="/group/4/demo"
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          ← {t('groups.4.demo')}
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
