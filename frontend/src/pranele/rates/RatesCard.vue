<!-- The contract's rates, by service. -->
<template>
  <TripCardBox :title="__('Rates')">
    <template #actions>
      <Button
        size="sm"
        iconLeft="lucide-plus"
        :label="__('Add rate')"
        @click="add(emptyRate())"
      />
    </template>
    <div class="relative overflow-x-auto">
      <table class="w-full min-w-[980px] table-fixed text-left text-base">
        <colgroup>
          <col style="width: 160px" />
          <col />
          <col style="width: 170px" />
          <col style="width: 290px" />
          <col style="width: 120px" />
          <col style="width: 100px" />
        </colgroup>
        <thead class="text-sm text-ink-gray-6">
          <tr class="border-b">
            <th scope="col">{{ __('Service') }}</th>
            <th scope="col">{{ __('Room or vehicle type') }}</th>
            <th scope="col">{{ __('Meal plan') }}</th>
            <th scope="col">{{ __('Season') }}</th>
            <th scope="col" class="text-right">
              {{ __('Rate ({0})', [currency]) }}
            </th>
            <th scope="col">
              <span class="sr-only">{{ __('Actions') }}</span>
            </th>
          </tr>
        </thead>
        <tbody v-for="group in groups" :key="group.service">
          <tr>
            <th
              scope="rowgroup"
              colspan="6"
              class="pt-3 text-sm-medium text-ink-gray-7"
            >
              {{ __(group.service) }}
            </th>
          </tr>
          <RateRow
            v-for="row in group.rows"
            :key="row.name"
            :row="row"
            :serviceTypes="serviceTypes"
            :save="(values) => change(row.name, values)"
          >
            <Dropdown align="end" :options="menuOf(row)">
              <Button
                variant="ghost"
                icon="lucide-ellipsis"
                :aria-label="
                  __('More for {0}', [row.description || __(row.service_type)])
                "
              />
            </Dropdown>
          </RateRow>
        </tbody>
        <tbody v-if="draft" ref="newRow">
          <tr>
            <th
              scope="rowgroup"
              colspan="6"
              class="pt-3 text-sm-medium text-ink-gray-7"
            >
              {{ __('New rate') }}
            </th>
          </tr>
          <RateRow
            :row="draft"
            :serviceTypes="serviceTypes"
            :save="async (values) => Object.assign(draft, values)"
          >
            <div class="flex justify-end gap-1">
              <Button
                variant="solid"
                :label="__('Save')"
                :loading="busy"
                @click="saveDraft"
              />
              <Button
                variant="ghost"
                icon="lucide-x"
                :aria-label="__('Discard the new rate')"
                @click="draft = null"
              />
            </div>
          </RateRow>
        </tbody>
      </table>
    </div>
  </TripCardBox>
  <Dialog
    v-if="removing"
    :open="true"
    size="sm"
    :title="__('Delete this rate?')"
    :message="
      [__(removing.service_type), removing.description, removing.season]
        .filter(Boolean)
        .join(' · ')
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
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { notify } from '../trip/notify'
import { useServiceTypes } from '../trip/serviceTypes'
import TripCardBox from '../trip/TripCardBox.vue'
import RateRow from './RateRow.vue'
import { copyRate, emptyRate, groupRates } from './rates'

const props = defineProps({
  rates: { type: Array, required: true },
  save: { type: Function, required: true }, // name ('' for a new one), values
})

const currency = window.sysdefaults?.currency || 'INR'
const serviceTypes = useServiceTypes('Rate Line', 'Room')

// The rows keep their place while one is typed in: they are put in order again
// only when a row comes, goes or changes its service.
const order = ref([])
watch(
  () => [
    props.rates.map((row) => row.name + row.service_type).join(),
    serviceTypes.value,
  ],
  () => {
    order.value = groupRates(
      props.rates,
      serviceTypes.value.map(({ value }) => value),
    ).map(({ service, rows }) => ({ service, names: rows.map((r) => r.name) }))
  },
  { immediate: true },
)
const groups = computed(() =>
  order.value.map(({ service, names }) => ({
    service,
    rows: names
      .map((name) => props.rates.find((row) => row.name === name))
      .filter(Boolean),
  })),
)

const draft = ref(null)
const newRow = useTemplateRef('newRow')
async function add(values) {
  draft.value = values
  await nextTick()
  newRow.value?.scrollIntoView({ block: 'nearest' })
  newRow.value?.querySelector('input, button')?.focus()
}
const busy = ref(false)
async function saveDraft() {
  if (busy.value) return
  if (!(draft.value.rate > 0)) return notify.error(__('Enter the rate'))
  busy.value = true
  try {
    await props.save('', {
      ...draft.value,
      season_from: draft.value.season_from || null,
      season_to: draft.value.season_to || null,
    })
    draft.value = null
  } catch {
    // the banner above the card tells why, and the row stays
  } finally {
    busy.value = false
  }
}

async function change(name, values) {
  // the server would take 0, and price quotes with it
  if ('rate' in values && !(values.rate > 0)) {
    notify.error(__('Enter the rate'))
    throw new Error('no rate') // puts the old one back
  }
  return props.save(name, values)
}

const removing = ref(null)
const menuOf = (row) => [
  {
    label: __('Duplicate'),
    icon: 'lucide-copy',
    onClick: () => add(copyRate(row)),
  },
  {
    label: __('Delete'),
    icon: 'lucide-trash-2',
    onClick: () => (removing.value = row),
  },
]
function remove() {
  const { name } = removing.value
  removing.value = null
  return props.save(name, null).catch(() => {})
}
</script>

<style scoped>
th {
  padding: 8px;
  font-weight: 400;
}
tr + tr {
  border-top: 1px solid var(--pranele-border);
}
</style>
