<!-- The facts about the quote and the day plan that are only read. -->
<template>
  <dl class="flex flex-col gap-3 text-base">
    <div v-for="row in rows" :key="row.label">
      <dt class="text-sm text-ink-gray-6">{{ row.label }}</dt>
      <dd class="text-ink-gray-9">{{ row.value || '—' }}</dd>
    </div>
    <div v-for="link in links" :key="link.label">
      <dt class="text-sm text-ink-gray-6">{{ link.label }}</dt>
      <dd class="flex items-center gap-1 text-ink-gray-9">
        <span class="min-w-0 truncate" :title="link.url">{{ link.url }}</span>
        <Button
          variant="ghost"
          icon="lucide-copy"
          :aria-label="__('Copy: {0}', [link.label])"
          @click="copyToClipboard(link.url)"
        />
      </dd>
    </div>
  </dl>
</template>

<script setup>
import { copyToClipboard, formatDate } from '@/utils'
import { Button, dayjs } from 'frappe-ui'
import { computed } from 'vue'

const props = defineProps({
  quote: { type: Object, default: null },
  trip: { type: Object, default: null },
})

const rows = computed(() => {
  const { quote, trip } = props
  const sent = quote?.sent_status && [
    __(quote.sent_status),
    quote.sent_on && formatDate(quote.sent_on, 'D MMM, h:mm a'),
  ]
  return [
    quote && {
      label: __('Accepted quote'),
      value:
        quote.status === 'Accepted'
          ? [quote.title || quote.name, __(quote.accepted_option)]
              .filter(Boolean)
              .join(' · ')
          : '',
    },
    quote && {
      label: __('Valid till'),
      value: quote.valid_till && dayjs(quote.valid_till).format('D MMM YYYY'),
    },
    quote && {
      label: __('Sent to client'),
      value: sent ? sent.filter(Boolean).join(' · ') : '',
    },
    trip && { label: __('Itinerary'), value: __(trip.itinerary_status || '') },
  ].filter(Boolean)
})

const links = computed(() =>
  [
    { label: __('Quote link for the client'), url: props.quote?.client_link },
    {
      label: __('Itinerary link for the client'),
      url: props.trip?.client_link,
    },
  ].filter((link) => link.url),
)
</script>
