<script setup>
defineProps({
    label: String,
    value: [Number, String],
    detail : String
})

</script>

<template>
    <div class="stat-card">
        <h2>{{ label }}</h2>    
        <p>{{ value }}</p>   
        <p>{{ detail }}</p>   
    </div>
</template>

<style scoped>
.stat-card { 
    background: #0B0B10;
    border: 1px solid #14111F; 
    padding: 24px;
    border-radius: 16px;
    background: #14111F;
    border: 1px solid #2A2540;
}
</style>