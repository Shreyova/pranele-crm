<!-- The prices asked for one trip request, on its Plan & price tab. -->
<template>
  <TripCardBox :title="__('Price requests')" hue="teal">
    <template #actions>
      <Button
        size="sm"
        iconLeft="lucide-plus"
        :label="__('Ask suppliers')"
        @click="ask"
      />
    </template>
    <CardList :card="card" :empty="__('No price requests yet')">
      <li v-for="row in card.data" :key="row.name">
        <button
          type="button"
          class="entry flex w-full flex-wrap items-center gap-x-4 gap-y-1 rounded-4 py-2 text-left text-base text-ink-gray-8"
          @click="open = row.name"
        >
          <span class="min-w-40 flex-1 text-ink-gray-9">
            {{ titleOf(row) }}
          </span>
          <span v-if="row.chosen_price" class="tabular-nums">
            {{ money(row.chosen_price) }}
          </span>
          <RequestStatus :status="row.status" />
        </button>
      </li>
    </CardList>
  </TripCardBox>
  <RequestSheet
    v-if="asking"
    :start="asking"
    @close="asking = null"
    @saved="onSaved"
  />
  <RequestPanel
    v-if="open"
    :key="open"
    :name="open"
    :quoteOffer="quoteOffer"
    :quoted="quoted"
    @changed="card.reload()"
    @close="close"
  />
</template>

<script setup>
import { Button } from 'frappe-ui'
import { ref } from 'vue'
import { withDealDetails } from '../dealDefaults'
import { useCard } from '../today/useToday'
import CardList from '../trip/messages/CardList.vue'
import TripCardBox from '../trip/TripCardBox.vue'
import RequestPanel from './RequestPanel.vue'
import RequestSheet from './RequestSheet.vue'
import RequestStatus from './RequestStatus.vue'
import { titleOf } from './prices'
import { loadTripRequests } from './usePrices'

const props = defineProps({
  deal: { type: String, required: true },
  money: { type: Function, required: true },
  quoteOffer: { type: Function, default: null },
  quoted: { type: Array, default: () => [] },
})
const card = useCard(() => loadTripRequests(props.deal))

const asking = ref(null) // what the new request starts with
async function ask() {
  asking.value = await withDealDetails('Price Request', { deal: props.deal })
}
// the saved draft opens beside the trip, ready to send
const open = ref('')
function onSaved(name) {
  asking.value = null
  open.value = name
  card.reload()
}
function close() {
  open.value = ''
  card.reload()
}
</script>

<style scoped>
.entry:hover {
  background: var(--pranele-surface-hover);
}
.entry:focus-visible {
  outline: 2px solid var(--pranele-focus);
}
</style>
