<!-- What to do about a request that got no reply in time. -->
<template>
  <p class="text-sm text-ink-gray-6">
    {{
      __('No reply by {0}. Please call the supplier.', [
        formatDate(booking.reply_by, 'D MMM, h:mm a'),
      ])
    }}
    <a v-if="telLink(phone)" class="call" :href="telLink(phone)" @click.stop>
      {{ __('Call') }}
      <span class="sr-only">{{ booking.supplier_name }}</span>
    </a>
  </p>
</template>

<script setup>
import { formatDate } from '@/utils'
import { telLink } from './bookings'

defineProps({
  booking: { type: Object, required: true },
  phone: { type: String, default: '' },
})
</script>

<style scoped>
p {
  position: relative;
}
.call {
  text-decoration: underline;
  color: var(--pranele-accent-text);
}
</style>
