<!--
  Open booking requests as a table, or as stacked rows on a phone. Up and Down
  go from one to the next; Enter opens the one in focus.
-->
<template>
  <div
    class="min-w-0 flex-1"
    :class="{ 'overflow-x-auto': wide }"
    @keydown.down.prevent="move(1)"
    @keydown.up.prevent="move(-1)"
  >
    <table
      v-if="wide"
      ref="list"
      class="w-full min-w-[980px] text-left text-base text-ink-gray-8"
    >
      <thead class="text-sm text-ink-gray-6">
        <tr>
          <th v-for="label in columns" :key="label" scope="col">{{ label }}</th>
        </tr>
      </thead>
      <tbody
        v-for="row in rows"
        :key="row.name"
        class="row"
        :class="{ picked: picked === row.name }"
        @click="$emit('pick', row.name)"
      >
        <tr>
          <td>
            <span class="flex items-center gap-2">
              <BookingStatus :booking="row" iconOnly />
              <button
                type="button"
                class="pick max-w-52 truncate text-left text-base-medium text-ink-gray-9"
                :aria-pressed="picked === row.name"
              >
                {{ row.supplier_name }}
              </button>
            </span>
          </td>
          <td>{{ __(row.service_type) }}</td>
          <td class="whitespace-nowrap">{{ bookingDates(row) }}</td>
          <td class="tabular-nums">{{ row.quantity || 1 }}</td>
          <td class="max-w-56 truncate">{{ tripOf(row) }}</td>
          <td class="whitespace-nowrap" :class="{ late: isLate(row) }">
            {{ time(row.reply_by) }}
          </td>
          <td class="whitespace-nowrap">{{ time(row.requested_on) }}</td>
          <td v-if="showOwner">
            <UserAvatar
              v-if="row.deal_owner"
              size="sm"
              :user="row.deal_owner"
              :title="getUser(row.deal_owner).full_name"
            />
          </td>
        </tr>
        <tr v-if="isLate(row)">
          <td :colspan="columns.length" class="note">
            <LateNote :booking="row" :phone="suppliers[row.supplier]?.phone" />
          </td>
        </tr>
      </tbody>
    </table>
    <ul v-else ref="list" class="flex flex-col">
      <li
        v-for="row in rows"
        :key="row.name"
        class="row py-2.5 text-base text-ink-gray-8"
        @click="$emit('pick', row.name)"
      >
        <span class="flex items-center gap-2">
          <BookingStatus :booking="row" iconOnly />
          <button
            type="button"
            class="pick min-w-0 truncate text-left text-base-medium text-ink-gray-9"
            :aria-pressed="picked === row.name"
          >
            {{ row.supplier_name }}
          </button>
          <span class="ml-auto shrink-0">{{ __(row.service_type) }}</span>
        </span>
        <span class="mt-1 flex justify-between gap-2 pl-6 text-sm">
          <span>{{ bookingDates(row) }}</span>
          <span v-if="row.reply_by" :class="{ late: isLate(row) }">
            {{ __('Reply by {0}', [time(row.reply_by)]) }}
          </span>
        </span>
        <LateNote
          v-if="isLate(row)"
          class="mt-1 pl-6"
          :booking="row"
          :phone="suppliers[row.supplier]?.phone"
        />
      </li>
    </ul>
  </div>
</template>

<script setup>
import UserAvatar from '@/components/UserAvatar.vue'
import { usersStore } from '@/stores/users'
import { formatDate } from '@/utils'
import { useMediaQuery } from '@vueuse/core'
import { computed, useTemplateRef } from 'vue'
import BookingStatus from './BookingStatus.vue'
import LateNote from './LateNote.vue'
import { bookingDates, isLate } from './bookings'

const props = defineProps({
  rows: { type: Array, required: true },
  suppliers: { type: Object, required: true },
  picked: { type: String, default: '' },
  showOwner: { type: Boolean, default: false },
})
const emit = defineEmits(['pick'])

const { getUser } = usersStore()
const wide = useMediaQuery('(min-width: 768px)')
const time = (date) => (date ? formatDate(date, 'D MMM, h:mm a') : '')
const tripOf = (row) =>
  [row.client, row.destination].filter(Boolean).join(' · ')
const columns = computed(() => [
  __('Supplier name'),
  __('What is booked'),
  __('From – to'),
  __('How many'),
  __('Trip'),
  __('Reply by'),
  __('Requested on'),
  ...(props.showOwner ? [__('Advisor')] : []),
])

const list = useTemplateRef('list')
function move(step) {
  const buttons = [...list.value.querySelectorAll('.pick')]
  const at = buttons.findIndex((button) => button === document.activeElement)
  const next = buttons[Math.min(Math.max(at + step, 0), buttons.length - 1)]
  next?.focus()
  // with a request open beside the list, the panel follows
  const row = props.rows[buttons.indexOf(next)]
  if (props.picked && row) emit('pick', row.name)
}
</script>

<style scoped>
th {
  padding: 8px;
  font-weight: 500;
}
td {
  height: var(--pranele-size-row);
  padding: 0 8px;
}
.note {
  height: auto;
  padding: 0 8px 10px 32px;
}
.row {
  border-top: 1px solid var(--pranele-border);
  cursor: pointer;
}
.row:hover {
  background: var(--pranele-surface-hover);
}
.row.picked {
  background: var(--pranele-section-soft, var(--pranele-accent-soft));
  box-shadow: inset 3px 0 0 var(--pranele-section, var(--pranele-accent));
}
.late {
  color: var(--pranele-status-red);
}
.row:has(.pick:focus-visible) {
  outline: 2px solid var(--pranele-focus);
  outline-offset: -2px;
}
.pick:focus-visible {
  outline: none;
}
</style>
