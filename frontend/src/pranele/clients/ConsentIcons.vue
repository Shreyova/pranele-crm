<!-- What a client agreed to: getting messages, and us keeping their ID details. -->
<template>
  <span class="inline-flex items-center gap-2">
    <span
      v-for="{ icon, on, label } in consents"
      :key="icon"
      class="size-4"
      :class="[icon, on ? 'on' : 'off']"
      role="img"
      :aria-label="label"
      :title="label"
    />
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ client: { type: Object, required: true } })
const consents = computed(() => [
  {
    icon: 'lucide-message-circle',
    on: props.client.consent_messages,
    label: props.client.consent_messages
      ? __('Agrees to get messages')
      : __('No consent for messages'),
  },
  {
    icon: 'lucide-id-card',
    on: props.client.consent_id,
    label: props.client.consent_id
      ? __('Agrees to us keeping ID details')
      : __('No consent for ID details'),
  },
])
</script>

<style scoped>
.on {
  color: var(--pranele-status-green);
}
.off {
  color: var(--pranele-border-strong);
}
</style>
