import { reactive } from 'vue';

const STORAGE_KEY = 'gcp-developer-progress-v1';

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStorage(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage can be unavailable (private mode, quota): progress just isn't persisted.
  }
}

export function createProgressTracker() {
  const progress = reactive(readStorage());

  function recordAnswer(questionId, isCorrect) {
    const entry = progress[questionId] ?? { attempts: 0, correct: 0, lastCorrect: null };
    entry.attempts++;
    if (isCorrect) entry.correct++;
    entry.lastCorrect = isCorrect;
    progress[questionId] = entry;
    writeStorage(progress);
  }

  function isSeen(questionId) {
    return Boolean(progress[questionId]);
  }

  function isToReview(questionId) {
    return progress[questionId]?.lastCorrect === false;
  }

  function reset() {
    for (const key of Object.keys(progress)) delete progress[key];
    writeStorage(progress);
  }

  return { recordAnswer, isSeen, isToReview, reset };
}
