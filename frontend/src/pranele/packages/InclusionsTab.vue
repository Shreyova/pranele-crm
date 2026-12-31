<!-- What the package includes, by the day it is used on. -->
<template>
  <TripCardBox :title="__('Inclusions')">
    <template #actions>
      <Button
        size="sm"
        iconLeft="lucide-plus"
        :label="__('Add inclusion')"
        @click="sheet = {}"
      />
    </template>
    <p v-if="!item.inclusions?.length" class="py-2 text-base text-ink-gray-6">
      {{ __('Nothing included yet.') }}
    </p>
    <div v-else class="relative overflow-x-auto">
      <table class="w-full min-w-[640px] text-left text-base text-ink-gray-8">
        <thead>
          <tr class="border-b text-sm text-ink-gray-6">
            <th v-for="label in columns" :key="label" scope="col">
              {{ label }}
            </th>
            <th scope="col">
              <span class="sr-only">{{ __('Actions') }}</span>
            </th>
          </tr>
        </thead>
        <tbody v-for="group in byDay(item.inclusions)" :key="group.day">
          <tr class="group">
            <th :colspan="columns.length + 1" scope="rowgroup">
              {{ group.day ? __('Day {0}', [group.day]) : __('Whole trip') }}
            </th>
          </tr>
          <tr v-for="row in group.rows" :key="row.name" class="border-b">
            <td class="text-ink-gray-9">{{ __(row.service_type) }}</td>
            <td>{{ row.description }}</td>
            <td>{{ suppliers[row.supplier] || row.supplier }}</td>
            <td class="tabular-nums">{{ row.qty }}</td>
            <td>{{ row.per_traveller ? __('Yes') : '' }}</td>
            <td class="text-right">
              <Dropdown align="end" :options="menuOf(row)">
                <Button
                  size="sm"
                  variant="ghost"
                  icon="lucide-ellipsis"
                  :aria-label="__('More for {0}', [__(row.service_type)])"
                />
              </Dropdown>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </TripCardBox>
  <InclusionSheet
    v-if="sheet"
    :inclusion="sheet.name ? sheet : null"
    :days="item.days?.length || 0"
    :save="
      (values) => save((doc) => withInclusion(doc, sheet.name || '', values))
    "
    @close="sheet = null"
  />
  <Dialog
    v-if="removing"
    :open="true"
    size="sm"
    :title="__('Delete this inclusion?')"
    :message="
      [__(removing.service_type), removing.description]
        .filter(Boolean)
        .join(': ')
    "
    :actions="[
      { label: __('Keep'), onClick: () => (removing = null) },
      {
        label: __('Delete'),
        variant: 'solid',
        theme: 'red',
        onClick: remove,
      },
    ]"
    @update:open="(open) => !open && (removing = null)"
  />
</template>

<script setup>
import { Button, Dialog, Dropdown } from 'frappe-ui'
import { ref, watch } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from '../trip/notify'
import TripCardBox from '../trip/TripCardBox.vue'
import { loadSuppliers } from '../trip/useTrip'
import InclusionSheet from './InclusionSheet.vue'
import { byDay, withInclusion } from './packages'

const props = defineProps({
  item: { type: Object, required: true },
  save: { type: Function, required: true },
})

const columns = [
  __('Service'),
  __('Description'),
  __('Supplier'),
  __('Quantity'),
  __('Per traveller'),
]

const suppliers = ref({})
watch(
  () => props.item.inclusions,
  async (rows) => {
    // without the names, the table shows the ids
    suppliers.value = await loadSuppliers(rows || []).catch(() => ({}))
  },
  { immediate: true },
)

const sheet = ref(null) // the inclusion being changed, or {} for a new one
const removing = ref(null)
const menuOf = (row) => [
  {
    label: __('Edit'),
    icon: 'lucide-pencil',
    onClick: () => (sheet.value = row),
  },
  {
    label: __('Delete'),
    icon: 'lucide-trash-2',
    onClick: () => (removing.value = row),
  },
]
async function remove() {
  const { name } = removing.value
  removing.value = null
  try {
    await props.save((doc) => withInclusion(doc, name, null))
  } catch (error) {
    notify.error(serverMessage(error, __('The change could not be saved.')))
  }
}
</script>

<style scoped>
th,
td {
  padding: 8px;
  font-weight: 400;
}
.group th {
  padding-top: 14px;
  font-size: 13px;
  font-weight: 500;
  color: var(--pranele-text-secondary);
}
</style>
