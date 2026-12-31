<!-- The prices asked for one trip request, on its Plan & price tab. -->
<template>
  <TripCardBox :title="__('Price requests')">
    <template #actions>
      <Button
        size="sm"
        iconLeft="lucide-plus"
        :label="__('Ask suppliers')"
        @click="
          router.push({ name: 'Price Requests', query: { new: 1, deal } })
        "
      />
    </template>
    <CardList :card="card" :empty="__('No price requests yet')">
      <li v-for="row in card.data" :key="row.name">
        <RouterLink
          class="entry flex flex-wrap items-center gap-x-4 gap-y-1 rounded-4 py-2 text-base text-ink-gray-8"
          :to="{ name: 'Price Request', params: { name: row.name } }"
        >
          <span class="min-w-40 flex-1 text-ink-gray-9">
            {{ titleOf(row) }}
          </span>
          <span v-if="row.chosen_price" class="tabular-nums">
            {{ money(row.chosen_price) }}
          </span>
          <RequestStatus :status="row.status" />
        </RouterLink>
      </li>
    </CardList>
  </TripCardBox>
</template>

<script setup>
import { Button } from 'frappe-ui'
import { useRouter } from 'vue-router'
import { useCard } from '../today/useToday'
import CardList from '../trip/messages/CardList.vue'
import TripCardBox from '../trip/TripCardBox.vue'
import RequestStatus from './RequestStatus.vue'
import { titleOf } from './prices'
import { loadTripRequests } from './usePrices'

const props = defineProps({
  deal: { type: String, required: true },
  money: { type: Function, required: true },
})
const router = useRouter()
const card = useCard(() => loadTripRequests(props.deal))
</script>

<style scoped>
.entry:hover {
  background: var(--pranele-surface-hover);
}
.entry:focus-visible {
  outline: 2px solid var(--pranele-focus);
}
</style>
