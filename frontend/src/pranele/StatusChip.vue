<!-- A status as a coloured label. `status` is its name on the server, which gives the
     colour, when `label` is another word for it. `hue` is for a caller that knows better than status.js. -->
<template>
  <span
    class="inline-flex min-w-0 max-w-full items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 align-middle text-sm-medium"
    :style="{
      color: `var(--pranele-status-${colour})`,
      background: `var(--pranele-status-${colour}-soft)`,
    }"
  >
    <span
      v-if="icon"
      :class="icon"
      class="size-3.5 shrink-0"
      aria-hidden="true"
    />
    <span class="truncate">{{ __(label) }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { statusHue } from './status'

const props = defineProps({
  label: { type: String, required: true },
  status: { type: String, default: '' },
  hue: { type: String, default: '' },
  icon: { type: String, default: '' },
  doctype: { type: String, default: '' },
  type: { type: String, default: '' },
})
const colour = computed(
  () => props.hue || statusHue(props.status || props.label, props),
)
</script>
