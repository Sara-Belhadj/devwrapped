<script setup lang="ts">
    import { ref } from 'vue'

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

        signupEmail.value = ''
        signupPassword.value = ''
        signupMessage.value = 'Account created. You can now sign in.'
    } catch {
        signupMessage.value = 'Could not create the account. Check that the API is running.'
    }
    }
</script>

<template>
  <main>
    <h1>Create account</h1>
        <form @submit.prevent="signUp">
            <label for="signup-email">Email</label>
            <input id="signup-email" v-model="signupEmail" type="email" autocomplete="email" required />

            <label for="signup-password">Password</label>
            <input id="signup-password" v-model="signupPassword" type="password"
            autocomplete="new-password" minlength="15" maxlength="128" required />

            <button type="submit">Create account</button>
            <p role="status">{{ signupMessage }}</p>
        </form>
    <RouterLink to="/login">Sign in</RouterLink>
  </main>
</template>
