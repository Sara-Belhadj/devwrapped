<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = ref('')
const examples = ['octocat', 'torvalds', 'gaearon', 'sindresorhus']

function showWrapped(value: string) {
  const user = value.trim()
  if (user) void router.push({ path: '/', query: { user } })
}
</script>

<template>
  <main class="dw-page">
    <header>
      <p class="dw-eyebrow">Explore</p>
      <h1>Look up any GitHub user</h1>
    </header>

    <form class="dw-panel" @submit.prevent="showWrapped(username)">
      <label for="explore-user">GitHub username</label>
      <div class="dw-row dw-search">
        <div class="dw-input">
          <span aria-hidden="true">github.com/</span>
          <input id="explore-user" v-model="username" placeholder="torvalds"
            maxlength="39" autocomplete="off" required />
        </div>
        <button class="dw-button dw-primary" type="submit">Show wrapped</button>
      </div>
      <div class="dw-row">
        <span class="dw-muted">Try:</span>
        <button v-for="name in examples" :key="name" class="dw-button"
          type="button" @click="showWrapped(name)">
          {{ name }}
        </button>
      </div>
    </form>
  </main>
</template>