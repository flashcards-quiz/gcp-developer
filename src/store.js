import { reactive } from 'vue';
import { createProgressTracker } from './progress.js';

export const QUIZ_SIZES = [10, 20, 50];
const DEFAULT_QUIZ_SIZE = QUIZ_SIZES[0];

export const QUIZ_MODES = {
  random: { label: 'Casuali', filter: () => true },
  unseen: { label: 'Mai viste', filter: (q, tracker) => !tracker.isSeen(q.id) },
  review: { label: 'Da ripassare', filter: (q, tracker) => tracker.isToReview(q.id) },
};
const DEFAULT_MODE = 'random';

const progressTracker = createProgressTracker();

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function usableQuestions() {
  return state.allQuestions.filter(q => !q.hasImage);
}

function questionsForMode(modeKey) {
  const mode = QUIZ_MODES[modeKey];
  return usableQuestions().filter(q => mode.filter(q, progressTracker));
}

function buildShuffledAnswers(question) {
  return shuffleArray([...question.correctAnswers, ...question.wrongAnswers]);
}

function isSameSelection(selected, expected) {
  return selected.length === expected.length && expected.every(answer => selected.includes(answer));
}

const state = reactive({
  screen: 'home',
  allQuestions: [],
  questions: [],
  quizSize: DEFAULT_QUIZ_SIZE,
  quizMode: DEFAULT_MODE,
  currentIndex: 0,
  answers: [],
  score: 0,
  answered: false,
  selectedAnswers: [],
});

function resetQuestionState() {
  state.answered = false;
  state.selectedAnswers = [];
}

function resetRunState() {
  state.currentIndex = 0;
  state.answers = [];
  state.score = 0;
  resetQuestionState();
}

function initQuestions(questions) {
  state.allQuestions = questions;
}

function setQuizSize(size) {
  state.quizSize = size;
}

function setQuizMode(modeKey) {
  state.quizMode = modeKey;
}

function startQuiz() {
  const selected = shuffleArray(questionsForMode(state.quizMode)).slice(0, state.quizSize);
  if (selected.length === 0) return;
  state.questions = selected.map(q => ({
    ...q,
    shuffledAnswers: buildShuffledAnswers(q),
  }));
  resetRunState();
  state.screen = 'quiz';
}

function requiredSelections(question) {
  return question.correctAnswers.length;
}

function submitAnswer() {
  if (state.answered) return;

  const current = state.questions[state.currentIndex];
  const isCorrect = isSameSelection(state.selectedAnswers, current.correctAnswers);

  state.answers.push({
    questionId: current.id,
    questionText: current.text,
    selectedAnswers: [...state.selectedAnswers],
    correctAnswers: current.correctAnswers,
    explanation: current.explanation,
    isCorrect,
  });

  progressTracker.recordAnswer(current.id, isCorrect);
  state.answered = true;
  if (isCorrect) state.score++;
}

function toggleAnswer(answer) {
  if (state.answered) return;

  const current = state.questions[state.currentIndex];
  if (requiredSelections(current) === 1) {
    state.selectedAnswers = [answer];
    submitAnswer();
    return;
  }

  state.selectedAnswers = state.selectedAnswers.includes(answer)
    ? state.selectedAnswers.filter(selected => selected !== answer)
    : [...state.selectedAnswers, answer];
}

function nextQuestion() {
  if (state.currentIndex + 1 >= state.questions.length) {
    state.screen = 'results';
    return;
  }
  state.currentIndex++;
  resetQuestionState();
}

function resetQuiz() {
  state.screen = 'home';
  state.questions = [];
  resetRunState();
}

export const store = {
  state,
  get currentQuestion() { return state.questions[state.currentIndex]; },
  get usableCount() { return usableQuestions().length; },
  get isLastQuestion() { return state.currentIndex >= state.questions.length - 1; },
  get requiredSelections() { return requiredSelections(state.questions[state.currentIndex]); },
  get canConfirm() { return state.selectedAnswers.length === requiredSelections(state.questions[state.currentIndex]); },
  get scorePercentage() { return Math.round((state.score / state.questions.length) * 100); },
  countForMode: modeKey => questionsForMode(modeKey).length,
  resetProgress: progressTracker.reset,
  initQuestions,
  setQuizSize,
  setQuizMode,
  startQuiz,
  toggleAnswer,
  submitAnswer,
  nextQuestion,
  resetQuiz,
};
