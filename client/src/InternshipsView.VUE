<script setup lang="ts">
import { onMounted, ref } from 'vue'
import InternshipMatches from './components/InternshipMatches.vue'

const input = ref('')
const username = ref('')

onMounted(async () => {
  const response = await fetch('/api/auth/me').catch(() => null)
  const account = response?.ok ? await response.json().catch(() => null) : null

  if (!input.value && !username.value) {
    input.value = account?.githubUsername ?? ''
    username.value = input.value
  }
})
</script>

<template>
  <main class="dw-page">
    <header>
      <p class="dw-eyebrow">Internships</p>
      <h1>Internship matches</h1>
    </header>

    <section class="dw-panel">
      <h2>Coming soon</h2>
      <p class="dw-muted">
        Find real internship postings matched to your GitHub projects.
        Each listing will link to the original application page.
      </p>
    </section>
  </main>
</template>