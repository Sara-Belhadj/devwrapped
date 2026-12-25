<script setup lang="ts">
import { api } from './api'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import StatCard from './components/StatCard.vue'
import TopLanguages from './components/TopLanguages.vue'
import MonthlyCommits from './components/MonthlyCommits.vue'
import SuggestedRoles from './components/SuggestedRoles.vue'
import { wrappedDataLoading } from './navigationLoading'

const route = useRoute()
const profileLogin = ref('')
const profileAvatarUrl = ref('')
const total = ref<number | null>(null)
const months = ref<{ month: number; count: number }[]>([])
const message = ref('')
const stats = ref({ pullRequests: 0, longestStreak: 0, reviews: 0 })
const saveMessage = ref('')

watch(() => route.query.user, async (user, _, onCleanup) => {
  const request = new AbortController()
  wrappedDataLoading.value = true

  onCleanup(() => {
    request.abort()
    wrappedDataLoading.value = false
  })
  const options = { signal: request.signal }

  profileLogin.value = ''
  profileAvatarUrl.value = ''
  total.value = null
  months.value = []
  message.value = ''
  saveMessage.value = ''

  try {
    let username = typeof user === 'string' ? user.trim() : ''
    if (!username) {
      const response = await api.session(options)
      if (response.ok) {
        const account = await response.json()
        username = account.githubUsername || 'yasminagabriela'
      }
    }

    if (!username || request.signal.aborted) return
    message.value = 'Loading your wrapped…'

    const profileResponse = await api.profile(username, options)
    if (!profileResponse.ok) {
      message.value = profileResponse.status === 404
        ? 'GitHub user not found.'
        : 'Could not load the GitHub profile.'
      return
    }

    const profile = await profileResponse.json()
    if (request.signal.aborted) return
    profileLogin.value = profile.login
    profileAvatarUrl.value = profile.avatar_url ?? ''

    const response = await api.contributions(profile.login, 2026, options)
    if (!response.ok) throw new Error('Could not load contributions.')

    const recap = await response.json()
    if (request.signal.aborted) return
    total.value = recap.totalContributions
    months.value = recap.monthlyContributions
    stats.value = recap
    message.value = total.value === 0 ? 'No contributions returned for 2026.' : ''
  } catch {
    if (!request.signal.aborted) message.value = 'Could not load the GitHub recap.'
  } finally {
    if (!request.signal.aborted) wrappedDataLoading.value = false
  }
}, { immediate: true })

async function saveRecap() {
  const username = profileLogin.value
  if (!username) return
  saveMessage.value = ''

  try {
    const response = await api.saveRecap({ githubUsername: username })
    if (profileLogin.value === username) {
      saveMessage.value = response.ok ? 'Recap saved.' : 'Could not save the recap.'
    }
  } catch {
    if (profileLogin.value === username) saveMessage.value = 'Could not reach the server.'
  }
}
</script>

<template>
  <main class="dw-page">
    <header class="dw-header">
      <div class="dw-row">
        <img v-if="profileAvatarUrl && !wrappedDataLoading" class="profile-avatar" :src="profileAvatarUrl" alt="" width="56" height="56"/>

        <div>
          <p class="dw-eyebrow">Wrapped 2026</p>
          <h1>{{ profileLogin ? `${profileLogin}’s year in code` : 'Your GitHub recap' }}</h1>
        </div>
      </div>

      <button
        v-if="profileLogin && !wrappedDataLoading"
        class="dw-button dw-primary"
        type="button"
        @click="saveRecap"
      >
        Save this wrapped
      </button>
    </header>

    <p v-if="message && !wrappedDataLoading" class="dw-muted" role="status">
      {{ message }}
    </p>
    <p v-if="saveMessage" role="status">{{ saveMessage }}</p>

    <template v-if="profileLogin && !wrappedDataLoading">
      <section class="dw-stats" aria-label="GitHub statistics">
        <StatCard
          label="Total contributions"
          :value="total?.toLocaleString() ?? '—'"
          detail="GitHub activity in 2026"
          highlighted
        />
        <StatCard label="Pull requests opened" :value="stats.pullRequests" detail="In 2026" />
        <StatCard label="Longest streak" :value="`${stats.longestStreak} days`" detail="In 2026" />
        <StatCard label="Code reviews" :value="stats.reviews" detail="In 2026" />
      </section>

      <div class="dw-charts">
        <section class="dw-panel">
          <MonthlyCommits :months="months" />
        </section>

        <section class="dw-panel">
          <TopLanguages :username="profileLogin" />
        </section>
      </div>

      <SuggestedRoles :username="profileLogin" />
    </template>

    <RouterLink v-else-if="!wrappedDataLoading" class="dw-button dw-start" to="/explore">
      Explore a GitHub profile
    </RouterLink>
  </main>
</template>

<style scoped>
.profile-avatar {
  display: block;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 6px;
}
</style>