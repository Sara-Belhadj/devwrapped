<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ username: string }>()

type InternshipMatch = {
  _id: string
  title: string
  matchedTechnologies: string[]
}

const offers = ref<InternshipMatch[]>([])
const message = ref('')

async function loadMatches() {
  offers.value = []
  message.value = 'Loading matches…'

  try {
    const response = await fetch(
      `/api/internships/matches/${encodeURIComponent(props.username)}`,
    )

    if (!response.ok) {
      message.value = 'Could not load internship matches.'
      return
    }

    offers.value = await response.json()
    message.value = offers.value.length ? '' : 'No sample offers available.'
  } catch {
    message.value = 'Could not reach the server.'
  }
}
</script>

<template>
  <section>
    <h2>Sample internship matches for @{{ username }}</h2>
    <button type="button" @click="loadMatches">Find internship matches</button>
    <p v-if="message" role="status">{{ message }}</p>
    <ul v-if="offers.length">
      <li v-for="offer in offers" :key="offer._id">
        <strong>{{ offer.title }}</strong>
        <p>
          {{ offer.matchedTechnologies.length
            ? `Matches: ${offer.matchedTechnologies.join(', ')}`
            : 'No matching languages' }}
        </p>
      </li>
    </ul>
  </section>
</template>