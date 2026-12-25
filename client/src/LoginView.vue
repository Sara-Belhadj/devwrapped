<script setup lang="ts">
import { ref } from 'vue'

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
  <main>
    <h1>Sign in</h1>

    <form @submit.prevent="signIn">
      <label for="login-email">Email</label>
      <input id="login-email" v-model="loginEmail" type="email" autocomplete="email" required />

      <label for="login-password">Password</label>
      <input id="login-password" v-model="loginPassword" type="password"
        autocomplete="current-password" required />

      <button type="submit">Sign in</button>
      <p role="status">{{ loginMessage }}</p>
    </form>
  </main>
</template>