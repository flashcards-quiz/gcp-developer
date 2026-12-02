<script setup>
defineProps({
  explanation: Object,
});
</script>

<template>
  <section v-if="explanation" class="explanation">
    <div class="explanation__keyword">
      <span class="explanation__keyword-label">Keyword</span>
      <span class="explanation__keyword-text">{{ explanation.keyword }}</span>
    </div>

    <h3 class="explanation__heading">Perché è giusta</h3>
    <p class="explanation__body">{{ explanation.why }}</p>

    <h3 class="explanation__heading">Perché le altre no</h3>
    <p class="explanation__body">{{ explanation.trap }}</p>

    <p v-if="explanation.note" class="explanation__note">
      <strong>Nota:</strong> {{ explanation.note }}
    </p>

    <p v-if="explanation.disputed" class="explanation__disputed">
      <strong>Risposta discussa:</strong> {{ explanation.disputed }}
    </p>
  </section>
  <p v-else class="explanation explanation--missing">Spiegazione non ancora disponibile.</p>
</template>

<style scoped>
.explanation {
  margin-top: 16px;
  padding: 16px;
  border-radius: 10px;
  background: var(--color-explanation-bg);
  border-left: 4px solid var(--color-primary);
  font-size: 0.92rem;
}

.explanation--missing {
  color: var(--color-text-secondary);
  font-style: italic;
}

.explanation__keyword {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.explanation__keyword-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-primary);
}

.explanation__keyword-text {
  font-weight: 700;
  background: var(--color-card);
  border: 1px solid var(--color-primary);
  border-radius: 8px;
  padding: 4px 10px;
}

.explanation__heading {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-secondary);
  margin: 10px 0 4px;
}

.explanation__body {
  color: var(--color-text);
}

.explanation__note,
.explanation__disputed {
  margin-top: 12px;
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--color-warning-bg);
  color: var(--color-text);
}
</style>
