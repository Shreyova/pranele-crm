<template>
  <div class="flex flex-col gap-4 pt-3">
    <TripCardBox
      v-for="week in weeks"
      :key="week.key"
      :title="weekLabel(week)"
      :hue="HUES[week.kind]"
      flush
    >
      <template #actions>
        <span class="text-sm text-ink-gray-7">
          {{
            week.trips.length === 1
              ? __('1 trip')
              : __('{0} trips', [week.trips.length])
          }}
        </span>
      </template>
      <ul class="overflow-hidden rounded-b-6">
        <li v-for="trip in week.trips" :key="trip.key">
          <RouterLink
            :to="linkTo(trip)"
            class="row flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5"
          >
            <span class="min-w-0 flex-[2_1_180px]">
              <span class="block truncate text-base text-ink-gray-9">
                {{ trip.title }}
              </span>
              <span class="block truncate text-sm text-ink-gray-6">
                {{ trip.destination }}
              </span>
            </span>
            <span class="flex-[1_1_130px] text-sm text-ink-gray-7">
              {{ dateRange(trip.travel_from, trip.travel_to) }}
            </span>
            <span class="flex-[0_1_140px] text-sm text-ink-gray-7">
              {{ partySize(trip) }}
            </span>
            <span
              class="flex flex-[2_1_260px] flex-wrap items-center gap-1.5 text-sm text-ink-gray-7"
            >
              <Badge
                :theme="bookingsTheme(trip.bookings)"
                :label="
                  __('Bookings {0}/{1}', [
                    trip.bookings.confirmed,
                    trip.bookings.total,
                  ])
                "
              />
              <Badge
                v-if="trip.bookings.late"
                theme="red"
                :label="__('Supplier late')"
              />
              <Badge
                v-if="trip.itinerary"
                :theme="trip.itinerary === 'Approved' ? 'green' : 'amber'"
                :label="__(trip.itinerary)"
              />
            </span>
          </RouterLink>
        </li>
      </ul>
    </TripCardBox>
  </div>
</template>

<script setup>
import { Badge, dayjs } from 'frappe-ui'
import { computed } from 'vue'
import { dateRange } from '../trip/trip'
import TripCardBox from '../trip/TripCardBox.vue'
import { departureWeeks, partySize } from './board'

const props = defineProps({
  cards: { type: Array, required: true },
  linkTo: { type: Function, required: true },
  today: { type: String, required: true },
})
const weeks = computed(() => departureWeeks(props.cards, props.today))

const day = (date) => dayjs(date).format('D MMM')
// the sooner they leave, the warmer
const HUES = {
  earlier: 'gray',
  this: 'orange',
  next: 'amber',
  later: 'blue',
  none: 'gray',
}
const bookingsTheme = ({ confirmed, total }) => {
  if (!total) return 'gray'
  return confirmed === total ? 'green' : 'amber'
}

function weekLabel({ kind, key }) {
  if (kind === 'earlier') return __('Left earlier')
  if (kind === 'this') return __('This week')
  if (kind === 'next') return __('Next week')
  if (kind === 'none') return __('No travel dates')
  return `${day(key)} – ${day(dayjs(key).add(6, 'day'))}`
}
</script>

<style scoped>
li + li {
  border-top: 1px solid var(--pranele-border);
}
.row:hover {
  background: var(--pranele-surface-hover);
}
.row:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
</style>
