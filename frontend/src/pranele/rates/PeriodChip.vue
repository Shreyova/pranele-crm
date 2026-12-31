<template>
  <span
    class="whitespace-nowrap rounded-full px-2 py-0.5 text-sm"
    :style="{
      color: `var(--pranele-status-${look.hue})`,
      background: `var(--pranele-status-${look.hue}-soft)`,
    }"
  >
    {{ __(look.label) }}
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { systemNow } from '../today/today'
import { PERIODS, periodOf } from './rates'

const props = defineProps({ contract: { type: Object, required: true } })
const look = computed(
  () => PERIODS[periodOf(props.contract, systemNow().format('YYYY-MM-DD'))],
)
</script>
