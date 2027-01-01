<!-- One booking request: what was asked, what the supplier said, what to do. -->
<template>
  <div class="flex flex-col gap-4">
    <BookingStatus :booking="booking" />
    <div class="flex flex-wrap gap-2">
      <SendMenu
        :label="open ? __('Send to supplier') : __('Send')"
        :variant="open ? 'solid' : 'subtle'"
        :loading="sending"
        :email="open && canEmail ? () => $emit('send') : null"
        :whatsapp="open && supplier?.whatsapp && link ? () => chat : null"
        :link="link"
      />
      <a
        v-if="open && telLink(supplier?.phone)"
        class="call flex h-7 items-center gap-2 rounded-4 border px-2 text-base text-ink-gray-8"
        :href="telLink(supplier.phone)"
      >
        <span class="lucide-phone size-4" aria-hidden="true" />
        {{ __('Call') }}
      </a>
    </div>
    <dl class="flex flex-col gap-3 text-base">
      <div>
        <dt class="text-sm text-ink-gray-6">{{ __('Supplier') }}</dt>
        <dd>
          <RouterLink
            class="supplier"
            :to="{ name: 'Supplier', params: { name: booking.supplier } }"
          >
            {{ booking.supplier_name }}
          </RouterLink>
        </dd>
      </div>
      <div v-for="[label, value] in fields" :key="label">
        <dt class="text-sm text-ink-gray-6">{{ label }}</dt>
        <dd class="whitespace-pre-line break-words text-ink-gray-9">
          {{ value }}
        </dd>
      </div>
    </dl>
    <Button
      v-if="toTrip"
      class="self-start"
      variant="ghost"
      iconLeft="lucide-map"
      :label="__('Open trip')"
      :route="toTrip"
    />
    <Button
      class="self-start"
      variant="ghost"
      iconLeft="lucide-external-link"
      :label="__('Open the full request')"
      :route="{ name: 'Booking Request', params: { name: booking.name } }"
    />
  </div>
</template>

<script setup>
import { formatDate } from '@/utils'
import { Button, dayjs } from 'frappe-ui'
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import SendMenu from '../../SendMenu.vue'
import BookingStatus from './BookingStatus.vue'
import { telLink, whatsappLink } from './bookings'
import { loadBooking } from './useBookings'

const props = defineProps({
  booking: { type: Object, required: true },
  supplier: { type: Object, default: null },
  sending: { type: Boolean, default: false },
  toTrip: { type: Object, default: null }, // its route, away from the trip
})
defineEmits(['send'])

const open = computed(() => props.booking.status === 'Requested')

const day = (date) => date && dayjs(date).format('D MMM YYYY')
const time = (date) => date && formatDate(date, 'D MMM, h:mm a')
const fields = computed(() => {
  const { booking } = props
  return [
    [__('What is booked'), __(booking.service_type)],
    [__('From'), day(booking.date_from)],
    [__('To'), day(booking.date_to)],
    [__('How many'), booking.quantity],
    [__('Details'), booking.details],
    [__('Confirmation number'), booking.confirmation_number],
    [__('Supplier’s notes'), booking.reply_notes],
    [__('Requested on'), time(booking.requested_on)],
    [__('Reply by'), time(booking.reply_by)],
    [__('Replied on'), time(booking.replied_on)],
  ].filter(([, value]) => value)
})

// loaded ahead of the click: a browser only lets a click itself copy or open
const link = ref('')
watch(
  () => props.booking.name,
  async (name) => {
    link.value = ''
    try {
      const { reply_link } = await loadBooking(name)
      if (name === props.booking.name) link.value = reply_link || ''
    } catch (error) {
      console.error('The reply link failed to load', error)
    }
  },
  { immediate: true },
)

const chat = computed(() =>
  whatsappLink({ ...props.booking, reply_link: link.value }, props.supplier),
)
// not known to lack an address: the server then finds another way to ask
const canEmail = computed(() => !props.supplier || props.supplier.email)
</script>

<style scoped>
.supplier {
  color: var(--pranele-accent-text);
}
.call:hover {
  background: var(--pranele-surface-hover);
}
</style>
