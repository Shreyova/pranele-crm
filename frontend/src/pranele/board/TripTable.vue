<template>
  <div class="overflow-x-auto">
    <table
      class="w-full min-w-[900px] border-collapse text-left text-base text-ink-gray-8"
    >
      <thead>
        <tr class="border-b">
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            class="px-2 py-2 text-sm font-medium text-ink-gray-6"
            :class="{ 'text-right': column.number }"
            :aria-sort="
              sort.by !== column.key
                ? undefined
                : sort.descending
                  ? 'descending'
                  : 'ascending'
            "
          >
            <button
              type="button"
              class="head inline-flex items-center gap-1 rounded-2"
              @click="sortBy(column)"
            >
              {{ column.label }}
              <span
                v-if="sort.by === column.key"
                class="size-3.5"
                :class="
                  sort.descending ? 'lucide-arrow-down' : 'lucide-arrow-up'
                "
                aria-hidden="true"
              />
            </button>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in rows.slice(0, shown)" :key="item.key" class="row">
          <td class="max-w-60 truncate px-2 py-2">
            <RouterLink :to="linkTo(item)" class="open text-ink-gray-9">
              {{ item.title }}
            </RouterLink>
          </td>
          <td class="px-2 py-2"><StageLabel :name="item.stage" /></td>
          <td class="max-w-48 truncate px-2 py-2">{{ item.destination }}</td>
          <td class="whitespace-nowrap px-2 py-2">
            {{ date(item.travel_from) }}
          </td>
          <td class="whitespace-nowrap px-2 py-2">
            {{ date(item.travel_to) }}
          </td>
          <td class="px-2 py-2 text-right tabular-nums">
            {{ item.adults || '' }}
          </td>
          <td class="px-2 py-2 text-right tabular-nums">
            {{ money(item.budget) }}
          </td>
          <td class="px-2 py-2 text-right tabular-nums">
            {{ money(item.quote) }}
          </td>
          <td v-if="showOwner" class="whitespace-nowrap px-2 py-2">
            {{ ownerName(item.owner) }}
          </td>
          <td class="whitespace-nowrap px-2 py-2 text-ink-gray-6">
            {{ timeAgo(item.modified) }}
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="rows.length > shown" class="p-3">
      <Button :label="__('Show more')" @click="shown += PAGE" />
    </div>
  </div>
</template>

<script setup>
import { usersStore } from '@/stores/users'
import { timeAgo } from '@/utils'
import { Button, dayjs } from 'frappe-ui'
import { computed, ref } from 'vue'
import { shortMoney } from '../today/today'
import StageLabel from './StageLabel.vue'
import { sortCards } from './board'

const PAGE = 100

const props = defineProps({
  cards: { type: Array, required: true },
  linkTo: { type: Function, required: true },
  showOwner: { type: Boolean, default: false },
})

const { getUser } = usersStore()
const ownerName = (user) => (user ? getUser(user).full_name : '')

const columns = computed(() =>
  [
    { key: 'title', label: __('Name') },
    { key: 'stage', label: __('Stage') },
    { key: 'destination', label: __('Destination') },
    { key: 'travel_from', label: __('Travel from') },
    { key: 'travel_to', label: __('Travel to') },
    { key: 'adults', label: __('Adults'), number: true },
    { key: 'budget', label: __('Budget'), number: true },
    { key: 'quote', label: __('Quote'), number: true },
    { key: 'owner', label: __('Advisor') },
    { key: 'modified', label: __('Updated'), latestFirst: true },
  ].filter((column) => column.key !== 'owner' || props.showOwner),
)

const shown = ref(PAGE)
const sort = ref({ by: 'modified', descending: true })
function sortBy({ key, number, latestFirst }) {
  sort.value =
    sort.value.by === key
      ? { by: key, descending: !sort.value.descending }
      : { by: key, descending: Boolean(number || latestFirst) }
}
const rows = computed(() =>
  sort.value.by === 'owner'
    ? sortCards(props.cards, sort.value, (item) => ownerName(item.owner))
    : sortCards(props.cards, sort.value),
)

const currency = window.sysdefaults?.currency || 'INR'
const money = (value) => (value ? shortMoney(value, currency) : '')
const date = (value) => (value ? dayjs(value).format('D MMM YYYY') : '')
</script>

<style scoped>
.row {
  position: relative;
  height: var(--pranele-size-row);
}
.row + .row {
  border-top: 1px solid var(--pranele-border);
}
.row:hover {
  background: var(--pranele-surface-hover);
}
.open::after {
  content: '';
  position: absolute;
  inset: 0;
}
.open:focus-visible {
  outline: none;
}
.open:focus-visible::after {
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
.head:focus-visible {
  outline: 2px solid var(--pranele-focus);
}
</style>
