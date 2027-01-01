<!-- A list card of the Today page: tinted heading, then rows, skeleton, error or empty. -->
<template>
  <section class="card pranele-card overflow-hidden rounded-6 bg-surface-base">
    <header
      class="flex min-h-11 flex-wrap items-center gap-2 px-4 py-2"
      :style="{ background: `var(--pranele-card-${tint})` }"
    >
      <h2 class="text-base-medium text-ink-gray-9">{{ title }}</h2>
      <span
        v-if="count !== null && !card.error"
        class="text-sm tabular-nums text-ink-gray-6"
      >
        {{ count }}
      </span>
      <div class="ml-auto"><slot name="actions" /></div>
    </header>
    <div v-if="card.error" class="px-4 py-6">
      <CardError @retry="card.reload()" />
    </div>
    <div v-else-if="!card.data" class="flex flex-col gap-3 p-4">
      <Skeleton v-for="i in 3" :key="i" class="h-9 w-full rounded-4" />
    </div>
    <div
      v-else-if="empty"
      class="flex flex-col items-center gap-2 px-4 py-10 text-base text-ink-gray-6"
    >
      <span :class="emptyIcon" class="size-5" aria-hidden="true" />
      {{ emptyText }}
    </div>
    <ul v-else :class="{ 'opacity-60': card.loading }">
      <slot />
    </ul>
    <slot name="footer" />
  </section>
</template>

<script setup>
import CardError from './CardError.vue'
import { Skeleton } from 'frappe-ui'

defineProps({
  title: { type: String, required: true },
  tint: { type: String, required: true },
  card: { type: Object, required: true },
  count: { type: [Number, String], default: null },
  empty: { type: Boolean, default: false },
  emptyText: { type: String, required: true },
  emptyIcon: { type: String, required: true },
})
</script>

<style scoped>
.card {
  box-shadow: var(--pranele-shadow-card);
}
</style>
