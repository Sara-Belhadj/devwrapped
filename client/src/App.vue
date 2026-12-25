<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import logo from './assets/images/devwrapped-logo-dark.png'

const route = useRoute()
const router = useRouter()
const signedIn = ref(false)
const authMessage = ref('')

watch(() => route.path, async () => {
  try {
    const response = await fetch('/api/auth/me')
    signedIn.value = response.ok
  } catch {
    signedIn.value = false
  }
}, { immediate: true })

async function signOut() {
  authMessage.value = ''

  try {
    const response = await fetch('/api/auth/logout', { method: 'POST' })

    if (response.ok) {
      signedIn.value = false
      authMessage.value = 'Signed out.'
      await router.replace('/')
    } else {
      authMessage.value = 'Could not sign out.'
    }
  } catch {
    authMessage.value = 'Could not reach the server.'
  }
}
</script>

<template>
  <div class="app-shell">
    <aside class="app-sidebar">
      <RouterLink to="/" class="app-brand">
        <img :src="logo" alt="DevWrapped" />
      </RouterLink>

      <nav class="app-nav" aria-label="Main navigation">
        <RouterLink to="/">Dashboard</RouterLink>
        <RouterLink to="/recaps">Saved Recaps</RouterLink>
        <RouterLink v-if="!signedIn" to="/login">Sign in</RouterLink>
        <RouterLink v-if="!signedIn" to="/signup">Create account</RouterLink>
        <button v-if="signedIn" type="button" @click="signOut">Sign out</button>
      </nav>

      <p v-if="authMessage" role="status">{{ authMessage }}</p>
    </aside>

    <div class="app-content">
      <RouterView />
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  display: grid;
  grid-template-columns: 216px minmax(0, 1fr);
  min-height: 100vh;
  background: #0a0a0c;
  color: #f5f3ff;
}

.app-sidebar {
  padding: 22px 14px;
  border-right: 1px solid #26262b;
}

.app-brand {
  display: inline-block;
  margin: 0 0 22px 10px;
}

.app-brand img {
  display: block;
  width: 150px;
  height: auto;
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
  color: #a7a7b5;
  font: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.app-nav a:hover,
.app-nav button:hover,
.app-nav .router-link-exact-active {
  background: #1b1b20;
  color: #f5f3ff;
}

.app-nav :focus-visible,
.app-brand:focus-visible {
  outline: 2px solid #a78bfa;
  outline-offset: 2px;
}

.app-content {
  min-width: 0;
  padding: 24px 32px;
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
</style>