<script setup lang="ts">
import { api } from './api'
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import logo from './assets/images/devwrapped-logo-dark.png'
import WrappedLoading from './components/WrappedLoading.vue'
import { navigationLoading, wrappedDataLoading } from './navigationLoading'

const route = useRoute()
const router = useRouter()
const signedIn = ref(false)
const account = ref<{ username?: string; email?: string; githubUsername?: string } | null>(null)
const authMessage = ref('')

const tileRows = [
  '02000000000000',
  '00220000011000',
  '00212023210003',
  '10000300201100',
  '00221102000000',
  '00000100000200',
  '00000010100100',
  '02003300011000',
]
const tileColors = ['#1b1b20', '#26233a', '#4b3799', '#8b5cf6']
const tiles = tileRows.join('').split('').map((tile) => tileColors[Number(tile)])

watch(
  () => route.path,
  async () => {
    try {
      const response = await fetch('/api/auth/me', { cache: 'no-store' })
      signedIn.value = response.ok
      account.value = response.ok ? await response.json() : null
    } catch {
      signedIn.value = false
    }
  },
  { immediate: true },
)

async function signOut() {
  authMessage.value = ''

  try {
    const response = await fetch('/api/auth/logout', { method: 'POST' })

    if (!response.ok) {
      authMessage.value = 'Could not sign out.'
      return
    }

    signedIn.value = false
    await router.replace('/login')
  } catch {
    authMessage.value = 'Could not reach the server.'
  }
}
</script>

<template>
  <div v-if="route.path === '/login' || route.path === '/signup'" class="auth-shell">
    <div class="auth-pane">
      <img class="brand-logo" :src="logo" alt="DevWrapped" />

      <div class="auth-form">
        <RouterView />
      </div>
    </div>

    <div class="auth-art" aria-hidden="true">
      <div class="auth-tiles">
        <span
          v-for="(color, index) in tiles"
          :key="index"
          :style="{ backgroundColor: color }"
        ></span>
      </div>
    </div>
  </div>

  <div v-else class="app-shell">
    <aside class="app-sidebar">
      <RouterLink to="/" class="app-brand">
        <img class="brand-logo" :src="logo" alt="DevWrapped" />
      </RouterLink>

      <nav class="app-nav" aria-label="Main navigation">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/explore">Explore</RouterLink>
        <RouterLink to="/internships">Internships</RouterLink>
        <RouterLink to="/recaps">My saves</RouterLink>
      </nav>

      <div v-if="signedIn" class="dw-account">
        <strong>{{ account?.username || account?.email || 'Your account' }}</strong>
        <p v-if="account?.githubUsername" class="dw-muted">
          github.com/{{ account.githubUsername }}
        </p>
        <button class="dw-button" type="button" @click="signOut">Log out</button>
      </div>

      <p v-if="authMessage" role="status">{{ authMessage }}</p>
    </aside>

    <div class="app-content" :aria-busy="navigationLoading || wrappedDataLoading">
      <RouterView />
      <WrappedLoading :visible="navigationLoading || wrappedDataLoading" />
    </div>
  </div>
</template>


<style>
body {
  display: block;
  margin: 0;
  background: #0a0a0c;
}

#app {
  display: block;
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
}
</style>

<style scoped>
.app-shell,
.auth-shell {
  display: grid;
  min-height: 100vh;
  background: #0a0a0c;
  color: #fff;
}

.brand-logo {
  display: block;
  width: 150px;
  height: auto;
}

.app-shell {
  grid-template-columns: 216px minmax(0, 1fr);
}

.app-sidebar {
  padding: 22px 14px;
  border-right: 1px solid #26262b;
}

.app-brand {
  display: inline-block;
  margin: 0 0 22px 10px;
}

.app-nav {
  display: grid;
  gap: 4px;
}

.app-nav a,
.app-nav button {
  padding: 9px 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #9a9aa8;
  font: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.app-nav a:hover,
.app-nav button:hover,
.app-nav .router-link-exact-active {
  background: #1b1b20;
  color: #fff;
}

.app-content {
  min-width: 0;
  padding: 24px 32px;
}

.auth-shell {
  grid-template-columns: minmax(0, 44fr) minmax(0, 56fr);
  color-scheme: dark;
  font: 14px/1.5 'Space Grotesk', system-ui, sans-serif;
}

.auth-pane {
  display: flex;
  flex-direction: column;
  padding: 36px 56px;
}

.auth-form {
  width: 100%;
  max-width: 380px;
  margin: auto 0;
  padding: 24px 0;
}

.auth-form :deep(.auth-eyebrow) {
  margin: 0 0 4px;
  color: #a78bfa;
  font: 12px/1.5 'JetBrains Mono', monospace;
  text-transform: uppercase;
}

.auth-form :deep(h1) {
  margin: 0;
  font-size: 30px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.auth-form :deep(.auth-intro) {
  margin: 12px 0 24px;
  color: #9a9aa8;
  line-height: 1.6;
}

.auth-form :deep(.auth-field) {
  margin-bottom: 16px;
}

.auth-form :deep(label) {
  display: block;
  margin-bottom: 8px;
  color: #9a9aa8;
  font-size: 13px;
}

.auth-form :deep(.auth-input) {
  display: flex;
  align-items: center;
  padding: 0 14px;
  border: 1px solid #26262b;
  border-radius: 12px;
  background: #131316;
}

.auth-form :deep(.auth-input:focus-within) {
  outline: 2px solid #8b5cf6;
}

.auth-form :deep(input) {
  flex: 1;
  min-width: 0;
  padding: 12px 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #fff;
  font: inherit;
}

.auth-form :deep(.auth-prefix) {
  color: #9a9aa8;
  font: 14px 'JetBrains Mono', monospace;
}

.auth-form :deep(.auth-hint) {
  margin-top: 6px;
  color: #9a9aa8;
  font-size: 12px;
}

.auth-form :deep(button[type='submit']) {
  width: 100%;
  margin-top: 6px;
  padding: 13px;
  border: 0;
  border-radius: 12px;
  background: #8b5cf6;
  color: #0a0a0c;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.auth-form :deep(button[type='submit']:hover) {
  background: #a78bfa;
}

.auth-form :deep(.auth-switch) {
  margin-top: 18px;
  color: #9a9aa8;
  font-size: 13px;
  text-align: center;
}

.auth-form :deep(a) {
  padding: 0;
  background: transparent;
  color: #c4b5fd;
}

.auth-form :deep([role='status']) {
  margin-top: 12px;
  color: #c4b5fd;
}

.app-nav :focus-visible,
.app-brand:focus-visible,
.auth-form :deep(a:focus-visible),
.auth-form :deep(button:focus-visible) {
  outline: 2px solid #c4b5fd;
  outline-offset: 2px;
}

.auth-art {
  display: flex;
  min-width: 0;
  padding: 20px 20px 20px 0;
}

.auth-tiles {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(14, minmax(0, 1fr));
  align-content: center;
  gap: 7px;
  padding: 36px;
  border: 1px solid #26262b;
  border-radius: 24px;
  background: #131316;
}

.auth-tiles span {
  aspect-ratio: 1;
  border-radius: 5px;
}

@media (max-width: 900px) {
  .auth-shell {
    grid-template-columns: minmax(0, 1fr);
  }

  .auth-pane {
    padding: 28px 22px;
  }

  .auth-form {
    margin: auto;
  }

  .auth-art {
    display: none;
  }
}

@media (max-width: 720px) {
  .app-shell {
    grid-template-columns: minmax(0, 1fr);
  }

  .app-sidebar {
    border-right: 0;
    border-bottom: 1px solid #26262b;
  }

  .app-nav {
    display: flex;
    flex-wrap: wrap;
  }

  .app-content {
    padding: 20px 16px;
  }
}

.app-content {
  position: relative;
  min-width: 0;
  padding: 24px 32px;
}

.auth-form :deep(input:-webkit-autofill),
.auth-form :deep(input:-webkit-autofill:hover),
.auth-form :deep(input:-webkit-autofill:focus) {
  -webkit-box-shadow: 0 0 0 1000px #131316 inset;
  -webkit-text-fill-color: #fff;
  caret-color: #fff;
}
</style>