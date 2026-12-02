<script setup>
import { computed } from 'vue';
import { store, QUIZ_MODES, QUIZ_SIZES } from '../store.js';

const RESET_CONFIRM_MESSAGE = 'Azzerare tutti i progressi salvati?';

const availableInMode = computed(() => store.countForMode(store.state.quizMode));
const effectiveSize = computed(() => Math.min(store.state.quizSize, availableInMode.value));

function confirmResetProgress() {
  if (window.confirm(RESET_CONFIRM_MESSAGE)) store.resetProgress();
}
</script>

<template>
  <div class="container home">
    <p class="home__subtitle">{{ store.usableCount }} domande disponibili</p>
    <h1 class="home__title">GCP Exam Practice</h1>

    <fieldset class="home__group">
      <legend class="home__legend">Domande</legend>
      <div class="home__options">
        <button
          v-for="(mode, key) in QUIZ_MODES"
          :key="key"
          class="chip"
          :class="{ 'chip--active': store.state.quizMode === key }"
          @click="store.setQuizMode(key)"
        >
          {{ mode.label }} <span class="chip__count">{{ store.countForMode(key) }}</span>
        </button>
      </div>
    </fieldset>

    <fieldset class="home__group">
      <legend class="home__legend">Quante</legend>
      <div class="home__options">
        <button
          v-for="size in QUIZ_SIZES"
          :key="size"
          class="chip"
          :class="{ 'chip--active': store.state.quizSize === size }"
          @click="store.setQuizSize(size)"
        >
          {{ size }}
        </button>
      </div>
    </fieldset>

    <button class="btn btn--primary" :disabled="effectiveSize === 0" @click="store.startQuiz">
      Inizia Quiz ({{ effectiveSize }} domande)
    </button>

    <button class="home__reset" @click="confirmResetProgress">Azzera progressi</button>
  </div>
</template>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.home__title {
  font-size: 2.4rem;
  text-align: center;
  margin-bottom: 24px;
}

.home__subtitle {
  text-align: center;
  color: var(--color-text-secondary);
  margin-bottom: 8px;
  font-size: 1.1rem;
}

.home__group {
  border: none;
  margin-bottom: 20px;
}

.home__legend {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-secondary);
  margin: 0 auto 8px;
}

.home__options {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.chip {
  border: 2px solid var(--color-border);
  background: var(--color-card);
  color: var(--color-text);
  border-radius: 999px;
  padding: 8px 16px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
}

.chip--active {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.chip__count {
  font-weight: 400;
  color: var(--color-text-secondary);
}

.home__reset {
  margin-top: 24px;
  background: none;
  border: none;
  color: var(--color-text-secondary);
  text-decoration: underline;
  cursor: pointer;
  font-size: 0.85rem;
}

@media (max-width: 480px) {
  .home__title {
    font-size: 1.8rem;
  }
}
</style>
