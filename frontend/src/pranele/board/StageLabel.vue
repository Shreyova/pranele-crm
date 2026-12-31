<template>
  <span class="inline-flex min-w-0 items-center gap-1.5 align-middle">
    <span
      :class="stage.icon"
      class="size-4 shrink-0"
      :style="{ color: `var(--pranele-status-${stage.hue})` }"
      aria-hidden="true"
    />
    <span class="truncate">{{ __(stage.label) }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { stageOf } from './board'

const props = defineProps({ name: { type: String, required: true } })
const stage = computed(() => stageOf(props.name))
</script>
