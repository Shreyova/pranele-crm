<template>
  <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
    <span
      class="size-4 shrink-0"
      :class="look.icon"
      :style="{ color: `var(--pranele-status-${look.hue})` }"
      aria-hidden="true"
    />
    {{ __(status) }}
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { STATUSES } from './prices'

const props = defineProps({ status: { type: String, required: true } })
const look = computed(() => STATUSES[props.status] || STATUSES.Draft)
</script>
