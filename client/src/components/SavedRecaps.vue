<script setup lang="ts">
import { onMounted, ref } from 'vue'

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
      method: 'PUT',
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

const bookmarks = ref<{ _id: string; title: string }[]>([])
const bookmarkMessage = ref('Loading internships…')

async function loadBookmarks() {
  try {
    const response = await fetch('/api/internship-bookmarks')
    if (!response.ok) throw new Error('Request failed.')

    bookmarks.value = await response.json()
    bookmarkMessage.value = bookmarks.value.length
      ? ''
      : 'No bookmarks yet. Save offers from the Internships page.'
  } catch {
    bookmarkMessage.value = 'Could not load internship bookmarks.'
  }
}

onMounted(() => {
  void loadRecaps()
  void loadBookmarks()
})
</script>

<template>
  <main class="dw-page">
    <header>
      <p class="dw-eyebrow">My saves</p>
      <h1>Only you can see these</h1>
      <p class="dw-muted">Saves belong to your DevWrapped account.</p>
    </header>

    <section class="dw-panel">
      <h2>Saved wrappeds</h2>
      <p v-if="message" class="dw-muted" role="status">{{ message }}</p>

      <ul v-if="recaps.length" class="dw-list">
        <li v-for="recap in recaps" :key="recap._id" class="dw-offer">
          <RouterLink :to="{ path: '/', query: { user: recap.githubUsername } }">
            {{ recap.title || recap.githubUsername }}
          </RouterLink>
          <div class="dw-row">
            <button class="dw-button" type="button" @click="renameRecap(recap)">Rename</button>
            <button class="dw-button" type="button" @click="deleteRecap(recap)">Delete</button>
          </div>
        </li>
      </ul>
    </section>

    <section class="dw-panel">
      <h2>Internship bookmarks</h2>
      <p v-if="bookmarkMessage" class="dw-muted" role="status">{{ bookmarkMessage }}</p>

      <ul v-if="bookmarks.length" class="dw-list">
        <li v-for="offer in bookmarks" :key="offer._id" class="dw-offer">
          {{ offer.title }}
        </li>
      </ul>
    </section>
  </main>
</template>