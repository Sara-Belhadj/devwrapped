<script setup lang="ts">
import { api } from './api'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('')
const email = ref('')
const githubUsername = ref('')
const password = ref('')
const message = ref('')
const errors = ref<Record<string, string>>({})

async function signUp() {
  message.value = ''
  errors.value = {}

  try {
    const response = await api.signup({
        username: username.value.trim(),
        email: email.value.trim(),
        githubUsername: githubUsername.value.trim(),
        password: password.value,
      })

    if (!response.ok) {
      const data = await response.json().catch(() => null)
      errors.value = data?.errors ?? {}
      message.value = data?.error ?? 'Could not create the account.'
      return
    }

    password.value = ''
    await router.replace('/login')
  } catch {
    message.value = 'Could not reach the server.'
  }
}
</script>

<template>
  <main>
    <p class="auth-eyebrow">Join DevWrapped</p>
    <h1>Create your account</h1>
    <p class="auth-intro">Create an account to save your GitHub recaps.</p>

    <form @submit.prevent="signUp">
      <div class="auth-field">
        <label for="signup-username">Username</label>
        <div class="auth-input">
          <input id="signup-username" v-model="username" type="text"
            autocomplete="username" placeholder="octocat" maxlength="40" required />
        </div>
        <p v-if="errors.username" class="auth-hint" role="alert">{{ errors.username }}</p>
      </div>

      <div class="auth-field">
        <label for="signup-email">Email</label>
        <div class="auth-input">
          <input id="signup-email" v-model="email" type="email"
            autocomplete="email" placeholder="you@example.com" required />
        </div>
        <p v-if="errors.email" class="auth-hint" role="alert">{{ errors.email }}</p>
      </div>

      <div class="auth-field">
        <label for="signup-github">GitHub username</label>
        <div class="auth-input">
          <span class="auth-prefix" aria-hidden="true">github.com/</span>
          <input id="signup-github" v-model="githubUsername" type="text"
            placeholder="octocat" maxlength="39" autocapitalize="none"
            spellcheck="false" aria-describedby="signup-github-hint" required />
        </div>
        <p v-if="errors.githubUsername" class="auth-hint" role="alert">{{ errors.githubUsername }}</p>
        <p id="signup-github-hint" class="auth-hint">Your public GitHub profile.</p>
      </div>

      <div class="auth-field">
        <label for="signup-password">Password</label>
        <div class="auth-input">
          <input id="signup-password" v-model="password" type="password"
            autocomplete="new-password" placeholder="At least 15 characters"
            minlength="15" maxlength="128" required />
        </div>
        <p v-if="errors.password" class="auth-hint" role="alert">{{ errors.password }}</p>
      </div>

      <button type="submit">Create account</button>
      <p v-if="message" role="status">{{ message }}</p>
    </form>

    <p class="auth-switch">
      Already have an account? <RouterLink to="/login">Log in</RouterLink>
    </p>
  </main>
</template>