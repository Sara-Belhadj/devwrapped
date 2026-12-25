<script setup lang="ts">
import StatCard from './components/StatCard.vue';
import TopLanguages from './components/TopLanguages.vue';
import MonthlyCommits from './components/MonthlyCommits.vue';
import DashboardSidebar from './components/DashboardSidebar.vue'
import { ref } from 'vue'; //create a value vue can track
import InternshipMatches from './components/InternshipMatches.vue'

const githubUsername = ref('')
const profileLogin = ref('')
const profileAvatarUrl = ref('')
const profileError = ref('')
const totalContributions = ref<number | null>(null)
const monthlyContributions = ref<{ month: number; count: number }[]>([])

async function lookupProfile() {
  totalContributions.value = null
  monthlyContributions.value = []
  profileLogin.value = ''
  profileAvatarUrl.value = ''
  profileError.value = ''
  const url = '/api/github/users/' + encodeURIComponent(githubUsername.value.trim())
  const response = await fetch(url)

  if(response.ok) {
    const data = await response.json()
    profileLogin.value = data.login
    profileAvatarUrl.value = data.avatar_url

    try {
      const url = `/api/github/users/${encodeURIComponent(data.login)}/contributions?year=2026`
      const contributionsResponse = await fetch(url)

      if (contributionsResponse.ok) {
        const contributions = await contributionsResponse.json()
        totalContributions.value = contributions.totalContributions
        monthlyContributions.value = contributions.monthlyContributions
      }
    } catch {
      totalContributions.value = null
    }
    return
  }
  if (response.status === 404) {
    profileError.value = 'GitHub user not found.'
    return
  }
  else {
    profileError.value = 'Could not load the GitHub profile.'
  }
}


const saveMessage = ref('')

async function saveRecap() {
  saveMessage.value = ''

  try {
    const response = await fetch('/api/recaps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ githubUsername: profileLogin.value }),
    })

    if (response.status === 401) {
      saveMessage.value = 'Sign in to save this recap.'
    } else if (response.ok) {
      saveMessage.value = 'Recap saved.'
    } else {
      saveMessage.value = 'Could not save the recap.'
    }
  } catch {
    saveMessage.value = 'Could not reach the server.'
  }
}



</script>

<template>
  <div class="dashboard-layout">
    <DashboardSidebar />
    <main id="overview">
      <header class="recap-header">
        <p>WRAPPED 2026</p>
        <h1>{{ profileLogin ? `${profileLogin}’s year in code` : 'Your GitHub recap' }}</h1>
      </header>


      <form @submit.prevent="lookupProfile">
        <label for="github-username">GitHub username</label>
        <input type="text" id="github-username" v-model="githubUsername" />
        <button type="submit">Look up profile</button>
      </form>
      <p v-if="profileLogin">{{ profileLogin }}</p>
      <p v-if="profileError">{{ profileError }}</p>
      <img v-if="profileAvatarUrl" :src="profileAvatarUrl" alt="" width="48" height="48" />
  
      <section class="recap-stats" aria-label="GitHub statistics">
        <StatCard label="Total contributions" :value="totalContributions?.toLocaleString() ?? '—'" detail="GitHub activity in 2026" highlighted />
        <StatCard label="Pull requests merged" value="214" detail="+18% vs 2025" />
        <StatCard label="Longest streak" value="63 days" detail="Mar 4 to May 5" />
        <StatCard label="Code reviews" value="389" detail="Top 3% reviewer" />
      </section>

      <button v-if="profileLogin" type="button" @click="saveRecap">
        Save recap
      </button>
      <p v-if="saveMessage" role="status">{{ saveMessage }}</p>

      <div class="recap-charts">
        <MonthlyCommits :months="monthlyContributions" />
        <TopLanguages />
      </div>
      <InternshipMatches v-if="profileLogin" :key="profileLogin" :username="profileLogin" />
    </main>
  </div>
</template>

<style scoped>
@media (min-width: 768px) {
  .recap-charts {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  }
}
.recap-charts {
  display: grid;
  gap: 16px;
}

.dashboard-layout {
  display: grid;
  gap: 24px;
}
@media (min-width: 1024px) {
  .dashboard-layout {
    grid-template-columns: 200px minmax(0, 1fr);
  }
  .recap-stats {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.recap-stats {
  display: grid;
  gap: 16px;
}
</style>