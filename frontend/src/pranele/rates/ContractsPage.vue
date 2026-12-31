<!-- The prices agreed with suppliers for a time; what ends first is on top. -->
<template>
  <ListFrame
    v-model:search="search"
    :title="__('Rate contracts')"
    :searchLabel="__('Search supplier')"
    :noMatch="__('No contracts match')"
    :card="card"
    :total="card.data?.length || 0"
    :shown="rows.length"
    @clear="clear"
  >
    <template #actions>
      <Button
        variant="solid"
        iconLeft="lucide-plus"
        :label="__('New rate contract')"
        @click="adding = true"
      />
    </template>
    <template #filters>
      <Select
        v-model="type"
        class="w-auto max-w-44"
        :options="[
          { label: __('All types'), value: '' },
          ...Object.keys(TYPES).map((value) => ({ label: __(value), value })),
        ]"
        :aria-label="__('Type')"
      />
    </template>
    <template #empty>
      {{ __('No rate contracts yet') }}
      <Button
        variant="solid"
        :label="__('New rate contract')"
        @click="adding = true"
      />
    </template>
    <ListTable :columns="columns" :rows="rows">
      <template #default="{ row }">
        <td>
          <RouterLink class="whole" :to="linkTo(row.name)">
            {{ row.supplier_name || row.supplier }}
          </RouterLink>
        </td>
        <td><TypeChip v-if="row.supplier_type" :type="row.supplier_type" /></td>
        <td>{{ date(row.valid_from) }}</td>
        <td>{{ date(row.valid_to) }}</td>
        <td class="tabular-nums">{{ row.rates }}</td>
        <td class="tabular-nums">{{ row.blackouts }}</td>
        <td><PeriodChip :contract="row" /></td>
      </template>
    </ListTable>
  </ListFrame>
  <ContractSheet
    v-if="adding"
    @close="adding = false"
    @saved="(name) => router.push(linkTo(name))"
  />
</template>

<script setup>
import { formatDate } from '@/utils'
import { Button, Select } from 'frappe-ui'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ListFrame from '../clients/ListFrame.vue'
import ListTable from '../clients/ListTable.vue'
import TypeChip from '../suppliers/TypeChip.vue'
import { TYPES } from '../suppliers/suppliers'
import { useCard } from '../today/useToday'
import ContractSheet from './ContractSheet.vue'
import PeriodChip from './PeriodChip.vue'
import { filterContracts } from './rates'
import { loadContracts } from './useRates'

const router = useRouter()
const linkTo = (name) => ({ name: 'Rate Contract', params: { name } })
const date = (value) => formatDate(value, 'D MMM YYYY')
const columns = [
  __('Supplier name'),
  __('Type'),
  __('Valid from'),
  __('Valid to'),
  __('Rates'),
  __('Blackout dates'),
  __('Period'),
]

const card = useCard(loadContracts)
const search = ref('')
const type = ref('')
const rows = computed(() =>
  filterContracts(card.data || [], { search: search.value, type: type.value }),
)
function clear() {
  search.value = ''
  type.value = ''
}
const adding = ref(false)
</script>
