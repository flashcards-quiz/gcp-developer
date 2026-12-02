<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import glossary from '../data/glossary.json';

const props = defineProps({
  open: Boolean,
});

const emit = defineEmits(['close']);

const CLOSE_KEY = 'Escape';
const query = ref('');

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function matchesQuery(service, normalizedQuery) {
  const haystack = [service.name, service.summary, ...service.keywords].join(' ');
  return normalize(haystack).includes(normalizedQuery);
}

const filteredTopics = computed(() => {
  const normalizedQuery = normalize(query.value.trim());
  if (!normalizedQuery) return glossary;
  return glossary
    .map(group => ({ ...group, services: group.services.filter(s => matchesQuery(s, normalizedQuery)) }))
    .filter(group => group.services.length > 0);
});

function topicAnchor(topic) {
  return `glossary-${normalize(topic).replace(/[^a-z0-9]+/g, '-')}`;
}

function scrollToTopic(topic) {
  document.getElementById(topicAnchor(topic))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleKeydown(event) {
  if (event.key === CLOSE_KEY) emit('close');
}

watch(() => props.open, isOpen => {
  document.body.style.overflow = isOpen ? 'hidden' : '';
  if (isOpen) {
    document.addEventListener('keydown', handleKeydown);
  } else {
    document.removeEventListener('keydown', handleKeydown);
  }
});

onBeforeUnmount(() => {
  document.body.style.overflow = '';
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Transition name="glossary">
    <div v-if="open" class="glossary" @click.self="emit('close')">
      <aside class="glossary__panel" role="dialog" aria-modal="true" aria-labelledby="glossary-title">
        <header class="glossary__header">
          <h2 id="glossary-title" class="glossary__title">Glossario servizi GCP</h2>
          <button class="glossary__close" aria-label="Chiudi glossario" @click="emit('close')">&#10005;</button>
        </header>

        <input
          v-model="query"
          class="glossary__search"
          type="search"
          placeholder="Cerca servizio o keyword…"
          aria-label="Cerca nel glossario"
        >

        <nav v-if="!query" class="glossary__topics" aria-label="Argomenti">
          <button
            v-for="group in glossary"
            :key="group.topic"
            class="glossary__topic-chip"
            @click="scrollToTopic(group.topic)"
          >
            {{ group.topic }}
          </button>
        </nav>

        <div class="glossary__content">
          <section
            v-for="group in filteredTopics"
            :id="topicAnchor(group.topic)"
            :key="group.topic"
            class="glossary__group"
          >
            <h3 class="glossary__group-title">{{ group.topic }}</h3>
            <dl>
              <div v-for="service in group.services" :key="service.name" class="glossary__item">
                <dt class="glossary__name">{{ service.name }}</dt>
                <dd class="glossary__summary">{{ service.summary }}</dd>
                <dd class="glossary__keywords">
                  <span v-for="keyword in service.keywords" :key="keyword" class="glossary__keyword">{{ keyword }}</span>
                </dd>
              </div>
            </dl>
          </section>

          <p v-if="filteredTopics.length === 0" class="glossary__empty">Nessun risultato per "{{ query }}".</p>
        </div>
      </aside>
    </div>
  </Transition>
</template>

<style scoped>
.glossary {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: var(--color-backdrop);
  display: flex;
  justify-content: flex-end;
}

.glossary__panel {
  width: min(440px, 100%);
  height: 100%;
  background: var(--color-bg);
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  padding: 16px 16px 0;
  padding-top: max(16px, env(safe-area-inset-top));
}

.glossary__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.glossary__title {
  font-size: 1.2rem;
}

.glossary__close {
  border: none;
  background: none;
  color: var(--color-text-secondary);
  font-size: 1.2rem;
  width: 40px;
  height: 40px;
  cursor: pointer;
}

.glossary__search {
  width: 100%;
  padding: 10px 14px;
  border: 2px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-card);
  color: var(--color-text);
  font-size: 1rem;
  margin-bottom: 10px;
}

.glossary__search:focus {
  outline: none;
  border-color: var(--color-primary);
}

.glossary__topics {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 10px;
  scrollbar-width: none;
}

.glossary__topic-chip {
  flex-shrink: 0;
  border: 1px solid var(--color-border);
  background: var(--color-card);
  color: var(--color-text);
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 0.8rem;
  cursor: pointer;
}

.glossary__content {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-bottom: max(24px, env(safe-area-inset-bottom));
}

.glossary__group {
  scroll-margin-top: 8px;
  margin-bottom: 20px;
}

.glossary__group-title {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-primary);
  margin-bottom: 8px;
}

.glossary__item {
  background: var(--color-card);
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 8px;
}

.glossary__name {
  font-weight: 700;
}

.glossary__summary {
  font-size: 0.9rem;
  color: var(--color-text);
  margin: 2px 0 6px;
}

.glossary__keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.glossary__keyword {
  font-size: 0.75rem;
  background: var(--color-explanation-bg);
  color: var(--color-text-secondary);
  border-radius: 6px;
  padding: 2px 8px;
}

.glossary__empty {
  color: var(--color-text-secondary);
  text-align: center;
  margin-top: 24px;
}

.glossary-enter-active,
.glossary-leave-active {
  transition: background 0.2s;
}

.glossary-enter-active .glossary__panel,
.glossary-leave-active .glossary__panel {
  transition: transform 0.2s ease;
}

.glossary-enter-from,
.glossary-leave-to {
  background: transparent;
}

.glossary-enter-from .glossary__panel,
.glossary-leave-to .glossary__panel {
  transform: translateX(100%);
}
</style>
