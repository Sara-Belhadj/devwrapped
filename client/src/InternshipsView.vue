<script setup lang="ts">
import { api } from './api'
import { onMounted, ref } from 'vue'
import InternshipMatches from './components/InternshipMatches.vue'

const input = ref('')
const username = ref('')
const bookmarks = ref<{ _id: string; title: string }[]>([])
const message = ref('')
const searchKey = ref('')

function findMatches() {
  const search = input.value.trim()
  if (!search) return

  username.value = search

  if (searchKey.value) {
    sessionStorage.setItem(searchKey.value, search)
  }
}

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
    const response = await api.session()
    const account = response.ok ? await response.json() : null

    if (account?.id) {
      searchKey.value = `devwrapped:internship-search:${account.id}`
    }

    if (!input.value && !username.value) {
      const previousSearch = searchKey.value
        ? sessionStorage.getItem(searchKey.value)
        : null

      input.value = username.value = previousSearch || account?.githubUsername || ''
    } else if (searchKey.value && username.value) {
      sessionStorage.setItem(searchKey.value, username.value)
    }
  } catch {
    // La recherche manuelle reste disponible si le profil ne se charge pas.
  }

  try {
    await loadBookmarks()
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

    <form class="dw-panel" @submit.prevent="findMatches">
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

    <InternshipMatches v-if="username" :username="username" :saved="bookmarks.map((offer) => offer._id)" @save="change(api.saveInternship, $event)"/>
  </main>
</template>