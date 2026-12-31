<template>
  <span
    class="whitespace-nowrap rounded-full px-2 py-0.5 text-sm"
    :style="{
      color: `var(--pranele-status-${hue})`,
      background: `var(--pranele-status-${hue}-soft)`,
    }"
  >
    {{ __(type) }}
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { TYPES } from './suppliers'

const props = defineProps({ type: { type: String, required: true } })
const hue = computed(() => TYPES[props.type] || 'gray')
</script>
