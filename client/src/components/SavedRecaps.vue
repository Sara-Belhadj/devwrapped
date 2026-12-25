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

async function renameRecap(recap: SavedRecap) {
  const title = window.prompt('New title', recap.title || recap.githubUsername)?.trim()
  if (!title) return

  try {
    const response = await fetch(`/api/recaps/${recap._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    })

    if (!response.ok) {
      message.value = 'Could not rename the recap.'
      return
    }
    await loadRecaps()
  } catch {
    message.value = 'Could not reach the server.'
  }
}

async function deleteRecap(recap: SavedRecap) {
  if (!window.confirm(`Delete "${recap.title || recap.githubUsername}"?`)) return

  try {
    const response = await fetch(`/api/recaps/${recap._id}`, {
      method: 'DELETE',
    })

    if (!response.ok) {
      message.value = 'Could not delete the recap.'
      return
    }
    await loadRecaps()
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
        <button type="button" @click="renameRecap(recap)">Rename</button>
        <button type="button" @click="deleteRecap(recap)">Delete</button>
      </li>
    </ul>
  </section>
</template>