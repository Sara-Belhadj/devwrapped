import { ref } from 'vue'

export const navigationLoading = ref(true)
export const wrappedDataLoading = ref(false)

const minimumDuration = 900
let startedAt = Date.now()
let hideTimer

export function startNavigationLoading() {
  clearTimeout(hideTimer)
  startedAt = Date.now()
  navigationLoading.value = true
}

export function finishNavigationLoading() {
  clearTimeout(hideTimer)
  const remaining = Math.max(0, minimumDuration - (Date.now() - startedAt))

  hideTimer = setTimeout(() => {
    navigationLoading.value = false
  }, remaining)
}