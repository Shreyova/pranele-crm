<!-- The offers side by side, cheapest first. -->
<template>
  <TripCardBox :title="__('Offers')">
    <template v-if="!closed && waiting.length" #actions>
      <Button
        size="sm"
        iconLeft="lucide-plus"
        :label="__('Add an offer taken by phone')"
        @click="$emit('add')"
      />
    </template>
    <p v-if="!offers.length" class="py-2 text-base text-ink-gray-6">
      {{ __('No offers yet.') }}
    </p>
    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[640px] text-left text-base text-ink-gray-8">
        <thead>
          <tr class="text-sm text-ink-gray-6">
            <th v-for="label in columns" :key="label" scope="col">
              {{ label }}
            </th>
            <th scope="col">
              <span class="sr-only">{{ __('Choice') }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(offer, index) in offers"
            :key="offer.name"
            :class="{ cheapest: index === 0 }"
          >
            <td class="text-ink-gray-9">
              {{ offer.supplier_name || offer.supplier }}
              <span v-if="index === 0">({{ __('cheapest') }})</span>
            </td>
            <td class="tabular-nums">{{ money(offer.price) }}</td>
            <td>
              {{
                offer.valid_till
                  ? formatDate(offer.valid_till, 'D MMM YYYY')
                  : ''
              }}
            </td>
            <td class="whitespace-pre-line">{{ offer.notes }}</td>
            <td>{{ offer.received_via ? __(offer.received_via) : '' }}</td>
            <td class="text-right">
              <Badge
                v-if="offer.status === 'Chosen'"
                theme="green"
                variant="subtle"
                :label="__('Chosen')"
              />
              <span
                v-else-if="offer.status === 'Not chosen'"
                class="text-ink-gray-6"
              >
                {{ __('Not chosen') }}
              </span>
              <Button
                v-else-if="!closed"
                size="sm"
                :label="__('Pick')"
                :aria-label="
                  __('Pick {0}', [offer.supplier_name || offer.supplier])
                "
                @click="$emit('pick', offer)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </TripCardBox>
</template>

<script setup>
import { formatDate } from '@/utils'
import { Badge, Button } from 'frappe-ui'
import TripCardBox from '../trip/TripCardBox.vue'

defineProps({
  offers: { type: Array, required: true },
  waiting: { type: Array, required: true }, // suppliers without an offer
  closed: { type: Boolean, required: true },
  money: { type: Function, required: true },
})
defineEmits(['add', 'pick'])

const columns = [
  __('Supplier'),
  __('Price'),
  __('Valid till'),
  __('Notes'),
  __('Via'),
]
</script>

<style scoped>
th,
td {
  padding: 8px;
  font-weight: 400;
}
tbody tr {
  border-top: 1px solid var(--pranele-border);
}
.cheapest {
  background: var(--pranele-status-green-soft);
}
</style>
