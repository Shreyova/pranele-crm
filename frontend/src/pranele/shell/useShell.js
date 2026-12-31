import { useMediaQuery, useStorage } from '@vueuse/core'
import { computed, ref } from 'vue'

// Remembered per person: the main rail as icons only, and the sub-rail folded.
export const railCompact = useStorage('praneleRailCompact', false)
const subRailFolded = useStorage('praneleSubRailFolded', false)

// Under 1024px the sub-rail opens over the work instead of beside it, and
// starts closed on every page.
export const isNarrow = useMediaQuery('(max-width: 1023px)')
const openOverWork = ref(false)

export const subRailOpen = computed(() =>
  isNarrow.value ? openOverWork.value : !subRailFolded.value,
)

export function toggleSubRail() {
  if (isNarrow.value) openOverWork.value = !openOverWork.value
  else subRailFolded.value = !subRailFolded.value
}

export function closeOverWork() {
  openOverWork.value = false
}
