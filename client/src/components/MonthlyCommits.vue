<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ months: { month: number; count: number }[] }>()
const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun','Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',]
const maxCount = computed(() => Math.max(0, ...props.months.map(entry => entry.count)))
</script>

<template>
  <section class="monthly-commits">
    <h2>Contributions per month</h2>

    <ul v-if="months.length" class="monthlyCommits">
      <li v-for="entry in months" :key="entry.month">
        <div class="commit-track" aria-hidden="true">
          <div
            class="commit-bar"
            :style="{ height: `${maxCount > 0 ? (entry.count / maxCount) * 100 : 0}%` }"
            :class="{ 'commit-bar-highlighted': maxCount > 0 && entry.count === maxCount }"
          ></div>
        </div>
        <span class="commit-month">{{ monthLabels[entry.month - 1] }}</span>
      </li>
    </ul>
    <p v-else>Look up a GitHub profile to see monthly contributions.</p>
  </section>
</template>

<style scoped>
.commit-track{
    height: 120px;
    display: flex;
    align-items: flex-end;
}

.commit-bar{
    width: 100%;
    background: #2D2D35;
    border-radius: 10px;
}
.commit-bar-highlighted {
   background: #8B5CF6; 
}
.monthlyCommits {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 8px;
    list-style: none;
    padding: 0;
    background: #131316;
    border: 1px solid #26262B;
    border-radius: 16px;
    padding: 20px;
}
</style>