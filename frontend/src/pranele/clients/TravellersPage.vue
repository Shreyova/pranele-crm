<!-- Everyone clients travel with, to see whose ID runs out. -->
<template>
  <ListFrame
    v-model:search="search"
    :title="__('Travellers')"
    :searchLabel="__('Search traveller or client')"
    :card="card"
    :total="all.length"
    :shown="rows.length"
    :empty="__('No travellers added yet.')"
    @clear="clear"
  >
    <template v-if="seesIds" #filters>
      <Button
        :variant="expiring ? 'solid' : 'subtle'"
        :label="__('ID expiring')"
        :aria-pressed="expiring"
        @click="expiring = !expiring"
      />
    </template>
    <ListTable :columns="columns" :rows="rows">
      <template #default="{ row }">
        <td>
          <RouterLink
            class="whole"
            :to="{
              name: 'Contact',
              params: { contactId: row.parent },
              hash: '#travellers',
            }"
          >
            {{ row.traveller_name }}
          </RouterLink>
        </td>
        <td>{{ row.relation ? __(row.relation) : '' }}</td>
        <td>{{ row.client }}</td>
        <template v-if="seesIds">
          <td>{{ row.id_type ? __(row.id_type) : '' }}</td>
          <td class="tabular-nums">{{ masked(row.id_number) }}</td>
          <td>
            {{ row.id_expiry ? dayjs(row.id_expiry).format('D MMM YYYY') : '' }}
            <ExpiryChip :state="state(row)" />
          </td>
        </template>
      </template>
    </ListTable>
  </ListFrame>
</template>

<script setup>
import { usersStore } from '@/stores/users'
import { Button, dayjs } from 'frappe-ui'
import { computed, ref } from 'vue'
import { masked } from '../suppliers/suppliers'
import { systemNow } from '../today/today'
import { useCard } from '../today/useToday'
import ExpiryChip from './ExpiryChip.vue'
import ListFrame from './ListFrame.vue'
import ListTable from './ListTable.vue'
import { expiryOf } from './clients'
import { loadTravellers } from './useClients'

// the server gives ID details to agency owners only
const seesIds = usersStore().isManager()
const today = systemNow().format('YYYY-MM-DD')

const card = useCard(loadTravellers)
const all = computed(() => card.data?.travellers || [])
const state = (row) => expiryOf(row.id_expiry, today, card.data?.days)

const search = ref('')
const expiring = ref(false)
function clear() {
  search.value = ''
  expiring.value = false
}
const rows = computed(() => {
  const words = search.value.trim().toLowerCase()
  return all.value.filter(
    (row) =>
      (!expiring.value || state(row)) &&
      `${row.traveller_name}\n${row.client}`.toLowerCase().includes(words),
  )
})

const columns = [
  __('Traveller name'),
  __('Relation'),
  __('Client'),
  ...(seesIds ? [__('ID type'), __('ID number'), __('ID expiry')] : []),
]
</script>
