<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{ username: string; limit?: number }>()

type Offer = {
  _id: string
  title: string
  company?: string
  location?: string
  technologies: string[]
  matchedTechnologies: string[]
}

const offers = ref<Offer[]>([])
const bookmarked = ref<string[]>([])
const message = ref('')
const saveMessage = ref('')
const visibleOffers = computed(() => offers.value.slice(0, props.limit ?? offers.value.length))

function score(offer: Offer) {
  return offer.technologies.length
    ? Math.round(100 * offer.matchedTechnologies.length / offer.technologies.length)
    : 0
}

watch(() => props.username, async (username, _, onCleanup) => {
  const request = new AbortController()
  onCleanup(() => request.abort())

  offers.value = []
  message.value = 'Loading matches…'

  try {
    const response = await fetch('/api/internships/matches/' + encodeURIComponent(username), {
      signal: request.signal,
    })
    if (!response.ok) throw new Error('Request failed.')

    const matches: Offer[] = await response.json()
    if (request.signal.aborted) return
    offers.value = matches.sort((a, b) => score(b) - score(a))
    message.value = offers.value.length ? '' : 'No sample offers available.'
  } catch {
    if (!request.signal.aborted) message.value = 'Could not load internship matches.'
  }
}, { immediate: true })

async function saveOffer(id: string) {
  saveMessage.value = ''

  try {
    const response = await fetch('/api/internship-bookmarks/' + encodeURIComponent(id), {
      method: 'PUT',
    })
    if (!response.ok) throw new Error('Save failed.')
    if (!bookmarked.value.includes(id)) bookmarked.value.push(id)
    saveMessage.value = 'Internship saved.'
  } catch {
    saveMessage.value = 'Could not save the internship.'
  }
}
</script>

<template>
  <section class="dw-panel">
    <h2 v-if="limit">Best sample internship matches for {{ username }}</h2>
    <p v-if="message" class="dw-muted" role="status">{{ message }}</p>
    <p v-if="saveMessage" role="status">{{ saveMessage }}</p>

    <ul v-if="visibleOffers.length" class="dw-list">
      <li v-for="offer in visibleOffers" :key="offer._id" class="dw-offer">
        <div>
          <h3>{{ offer.title }}</h3>
          <p v-if="offer.company || offer.location" class="dw-muted">
            {{ [offer.company, offer.location].filter(Boolean).join(' · ') }}
          </p>

          <ul class="dw-row dw-tags" aria-label="Technologies">
            <li v-for="technology in offer.technologies" :key="technology"
              :class="{ 'dw-matched': offer.matchedTechnologies.includes(technology) }">
              {{ technology }}
            </li>
          </ul>
        </div>

        <div class="dw-row">
          <div class="dw-score">
            <strong>{{ score(offer) }}%</strong>
            <span>match</span>
          </div>
          <button class="dw-button" type="button" :disabled="bookmarked.includes(offer._id)"
            @click="saveOffer(offer._id)">
            {{ bookmarked.includes(offer._id) ? 'Saved' : 'Save' }}
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>