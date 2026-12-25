<script setup lang="ts">
import { api } from './api'
import { onMounted, ref } from 'vue'
import InternshipMatches from './components/InternshipMatches.vue'

const input = ref('')
const username = ref('')
const bookmarks = ref<{ _id: string; title: string }[]>([])
const message = ref('')

async function loadBookmarks() {
  const response = await api.bookmarks()
  if (!response.ok) throw new Error('Request failed.')
  bookmarks.value = await response.json()
}

async function change(action: (id: string) => Promise<Response>, id: string) {
  message.value = ''
  try {
    const response = await action(id)
    if (!response.ok) throw new Error('Request failed.')
    await loadBookmarks()
  } catch {
    message.value = 'Could not update your saved offers. Try again.'
  }
}

onMounted(async () => {
  try {
    await loadBookmarks()
    const response = await api.session()
    const account = response.ok ? await response.json() : null
    if (!username.value && account?.githubUsername) {
      input.value = username.value = account.githubUsername
    }
  } catch {
    message.value = 'Could not load your saved offers.'
  }
})
</script>

<template>
  <main class="dw-page">
    <header>
      <p class="dw-eyebrow">Internships</p>
      <h1>Internship matches</h1>
      <p class="dw-muted">These are sample offers, not real job postings.</p>
    </header>

    <form class="dw-panel" @submit.prevent="username = input.trim()">
      <label for="match-user">GitHub username</label>
      <div class="dw-row dw-search">
        <div class="dw-input">
          <span aria-hidden="true">github.com/</span>
          <input id="match-user" v-model="input" maxlength="39" autocomplete="off" required />
        </div>
        <button class="dw-button dw-primary" type="submit">Find matches</button>
      </div>
    </form>

    <p v-if="message" role="status">{{ message }}</p>

    <InternshipMatches
      v-if="username"
      :username="username"
      :saved="bookmarks.map((offer) => offer._id)"
      @save="change(api.saveInternship, $event)"
    />

    <section class="dw-panel">
      <h2>Saved offers</h2>
      <p v-if="!bookmarks.length" class="dw-muted">Save an offer to find it here.</p>
      <ul v-else class="dw-list">
        <li v-for="offer in bookmarks" :key="offer._id" class="dw-offer">
          <h3>{{ offer.title }}</h3>
          <button class="dw-button" type="button" @click="change(api.removeInternship, offer._id)">
            Remove
          </button>
        </li>
      </ul>
    </section>
  </main>
</template>