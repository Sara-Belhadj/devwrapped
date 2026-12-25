<script setup lang="ts">
import { api } from './api'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const email = ref('')
const password = ref('')
const message = ref('')

async function signIn() {
  message.value = ''

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value.trim(), password: password.value }),
    })

    if (!response.ok) {
      message.value = response.status === 401
        ? 'Invalid email or password.'
        : 'Could not sign in.'
      return
    }

    password.value = ''
    await router.replace('/')
  } catch {
    message.value = 'Could not reach the server.'
  }
}
</script>

<template>
  <main>
    <p class="auth-eyebrow">Welcome back</p>
    <h1>Log in to your account</h1>
    <p class="auth-intro">See your wrapped and the internships your projects match.</p>

    <form @submit.prevent="signIn">
      <div class="auth-field">
        <label for="login-email">Email</label>
        <div class="auth-input">
          <input id="login-email" v-model="email" type="email"
            autocomplete="email" placeholder="you@example.com" required />
        </div>
      </div>

      <div class="auth-field">
        <label for="login-password">Password</label>
        <div class="auth-input">
          <input id="login-password" v-model="password" type="password"
            autocomplete="current-password" placeholder="Your password" required />
        </div>
      </div>

      <button type="submit">Log in</button>
      <p v-if="message" role="status">{{ message }}</p>
    </form>

    <p class="auth-switch">
      New here? <RouterLink to="/signup">Create an account</RouterLink>
    </p>
  </main>
</template>