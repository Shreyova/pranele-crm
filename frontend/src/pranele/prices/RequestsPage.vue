<!-- The prices asked from suppliers, newest first. -->
<template>
  <ListFrame
    v-model:search="search"
    :title="__('Price requests')"
    :searchLabel="__('Search place or client')"
    :card="card"
    :total="card.data?.length || 0"
    :shown="rows.length"
    @clear="clear"
  >
    <template #actions>
      <Button
        variant="solid"
        iconLeft="lucide-plus"
        :label="__('New price request')"
        @click="adding = {}"
      />
    </template>
    <template #filters>
      <div
        role="group"
        :aria-label="__('Status')"
        class="flex flex-wrap items-center gap-2"
      >
        <Button
          v-for="value in ['', ...Object.keys(STATUSES)]"
          :key="value"
          :variant="status === value ? 'solid' : 'subtle'"
          :label="value ? __(value) : __('All')"
          :aria-pressed="status === value"
          @click="status = value"
        />
      </div>
    </template>
    <template #empty>
      {{ __('No price requests yet') }}
      <Button
        variant="solid"
        :label="__('New price request')"
        @click="adding = {}"
      />
    </template>
    <ListTable :columns="columns" :rows="rows" :columnWidth="105">
      <template #default="{ row }">
        <td>
          <RouterLink class="whole" :to="linkTo(row.name)">
            {{ __(row.service_type) }}
          </RouterLink>
        </td>
        <td>{{ row.destination }}</td>
        <td>{{ dateRange(row.date_from, row.date_to) }}</td>
        <td class="tabular-nums">
          {{ row.adults || 0 }} / {{ row.children || 0 }}
        </td>
        <td>{{ row.client }}</td>
        <td>
          {{ row.reply_by ? formatDate(row.reply_by, 'D MMM, h:mm a') : '' }}
        </td>
        <td class="tabular-nums">{{ row.suppliers }}</td>
        <td class="tabular-nums">{{ row.offers }}</td>
        <td class="tabular-nums">
          {{ row.chosen_price ? fullMoney(row.chosen_price, currency) : '' }}
        </td>
        <td><RequestStatus :status="row.status" /></td>
      </template>
    </ListTable>
  </ListFrame>
  <RequestSheet
    v-if="adding"
    :start="adding"
    @close="onClose"
    @saved="onSaved"
  />
</template>

<script setup>
import { formatDate } from '@/utils'
import { Button } from 'frappe-ui'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ListFrame from '../clients/ListFrame.vue'
import ListTable from '../clients/ListTable.vue'
import { withDealDetails } from '../dealDefaults'
import { fullMoney } from '../today/today'
import { useCard } from '../today/useToday'
import { dateRange } from '../trip/trip'
import RequestSheet from './RequestSheet.vue'
import RequestStatus from './RequestStatus.vue'
import { STATUSES, filterRequests } from './prices'
import { loadRequests } from './usePrices'

const route = useRoute()
const router = useRouter()
const currency = window.sysdefaults?.currency || 'INR'
const linkTo = (name) => ({ name: 'Price Request', params: { name } })
const columns = [
  __('What is needed'),
  __('Place'),
  __('Dates'),
  __('Adults / children'),
  __('Trip request'),
  __('Reply by'),
  __('Suppliers'),
  __('Offers'),
  __('Chosen price'),
  __('Status'),
]

const card = useCard(loadRequests)
const search = ref('')
const status = ref('')
const rows = computed(() =>
  filterRequests(card.data || [], {
    search: search.value,
    status: status.value,
  }),
)
function clear() {
  search.value = ''
  status.value = ''
}

const adding = ref(null) // what the new request starts with
// ?new=1&deal=<trip request>, as the buttons on a trip open it. It stays in the
// address until the form is gone, because a change of the query loads the page
// again, and then leaves it, so going back doesn't open the form again.
onMounted(async () => {
  const { new: isNew, deal } = route.query
  if (!isNew) return
  adding.value = await withDealDetails('Price Request', deal ? { deal } : {})
})
function onClose() {
  adding.value = null
  if (route.query.new) router.replace({ query: {} })
}
const onSaved = (name) =>
  route.query.new ? router.replace(linkTo(name)) : router.push(linkTo(name))
</script>
