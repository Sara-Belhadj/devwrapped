<script setup lang="ts">
import { api } from '../api'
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
    const response = await api.recaps()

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
    const response = await api.renameRecap(recap._id, title)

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
    const response = await api.deleteRecap(recap._id)

    if (!response.ok) {
      message.value = 'Could not delete the recap.'
      return
    }
    await loadRecaps()
  } catch {
    message.value = 'Could not reach the server.'
  }
}

onMounted(loadRecaps)
const offers = ref<{ _id: string; title: string }[]>([])
const offerMessage = ref('')

async function loadOffers() {
  offerMessage.value = ''
  try {
    const response = await api.bookmarks()
    if (!response.ok) throw new Error('Request failed.')
    offers.value = await response.json()
  } catch {
    offerMessage.value = 'Could not load your saved offers.'
  }
}

async function removeOffer(id: string) {
  try {
    const response = await api.removeInternship(id)
    if (!response.ok) throw new Error('Request failed.')
    await loadOffers()
  } catch {
    offerMessage.value = 'Could not remove the offer.'
  }
}

onMounted(loadOffers)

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
          <RouterLink class="saved-recap-link" :to="{ path: '/', query: { user: recap.githubUsername } }">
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
      <h2>Saved offers</h2>
      <p v-if="offerMessage" role="status">{{ offerMessage }}</p>
      <p v-else-if="!offers.length" class="dw-muted">You have no saved offers yet.</p>
      <ul v-if="offers.length" class="dw-list">
        <li v-for="offer in offers" :key="offer._id" class="dw-offer">
          <h3>{{ offer.title }}</h3>
          <button class="dw-button" type="button" @click="removeOffer(offer._id)">Remove</button>
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.saved-recap-link {
  padding: 0;
  color: #c4b5fd;
  text-decoration: none;
  text-underline-offset: 4px;
}

.saved-recap-link:hover,
.saved-recap-link:focus-visible {
  background-color: transparent;
  color: #ede9fe;
  text-decoration: underline;
}

.saved-recap-link:focus-visible {
  outline: 2px solid #a78bfa;
  outline-offset: 4px;
  border-radius: 4px;
}
</style>