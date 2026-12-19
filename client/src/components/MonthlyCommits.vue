<script setup>
const monthlyCommits = [
  { month: 'Jan', commits: 42 },
  { month: 'Feb', commits: 58 },
  { month: 'Mar', commits: 50 },
  { month: 'Apr', commits: 76 },
  { month: 'May', commits: 66 },
  { month: 'Jun', commits: 97 },
  { month: 'Jul', commits: 83 },
  { month: 'Aug', commits: 61 },
  { month: 'Sep', commits: 105 },
  { month: 'Oct', commits: 120 },
  { month: 'Nov', commits: 91 },
  { month: 'Dec', commits: 69 }
]

</script>


<template>
    <section class="monthly-commits">
        <h2>Commits per month</h2>

        <ul class="monthlyCommits">
            <li v-for="entry in monthlyCommits" :key="entry.month">
                <div class="commit-track" aria-hidden="true">
                    <div class="commit-bar" 
                        :style="{ height: (entry.commits / 120) * 100 + '%'}"
                        :class="{ 'commit-bar-highlighted': entry.month ==='Oct' }">
                    </div>
                </div>
                <span class="commit-month">{{ entry.month }}</span>
            </li>
        </ul>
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