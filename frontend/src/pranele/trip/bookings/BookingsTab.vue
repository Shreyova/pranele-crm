<!-- What suppliers were asked to hold for the trip, and what they answered. -->
<template>
  <div
    v-if="card.error && !card.data"
    role="alert"
    class="failure flex items-center gap-2 rounded-4 px-3 py-2 text-base"
  >
    {{ __('Could not load the bookings.') }}
    <Button size="sm" :label="__('Retry')" @click="card.reload()" />
  </div>
  <div v-else-if="!card.data" class="flex flex-col gap-2">
    <Skeleton class="h-8 w-64 rounded-4" />
    <Skeleton v-for="i in 4" :key="i" class="h-12 w-full rounded-4" />
  </div>

  <div
    v-else-if="!bookings.length"
    class="flex flex-col items-center gap-2 py-20 text-base text-ink-gray-7"
  >
    <span class="lucide-calendar-check size-6" aria-hidden="true" />
    <p class="text-base-medium text-ink-gray-9">
      {{ __('No bookings requested yet.') }}
    </p>
    <p>{{ __('Rooms, cars, guides or people.') }}</p>
    <Button
      class="mt-2"
      variant="solid"
      :label="__('Request booking')"
      @click="asking = true"
    />
  </div>

  <div v-else class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center gap-2">
      <h2 class="mr-2 text-xl-semibold text-ink-gray-9">
        {{
          __('Bookings confirmed: {0} of {1}', [totals.confirmed, totals.total])
        }}
      </h2>
      <span
        v-for="chip in chips"
        :key="chip.hue"
        class="rounded-full px-2.5 py-0.5 text-sm"
        :style="{
          color: `var(--pranele-status-${chip.hue})`,
          background: `var(--pranele-status-${chip.hue}-soft)`,
        }"
      >
        {{ chip.label }}
      </span>
      <Button
        class="ml-auto"
        variant="solid"
        iconLeft="lucide-plus"
        :label="__('Request booking')"
        @click="asking = true"
      />
    </div>

    <div
      v-if="late.length"
      class="late-note flex flex-wrap items-center gap-x-2 gap-y-1 rounded-4 px-3 py-2 text-base"
    >
      <span class="lucide-clock-alert size-4" aria-hidden="true" />
      <span>
        {{
          __('No reply by {0}. Please call the supplier.', [
            time(late[0].reply_by),
          ])
        }}
      </span>
      <template v-for="booking in late.slice(0, 3)" :key="booking.name">
        <a
          v-if="telLink(supplierOf(booking)?.phone)"
          class="underline"
          :href="telLink(supplierOf(booking).phone)"
        >
          {{ booking.supplier_name }}
        </a>
        <span v-else>{{ booking.supplier_name }}</span>
      </template>
      <span v-if="late.length > 1">
        {{ __('+{0} more', [late.length - 1]) }}
      </span>
    </div>

    <div class="flex items-start gap-4">
      <ul class="rows min-w-0 flex-1 rounded-6 bg-surface-elevation-1">
        <li v-for="booking in bookings" :key="booking.name">
          <button
            type="button"
            class="row flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-left text-base text-ink-gray-8"
            :class="{ picked: picked === booking.name }"
            :aria-pressed="picked === booking.name"
            @click="picked = picked === booking.name ? '' : booking.name"
          >
            <BookingStatus :booking="booking" iconOnly />
            <span class="w-16 shrink-0">{{ __(booking.service_type) }}</span>
            <span
              class="min-w-32 flex-1 truncate text-base-medium text-ink-gray-9"
            >
              {{ booking.supplier_name }}
            </span>
            <span class="shrink-0 sm:w-32">{{ bookingDates(booking) }}</span>
            <span class="w-10 shrink-0 tabular-nums">
              ×{{ booking.quantity || 1 }}
            </span>
            <span class="answer shrink-0 text-sm sm:w-44 sm:text-right">
              <Badge
                v-if="isLate(booking)"
                theme="red"
                variant="subtle"
                :label="__('Late')"
              />
              <template v-else-if="booking.status === 'Requested'">
                {{ __('Reply by {0}', [time(booking.reply_by)]) }}
              </template>
              <template v-else-if="booking.status === 'Confirmed'">
                {{ booking.confirmation_number }}
              </template>
              <template v-else>{{ __('Declined') }}</template>
            </span>
          </button>
        </li>
      </ul>

      <aside
        v-if="shown && wide"
        class="panel sticky top-0 shrink-0 rounded-6 bg-surface-elevation-1 p-4"
        :aria-label="__('Booking request')"
        @keydown.esc="picked = ''"
      >
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-base-medium text-ink-gray-9">
            {{ __('Booking request') }}
          </h2>
          <Button
            variant="ghost"
            icon="lucide-x"
            :aria-label="__('Close')"
            @click="picked = ''"
          />
        </div>
        <BookingDetails v-bind="details" @send="send" />
      </aside>
    </div>
  </div>

  <Sheet
    v-if="shown && !wide"
    :title="__('Booking request')"
    @close="picked = ''"
  >
    <BookingDetails v-bind="details" @send="send" />
  </Sheet>
  <RequestSheet
    v-if="asking"
    :trip="trip"
    @close="asking = false"
    @sent="onSent"
  />
</template>

<script setup>
import { formatDate } from '@/utils'
import { useEventListener, useMediaQuery } from '@vueuse/core'
import { Badge, Button, Skeleton } from 'frappe-ui'
import { computed, ref } from 'vue'
import { serverMessage } from '../../enquiry/enquiry'
import Sheet from '../../Sheet.vue'
import { notify } from '../notify'
import BookingDetails from './BookingDetails.vue'
import BookingStatus from './BookingStatus.vue'
import RequestSheet from './RequestSheet.vue'
import { bookingDates, bookingTotals, isLate, telLink } from './bookings'
import { sendBooking } from './useBookings'

const props = defineProps({
  trip: { type: Object, required: true },
  card: { type: Object, required: true },
})

const wide = useMediaQuery('(min-width: 1200px)')
const time = (date) => formatDate(date, 'D MMM, h:mm a')

const bookings = computed(() => props.card.data?.bookings || [])
const supplierOf = (booking) => props.card.data.suppliers[booking.supplier]
const late = computed(() => bookings.value.filter(isLate))
const totals = computed(() => bookingTotals(bookings.value))
const chips = computed(() =>
  [
    ['waiting', 'amber', __('Waiting for reply: {0}', [totals.value.waiting])],
    ['late', 'red', __('Late reply: {0}', [totals.value.late])],
    ['declined', 'pink', __('Declined: {0}', [totals.value.declined])],
  ]
    .filter(([key]) => totals.value[key])
    .map(([, hue, label]) => ({ hue, label })),
)

const picked = ref('')
const shown = computed(() =>
  bookings.value.find((booking) => booking.name === picked.value),
)
const details = computed(() => ({
  booking: shown.value,
  supplier: supplierOf(shown.value),
  sending: sending.value,
}))

// suppliers answer on their own page, so look again when the person comes back
useEventListener(document, 'visibilitychange', () => {
  if (document.visibilityState === 'visible') props.card.reload()
})

const asking = ref(false)
function onSent(sent) {
  asking.value = false
  tell(sent)
  props.card.reload()
}

const sending = ref(false)
async function send() {
  sending.value = true
  try {
    tell(await sendBooking(shown.value.name))
  } catch (error) {
    notify.error(serverMessage(error, __('The request could not be sent.')))
    props.card.reload()
  } finally {
    sending.value = false
  }
}

function tell(sent) {
  if (sent.emailed) {
    notify.success(__('Booking request emailed to {0}', [sent.supplier_name]))
  } else if (sent.whatsapp_link) {
    // blocked by some browsers this long after the click; the panel has a button
    window.open(sent.whatsapp_link, '_blank', 'noopener')
    notify.success(__('Opened WhatsApp for {0}', [sent.supplier_name]))
  } else {
    notify.warning(
      __(
        '{0} has no email or WhatsApp. Open the request and copy its reply link.',
        [sent.supplier_name],
      ),
    )
  }
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
.late-note {
  color: var(--pranele-status-amber);
  background: var(--pranele-status-amber-soft);
}
.rows,
.panel {
  box-shadow: var(--pranele-shadow-card);
}
.panel {
  width: 320px;
}
.rows {
  overflow: hidden;
}
li + li {
  border-top: 1px solid var(--pranele-border);
}
.row {
  min-height: var(--pranele-size-row);
}
.row:hover {
  background: var(--pranele-surface-hover);
}
.row.picked {
  background: var(--pranele-accent-soft);
}
.row:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
</style>
