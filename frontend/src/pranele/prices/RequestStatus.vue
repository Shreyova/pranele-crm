<template>
  <StatusChip :label="status" :hue="look.hue" :icon="look.icon" />
</template>

<script setup>
import { computed } from 'vue'
import StatusChip from '../StatusChip.vue'
import { STATUSES } from './prices'

const props = defineProps({ status: { type: String, required: true } })
const look = computed(() => STATUSES[props.status] || STATUSES.Draft)
</script>
