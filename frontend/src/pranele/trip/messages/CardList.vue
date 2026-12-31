<!-- A card's list, or why there is none: loading, failed or empty. -->
<template>
  <div
    v-if="card.error && !card.data"
    role="alert"
    class="failure flex items-center gap-2 rounded-4 px-3 py-2 text-base"
  >
    {{ __('Could not load this.') }}
    <Button size="sm" :label="__('Retry')" @click="card.reload()" />
  </div>
  <div v-else-if="!card.data" class="flex flex-col gap-2">
    <Skeleton v-for="i in 2" :key="i" class="h-9 w-full rounded-4" />
  </div>
  <p v-else-if="!card.data.length" class="py-2 text-base text-ink-gray-6">
    {{ empty }}
  </p>
  <ul v-else class="list">
    <slot />
  </ul>
</template>

<script setup>
import { Button, Skeleton } from 'frappe-ui'

defineProps({
  card: { type: Object, required: true },
  empty: { type: String, required: true },
})
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
.list > :slotted(li + li) {
  border-top: 1px solid var(--pranele-border);
}
</style>
