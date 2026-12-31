<!-- Every booking request that waits for a supplier's reply, late ones first. -->
<template>
  <ListFrame
    v-model:search="search"
    :title="
      card.data
        ? __('Bookings to confirm ({0})', [all.length])
        : __('Bookings to confirm')
    "
    :searchLabel="__('Search supplier or client')"
    :noMatch="__('No bookings match')"
    :card="card"
    :total="all.length"
    :shown="rows.length"
    @clear="clear"
  >
    <template #filters>
      <div
        role="group"
        :aria-label="__('Show')"
        class="flex flex-wrap items-center gap-2"
      >
        <Button
          v-for="[value, label] in chips"
          :key="value"
          :variant="show === value ? 'solid' : 'subtle'"
          :label="label"
          :aria-pressed="show === value"
          @click="show = value"
        />
      </div>
      <TabButtons
        v-if="!solo"
        v-model="whose"
        class="sm:ml-auto"
        :options="[
          { label: __('Everyone'), value: 'everyone' },
          { label: __('Me'), value: 'mine' },
        ]"
      />
    </template>
    <template #empty>
      <span class="ok lucide-circle-check size-6" aria-hidden="true" />
      {{ __('All booking requests have a reply.') }}
    </template>
    <OpenBookings
      :rows="rows"
      :suppliers="card.data.suppliers"
      :picked="picked"
      :showOwner="!solo"
      @pick="(name) => (picked = name)"
    />
    <SidePanel v-if="shown" :title="__('Booking request')" @close="picked = ''">
      <BookingDetails
        :booking="shown"
        :supplier="card.data.suppliers[shown.supplier]"
        :sending="sending"
        :toTrip="{ ...tripRoute('Trip', shown.trip), hash: '#bookings' }"
        @send="send(shown.name)"
      />
    </SidePanel>
  </ListFrame>
</template>

<script setup>
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/users'
import { useEventListener } from '@vueuse/core'
import { Button, TabButtons } from 'frappe-ui'
import { computed, ref } from 'vue'
import ListFrame from '../../clients/ListFrame.vue'
import { systemNow, todayDates } from '../../today/today'
import SidePanel from '../SidePanel.vue'
import { tripRoute } from '../trip'
import BookingDetails from './BookingDetails.vue'
import OpenBookings from './OpenBookings.vue'
import { filterOpen, isLate } from './bookings'
import { useOpenBookings } from './useBookings'
import { useSending } from './useSending'

const { user } = sessionStore()
// the server returns the people of one's own agency: alone means Solo
const solo = usersStore().crmUsers.length <= 1

const card = useOpenBookings()
const all = computed(() => card.data?.bookings || [])
// suppliers answer on their own page, so look again when the person comes back
useEventListener(document, 'visibilitychange', () => {
  if (document.visibilityState === 'visible') card.reload()
})

const search = ref('')
const show = ref('')
const whose = ref('everyone')
const chips = computed(() => {
  const late = all.value.filter(isLate).length
  return [
    ['', __('All')],
    ['late', late ? __('Late reply ({0})', [late]) : __('Late reply')],
    ['soon', __('Departing in 7 days')],
  ]
})
const rows = computed(() =>
  filterOpen(
    all.value,
    {
      search: search.value,
      show: show.value,
      owner: whose.value === 'mine' && !solo ? user : '',
    },
    todayDates(systemNow()),
  ),
)
function clear() {
  search.value = ''
  show.value = ''
  whose.value = 'everyone'
}

const picked = ref('')
const shown = computed(() =>
  rows.value.find((row) => row.name === picked.value),
)
const { sending, send } = useSending(() => card.reload())
</script>

<style scoped>
.ok {
  color: var(--pranele-status-green);
}
</style>
