<!-- The families and companies that clients belong to. -->
<template>
  <ListFrame
    v-model:search="search"
    :title="__('Families and companies')"
    :searchLabel="__('Search name')"
    :card="card"
    :total="card.data?.length || 0"
    :shown="rows.length"
    :empty="__('No families or companies yet.')"
    @clear="search = ''"
  >
    <template #actions>
      <Button
        variant="solid"
        iconLeft="lucide-plus"
        :label="__('New family or company')"
        @click="adding = true"
      />
    </template>
    <ListTable
      :columns="[__('Name'), __('Clients'), __('Trips'), __('Website')]"
      :rows="rows"
    >
      <template #default="{ row }">
        <td>
          <RouterLink
            class="whole"
            :to="{ name: 'Organization', params: { organizationId: row.name } }"
          >
            {{ row.organization_name || row.name }}
          </RouterLink>
        </td>
        <td class="tabular-nums">{{ row.clients || '' }}</td>
        <td class="tabular-nums">{{ row.trips || '' }}</td>
        <td>{{ row.website }}</td>
      </template>
    </ListTable>
  </ListFrame>
  <OrganizationModal v-if="adding" v-model="adding" />
</template>

<script setup>
import OrganizationModal from '@/components/Modals/OrganizationModal.vue'
import { Button } from 'frappe-ui'
import { computed, ref } from 'vue'
import { useCard } from '../today/useToday'
import ListFrame from './ListFrame.vue'
import ListTable from './ListTable.vue'
import { loadFamilies } from './useClients'

const card = useCard(loadFamilies)
const adding = ref(false) // its page opens once it is saved
const search = ref('')
const rows = computed(() => {
  const words = search.value.trim().toLowerCase()
  return (card.data || []).filter((row) =>
    (row.organization_name || row.name).toLowerCase().includes(words),
  )
})
</script>
