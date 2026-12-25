<script setup>
import { wrappedDataLoading } from './navigationLoading'
</script>

<template>
    <aside class="dashboard-sidebar">
        <img :src="devwrappedDarkLogo" alt="DevWrapped" class="devwrapped-logo" />
        
        <nav aria-label="Dashboard">
            <a href="#overview" aria-current="page">Overview</a>
        </nav>
    </aside>
</template>

<style scoped>
.devwrapped-logo {
  display: block;
  width: 160px;
  max-width: 100%;
  height: auto;
}
</style>
