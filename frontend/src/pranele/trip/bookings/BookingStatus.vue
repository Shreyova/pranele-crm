<template>
  <StatusChip
    v-if="!iconOnly"
    :label="look.label"
    :hue="look.hue"
    :icon="look.icon"
  />
  <span v-else class="inline-flex items-center">
    <span
      :class="look.icon"
      class="size-4 shrink-0"
      :style="{ color: `var(--pranele-status-${look.hue})` }"
      aria-hidden="true"
    />
    <span class="sr-only">{{ __(look.label) }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'
import StatusChip from '../../StatusChip.vue'
import { lookOf } from './bookings'

const props = defineProps({
  booking: { type: Object, required: true },
  iconOnly: { type: Boolean, default: false },
})
const look = computed(() => lookOf(props.booking))
</script>
