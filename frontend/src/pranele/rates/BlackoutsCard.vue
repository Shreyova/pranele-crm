<!-- The days on which the contract's rates don't count. -->
<template>
  <TripCardBox :title="__('Blackout dates')">
    <template #actions>
      <Button
        size="sm"
        iconLeft="lucide-plus"
        :label="__('Add dates')"
        @click="draft = { from_date: '', to_date: '', reason: '' }"
      />
    </template>
    <p v-if="!rows.length && !draft" class="py-2 text-base text-ink-gray-6">
      {{ __('No blackout dates.') }}
    </p>
    <ul v-else class="flex flex-col gap-3">
      <li
        v-for="row in [...rows, ...(draft ? [draft] : [])]"
        :key="row.name || 'new'"
        class="flex flex-wrap items-start gap-2"
      >
        <DatePair
          class="w-72 max-w-full"
          :labels="[__('From'), __('To')]"
          :value="[row.from_date, row.to_date]"
          :save="(from_date, to_date) => change(row, { from_date, to_date })"
        />
        <SavedField
          bare
          quiet
          class="min-w-40 flex-1"
          :label="__('Reason')"
          :placeholder="__('Reason')"
          :value="row.reason"
          :save="(reason) => change(row, { reason })"
        />
        <template v-if="row.name">
          <Button
            variant="ghost"
            icon="lucide-trash-2"
            :aria-label="__('Delete these dates')"
            @click="removing = row"
          />
        </template>
        <template v-else>
          <Button
            variant="solid"
            :label="__('Save')"
            :loading="busy"
            @click="saveDraft"
          />
          <Button
            variant="ghost"
            icon="lucide-x"
            :aria-label="__('Discard the new dates')"
            @click="draft = null"
          />
        </template>
      </li>
    </ul>
  </TripCardBox>
  <Dialog
    v-if="removing"
    :open="true"
    size="sm"
    :title="__('Delete these dates?')"
    :message="__('The contract’s rates will count on them again.')"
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
import { Button, Dialog } from 'frappe-ui'
import { ref } from 'vue'
import { notify } from '../trip/notify'
import SavedField from '../trip/SavedField.vue'
import TripCardBox from '../trip/TripCardBox.vue'
import DatePair from './DatePair.vue'
import { pairError } from './rates'

const props = defineProps({
  rows: { type: Array, required: true },
  save: { type: Function, required: true }, // name ('' for a new one), values
})

const draft = ref(null)
const change = async (row, values) =>
  row.name ? props.save(row.name, values) : Object.assign(draft.value, values)

const busy = ref(false)
async function saveDraft() {
  if (busy.value) return
  const wrong = pairError(draft.value.from_date, draft.value.to_date)
  if (wrong) return notify.error(wrong)
  busy.value = true
  try {
    await props.save('', { ...draft.value })
    draft.value = null
  } catch {
    // the banner above the card tells why, and the row stays
  } finally {
    busy.value = false
  }
}

const removing = ref(null)
function remove() {
  const { name } = removing.value
  removing.value = null
  return props.save(name, null).catch(() => {})
}
</script>
