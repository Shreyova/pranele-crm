<!-- What was picked in a list: beside the list, or over the page on a small screen. -->
<template>
  <aside
    v-if="wide"
    class="panel sticky top-0 shrink-0 rounded-6 bg-surface-elevation-1 p-4"
    :aria-label="title"
    @keydown.esc="$emit('close')"
  >
    <div class="mb-3 flex items-center justify-between">
      <h2 class="text-base-medium text-ink-gray-9">{{ title }}</h2>
      <Button
        variant="ghost"
        icon="lucide-x"
        :aria-label="__('Close')"
        @click="$emit('close')"
      />
    </div>
    <slot />
  </aside>
  <Sheet v-else :title="title" @close="$emit('close')"><slot /></Sheet>
</template>

<script setup>
import { useMediaQuery } from '@vueuse/core'
import { Button } from 'frappe-ui'
import Sheet from '../Sheet.vue'

defineProps({ title: { type: String, required: true } })
defineEmits(['close'])

const wide = useMediaQuery('(min-width: 1200px)')
</script>

<style scoped>
.panel {
  width: 320px;
  box-shadow: var(--pranele-shadow-card);
}
</style>
