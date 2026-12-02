<script setup>
import { onMounted, ref } from 'vue';
import { store } from './store.js';
import HomeScreen from './components/HomeScreen.vue';
import QuizScreen from './components/QuizScreen.vue';
import ResultsScreen from './components/ResultsScreen.vue';
import GlossaryDrawer from './components/GlossaryDrawer.vue';

const isGlossaryOpen = ref(false);

const QUESTIONS_URL = `${import.meta.env.BASE_URL}data/questions.json`;

onMounted(async () => {
  // The file name isn't content-hashed, so revalidate to never pair a new bundle with stale data.
  const response = await fetch(QUESTIONS_URL, { cache: 'no-cache' });
  const questions = await response.json();
  store.initQuestions(questions);
});
</script>

<template>
  <HomeScreen v-if="store.state.screen === 'home'" />
  <QuizScreen v-else-if="store.state.screen === 'quiz'" />
  <ResultsScreen v-else-if="store.state.screen === 'results'" />

  <button class="glossary-fab" aria-label="Apri glossario servizi GCP" @click="isGlossaryOpen = true">
    <span aria-hidden="true">&#128214;</span> Glossario
  </button>
  <GlossaryDrawer :open="isGlossaryOpen" @close="isGlossaryOpen = false" />
</template>

<style scoped>
.glossary-fab {
  position: fixed;
  right: 16px;
  bottom: max(16px, env(safe-area-inset-bottom));
  z-index: 50;
  border: none;
  border-radius: 999px;
  padding: 12px 18px;
  font-size: 0.95rem;
  font-weight: 600;
  background: var(--color-card);
  color: var(--color-text);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
  cursor: pointer;
}
</style>
