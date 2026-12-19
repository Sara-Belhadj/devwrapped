<script setup lang="ts">
import StatCard from './components/StatCard.vue';
import TopLanguages from './components/TopLanguages.vue';
import MonthlyCommits from './components/MonthlyCommits.vue';

</script>

<template>
  <main>
    <header class="recap-header">
      <p>WRAPPED 2026</p>
      <h1>octocat’s year in code</h1>
    </header>
 
    <section aria-label="GitHub statistics">
      <StatCard label="Total contributions" value="4,126" detail="Busiest month: October" />
      <StatCard label="Pull requests merged" value="214" detail="+18% vs 2025" />
      <StatCard label="Longest streak" value="63 days" detail="Mar 4 to May 5" />
      <StatCard label="Code reviews" value="389" detail="Top 3% reviewer" />
    </section>

    <div class="recap-charts">
      <MonthlyCommits />
      <TopLanguages />
    </div>
  </main>
</template>

<style scoped>
@media (min-width: 768px) {
  .recap-charts {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  }
}

.recap-charts {
  display: grid;
  gap: 16px;
}

</style>