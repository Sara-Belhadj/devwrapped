<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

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
  <nav aria-label="Main navigation">
    <RouterLink to="/">Dashboard</RouterLink>
    <RouterLink to="/recaps">Saved Recaps</RouterLink>
    <RouterLink v-if="!signedIn" to="/login">Sign in</RouterLink>
    <RouterLink v-if="!signedIn" to="/signup">Create account</RouterLink>
    <button v-if="signedIn" type="button" @click="signOut">Sign out</button>
  </nav>
  <p v-if="authMessage" role="status">{{ authMessage }}</p>
  <RouterView />
</template>