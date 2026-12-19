<script setup>
defineProps({
    label: String,
    value: [Number, String],
    detail : String,
    highlighted : Boolean
})

</script>

<template>
    <div class="stat-card">
        <h2 class="stat-label">{{ label }}</h2>    
        <p class="stat-value" :class="{ 'stat-value-highlighted': highlighted }">{{ value }}</p>   
        <p class="stat-detail">{{ detail }}</p>   
    </div>
</template>

<style scoped>
.stat-card {
    padding: 20px;
    border-radius: 16px;
    background: #131316;
    border: 1px solid #26262B;
}
.stat-label {
    margin: 0;
    font-size: 13px;
    font-weight: normal;
    color: #9A9AA8;
}
.stat-value {
    margin: 8px 0 0;
    font-size: 30px;
    font-family: 'JetBrains Mono', monospace;
    color: #FFFFFF;
}
.stat-value-highlighted {
    color:  #C4B5FD;
}
.stat-detail {
    margin: 4px 0 0;
    font-size: 12px;
    color: #9A9AA8;
}
</style>