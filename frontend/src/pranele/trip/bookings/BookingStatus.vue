<template>
  <span class="inline-flex items-center gap-1.5 text-base text-ink-gray-8">
    <span
      :class="look.icon"
      class="size-4 shrink-0"
      :style="{ color: `var(--pranele-status-${look.hue})` }"
      aria-hidden="true"
    />
    <span :class="{ 'sr-only': iconOnly }">{{ __(look.label) }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { lookOf } from './bookings'

const props = defineProps({
  booking: { type: Object, required: true },
  iconOnly: { type: Boolean, default: false },
})
const look = computed(() => lookOf(props.booking))
</script>
