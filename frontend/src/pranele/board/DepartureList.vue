<template>
  <div class="flex flex-col gap-5">
    <section v-for="week in weeks" :key="week.key">
      <h2 class="mb-2 text-base-medium text-ink-gray-9">
        {{ weekLabel(week) }}
      </h2>
      <ul class="list overflow-hidden rounded-6 bg-surface-base">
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
              {{ dates(trip) }}
            </span>
            <span class="flex-[0_1_70px] text-sm text-ink-gray-7">
              {{
                trip.adults === 1
                  ? __('1 adult')
                  : __('{0} adults', [trip.adults])
              }}
            </span>
            <span
              class="flex flex-[2_1_260px] flex-wrap items-center gap-1.5 text-sm text-ink-gray-7"
            >
              {{
                __('Bookings {0}/{1}', [
                  trip.bookings.confirmed,
                  trip.bookings.total,
                ])
              }}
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
    </section>
  </div>
</template>

<script setup>
import { Badge, dayjs } from 'frappe-ui'
import { computed } from 'vue'
import { departureWeeks } from './board'

const props = defineProps({
  cards: { type: Array, required: true },
  linkTo: { type: Function, required: true },
  today: { type: String, required: true },
})
const weeks = computed(() => departureWeeks(props.cards, props.today))

const day = (date) => dayjs(date).format('D MMM')
const dates = ({ travel_from, travel_to }) =>
  [travel_from, travel_to].filter(Boolean).map(day).join(' – ')

function weekLabel({ kind, key }) {
  if (kind === 'earlier') return __('Left earlier')
  if (kind === 'this') return __('This week')
  if (kind === 'next') return __('Next week')
  if (kind === 'none') return __('No travel dates')
  return `${day(key)} – ${day(dayjs(key).add(6, 'day'))}`
}
</script>

<style scoped>
.list {
  box-shadow: var(--pranele-shadow-card);
}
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
