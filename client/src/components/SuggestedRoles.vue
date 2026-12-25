<script setup lang="ts">
import { api } from '../api'
import { computed, ref, watch } from 'vue'

const props = defineProps<{ username: string }>()

const detectedLanguages = ref<string[]>([])
const message = ref('')

const roleRules = [
  { title: 'Front-end developer', languages: ['JavaScript', 'TypeScript', 'Vue', 'HTML', 'CSS'] },
  { title: 'Back-end developer', languages: ['Java', 'Python', 'PHP', 'Go', 'Ruby'] },
  { title: 'iOS developer', languages: ['Swift', 'Objective-C'] },
  { title: 'Android developer', languages: ['Kotlin'] },
  { title: 'Game developer', languages: ['C#', 'GDScript'] },
]

const suggestedRoles = computed(() => {
  const detected = new Set(detectedLanguages.value.map((name) => name.toLowerCase()))

  return roleRules
    .map((role) => ({
      title: role.title,
      matched: role.languages.filter((name) => detected.has(name.toLowerCase())),
    }))
    .filter((role) => role.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length)
    .slice(0, 3)
})

watch(() => props.username, async (username, _, onCleanup) => {
  const request = new AbortController()
  onCleanup(() => request.abort())

  detectedLanguages.value = []
  message.value = username ? 'Finding suggested roles…' : ''
  if (!username) return

  try {
    const response = await fetch(
      `/api/github/users/${encodeURIComponent(username)}/languages`,
      { signal: request.signal },
    )

    if (!response.ok) throw new Error('Could not load languages.')

    const data: { languages: { name: string }[] } = await response.json()
    if (request.signal.aborted) return

    detectedLanguages.value = data.languages.map((language) => language.name)
    message.value = suggestedRoles.value.length
      ? ''
      : 'No role suggestions for the languages detected in this profile.'
  } catch {
    if (!request.signal.aborted) message.value = 'Could not load role suggestions.'
  }
}, { immediate: true })
</script>

<template>
  <section class="dw-panel">
    <h2>Suggested roles</h2>
    <p class="dw-muted">Based on the top languages in your recent public repositories.</p>

    <p v-if="message" role="status">{{ message }}</p>

    <ul v-else class="dw-list role-list">
      <li v-for="role in suggestedRoles" :key="role.title" class="dw-offer">
        <h3>{{ role.title }}</h3>
        <ul class="dw-row dw-tags" aria-label="Matched languages">
          <li v-for="language in role.matched" :key="language" class="dw-matched">
            {{ language }}
          </li>
        </ul>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.role-list {
  margin-top: 14px;
}
</style>