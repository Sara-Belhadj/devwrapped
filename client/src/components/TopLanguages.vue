<script setup>
const Languages = [
    { name: 'TypeScript', percentage: 46 },
    { name: 'Python', percentage: 27 },
    { name: 'Go', percentage: 15 },
    { name: 'Rust', percentage: 12 }
]
</script>

<template>
    <section class="top-languages">
        <h2>Top languages</h2>

        <ul class="language-list">
            <li v-for="language in Languages" :key="language.name"> 
                <div class="language-label">
                    <span>{{ language.name }}</span>
                    <span>{{ language.percentage }}%</span>
                </div>

                <div class="language-track" aria-hidden="true">
                    <div class="language-fill"
                        :style="{ width: language.percentage + '%' }">
                    </div>
                </div>
            </li>
        </ul>
    </section>
</template>

<style scoped>
.language-track {
  height: 6px;
  background: #1C1830;
  border-radius: 999px;
  overflow: hidden;
}
.language-fill {
  height: 100%;
  background: #8B5CF6;
  border-radius: inherit;
}
.language-label {
    display: flex;
    justify-content: space-between;
}
</style>