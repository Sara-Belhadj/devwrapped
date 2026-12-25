<script setup lang="ts">
import { ref } from 'vue'

type SavedRecap = {
  _id: string
  githubUsername: string
  title?: string
}

const recaps = ref<SavedRecap[]>([])
const message = ref('')

async function loadRecaps() {
  recaps.value = []
  message.value = 'Loading…'

  try {
    const response = await fetch('/api/recaps')

    if (response.status === 401) {
      message.value = 'Sign in to see your saved recaps.'
      return
    }

    if (!response.ok) {
      message.value = 'Could not load saved recaps.'
      return
    }

    recaps.value = await response.json()
    message.value = recaps.value.length ? '' : 'You have no saved recaps yet.'
  } catch {
    message.value = 'Could not reach the server.'
  }
}
</script>

<template>
  <section>
    <h2>Saved Recaps</h2>
    <button type="button" @click="loadRecaps">Load saved recaps</button>
    <p v-if="message" role="status">{{ message }}</p>

    <ul v-if="recaps.length">
      <li v-for="recap in recaps" :key="recap._id">
        {{ recap.title || recap.githubUsername }}
      </li>
    </ul>
  </section>
</template>