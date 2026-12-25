<script setup lang="ts">
import StatCard from './components/StatCard.vue';
import TopLanguages from './components/TopLanguages.vue';
import MonthlyCommits from './components/MonthlyCommits.vue';
import DashboardSidebar from './components/DashboardSidebar.vue';
import { ref } from 'vue'; //create a value Vue can track
import SavedRecaps from './components/SavedRecaps.vue'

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

const signupEmail = ref('')
const signupPassword = ref('')
const signupMessage = ref('')

async function signUp() {
  signupMessage.value = ''

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: signupEmail.value.trim(),
        password: signupPassword.value,
      }),
    })
    const data = await response.json()

    if (!response.ok) {
      signupMessage.value = data.error ?? 'Could not create the account.'
      return
    }

    loginEmail.value = data.email
    signupEmail.value = ''
    signupPassword.value = ''
    signupMessage.value = 'Account created. You can now sign in.'
  } catch {
    signupMessage.value = 'Could not create the account. Check that the API is running.'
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

      <form @submit.prevent="signUp">
        <label for="signup-email">Email</label>
        <input id="signup-email" v-model="signupEmail" type="email" autocomplete="email" required />

        <label for="signup-password">Password</label>
        <input id="signup-password" v-model="signupPassword" type="password"
          autocomplete="new-password" minlength="15" maxlength="128" required />

        <button type="submit">Create account</button>
        <p role="status">{{ signupMessage }}</p>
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

      <button v-if="profileLogin" type="button" @click="saveRecap">
        Save recap
      </button>
      <p v-if="saveMessage" role="status">{{ saveMessage }}</p>

      <div class="recap-charts">
        <MonthlyCommits />
        <TopLanguages />
      </div>
      <SavedRecaps />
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