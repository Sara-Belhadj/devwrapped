<script setup lang="ts">
defineProps<{ visible: boolean }>()

const steps = [
  0,  1,  2,  3, -1,
  13, -1, -1, -1, 4,
  12, -1, -1, -1, 5,
  11, -1, -1, -1, 6,
  10,  9,  8,  7, -1,
]

const colors = [
  '#8B5CF6', '#A78BFA', '#7C3AED', '#C4B5FD',
  '#7C3AED', '#A78BFA', '#8B5CF6', '#8B5CF6',
  '#C4B5FD', '#A78BFA', '#7C3AED', '#C4B5FD',
  '#7C3AED', '#A78BFA',
]
</script>

<template>
    <Transition name="wrapped-loader">
      <div v-if="visible" class="loader" role="status" aria-live="polite">
        <div class="logo" aria-hidden="true">
          <i
            v-for="(step, index) in steps"
            :key="index"
            :class="{ run: step >= 0 }"
            :style="step >= 0 ? { '--i': step, '--c': colors[step] } : undefined"
          ></i>
        </div>

        <div class="word">dev<b>wrapped</b></div>
        <div class="cap">Loading your wrapped…</div>
      </div>
    </Transition>
</template>

<style scoped>
.loader {
  position: absolute;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
  background: #0a0a0c;
  color: #fff;
  font-family: 'Space Grotesk', system-ui, sans-serif;
  line-height: normal;
}

.logo {
  box-sizing: border-box;
  width: 160px;
  height: 160px;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 7px;
  padding: 0;
  border: 0;
  background: transparent;
}

.logo i {
  border-radius: 25%;
  background: #1c1830;
}

.logo i.run {
  background: #241e3d;
  animation: run 1.4s ease-in-out infinite;
  animation-delay: calc(var(--i) * 0.1s);
}

@keyframes run {
  0% {
    background: #241e3d;
    transform: scale(0.88);
    box-shadow: none;
  }

  8% {
    background: var(--c);
    transform: scale(1.1);
    box-shadow: 0 0 14px var(--c);
  }

  35%,
  100% {
    background: #241e3d;
    transform: scale(0.88);
    box-shadow: none;
  }
}

.word {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.word b {
  color: #a78bfa;
  font-weight: 600;
}

.cap {
  margin-top: -12px;
  color: #9a9aa8;
  font-size: 13px;
}

.wrapped-loader-leave-active {
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.wrapped-loader-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .logo i.run {
    animation: none;
    background: var(--c);
  }

  .wrapped-loader-leave-active {
    transition: none;
  }
}
</style>