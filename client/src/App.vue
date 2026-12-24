<script setup lang="ts">
import StatCard from './components/StatCard.vue';
import TopLanguages from './components/TopLanguages.vue';
import MonthlyCommits from './components/MonthlyCommits.vue';
import DashboardSidebar from './components/DashboardSidebar.vue';
import { ref } from 'vue'; //create a value Vue can track

const githubUsername = ref('')
const profileLogin = ref('')
const profileAvatarUrl = ref('')
const profileError = ref('')

async function lookupProfile() {
  profileLogin.value = ''
  profileAvatarUrl.value = ''
  profileError.value = ''
  const url = '/api/github/users/' + encodeURIComponent(githubUsername.value.trim())
  const response = await fetch(url)

  if(response.ok) {
    const data = await response.json()
    profileLogin.value = data.login
    profileAvatarUrl.value = data.avatar_url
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

const loginEmail = ref('')
const loginPassword = ref('')
const loginMessage = ref('')

  async function signIn() {
    loginMessage.value = ''

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.value.trim(),
          password: loginPassword.value,
        }),
      })

      if (!response.ok) {
        loginMessage.value = response.status === 401
          ? 'Invalid email or password.'
          : 'Could not sign in.'
        return
      }
      loginMessage.value = 'Signed in.'
      loginPassword.value = ''
    } catch {
      loginMessage.value = 'Could not reach the server.'
    }
  }
</script>

<template>
  <div class="dashboard-layout">
    <DashboardSidebar />
    <main id="overview">
      <header class="recap-header">
        <p>WRAPPED 2026</p>
        <h1>octocat’s year in code</h1>
      </header>

      <form @submit.prevent="signIn">
        <label for="login-email">Email</label>
        <input id="login-email" v-model="loginEmail" type="email" autocomplete="email" required />

        <label for="login-password">Password</label>
        <input id="login-password" v-model="loginPassword" type="password"
          autocomplete="current-password" required />

        <button type="submit">Sign in</button>
        <p role="status">{{ loginMessage }}</p>
      </form>


      <form @submit.prevent="lookupProfile">
        <label for="github-username">GitHub username</label>
        <input type="text" id="github-username" v-model="githubUsername" />
        <button type="submit">Look up profile</button>
      </form>
      <p v-if="profileLogin">{{ profileLogin }}</p>
      <p v-if="profileError">{{ profileError }}</p>
      <img v-if="profileAvatarUrl" :src="profileAvatarUrl" alt="" width="48" height="48" />
  
      <section class="recap-stats" aria-label="GitHub statistics">
        <StatCard label="Total contributions" value="4,126" detail="Busiest month: October" highlighted />
        <StatCard label="Pull requests merged" value="214" detail="+18% vs 2025" />
        <StatCard label="Longest streak" value="63 days" detail="Mar 4 to May 5" />
        <StatCard label="Code reviews" value="389" detail="Top 3% reviewer" />
      </section>

      <div class="recap-charts">
        <MonthlyCommits />
        <TopLanguages />
      </div>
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