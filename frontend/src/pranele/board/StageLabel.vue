<template>
  <StatusChip :label="stage.label" :hue="stage.hue" :icon="stage.icon" />
</template>

<script setup>
import { computed } from 'vue'
import StatusChip from '../StatusChip.vue'
import { stageOf } from './board'

const props = defineProps({ name: { type: String, required: true } })
const stage = computed(() => stageOf(props.name))
</script>
