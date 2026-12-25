<script setup lang="ts">
import { api } from '../api'
import { ref, watch } from 'vue'

type Language = {
  name: string
  percentage: number
}

const props = defineProps<{ username: string }>()
const languages = ref<Language[]>([])
const repositoryCount = ref(0)
const message = ref('')
const formatPercentage = new Intl.NumberFormat(undefined, {
  style: 'percent',
  maximumFractionDigits: 1,
})

watch(() => props.username, async (username, _, onCleanup) => {
  const request = new AbortController()
  onCleanup(() => request.abort())

  languages.value = []
  repositoryCount.value = 0
  message.value = username ? 'Loading languages…' : ''
  if (!username) return

  try {
    const response = await fetch(
      `/api/github/users/${encodeURIComponent(username)}/languages`,
      { signal: request.signal },
    )

    if (!response.ok) throw new Error('Language lookup failed.')

    const data: { languages: Language[]; repositoryCount: number } = await response.json()
    if (request.signal.aborted) return

    languages.value = data.languages
    repositoryCount.value = data.repositoryCount
    message.value = data.languages.length ? '' : 'No language data found for this profile.'
  } catch {
    if (!request.signal.aborted) message.value = 'Could not load GitHub language data.'
  }
}, { immediate: true })
</script>

<template>
  <div>
    <h2>Top languages in public repos</h2>
    <p v-if="message" class="dw-muted" role="status">{{ message }}</p>

    <ul v-else-if="languages.length" class="language-list">
      <li v-for="language in languages" :key="language.name">
        <div class="language-label">
          <span>{{ language.name }}</span>
          <span class="dw-muted">{{ formatPercentage.format(language.percentage / 100) }}</span>
        </div>
        <div class="language-track" aria-hidden="true">
          <div class="language-bar" :style="{ width: `${language.percentage}%` }"></div>
        </div>
      </li>
    </ul>

    <p v-if="languages.length" class="dw-muted language-note">
      Share of code across {{ repositoryCount }} recently pushed public
      {{ repositoryCount === 1 ? 'repo' : 'repos' }}. Forks excluded.
    </p>
  </div>
</template>

<style scoped>
.language-list {
  display: grid;
  gap: 14px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}

.language-label {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.language-track {
  height: 8px;
  border-radius: 999px;
  background: #26262b;
}

.language-bar {
  height: 100%;
  border-radius: inherit;
  background: #8b5cf6;
}

.language-note {
  margin-top: 16px;
  font-size: 12px;
}
</style>