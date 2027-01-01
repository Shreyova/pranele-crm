<!-- Says the client took the quote, and which of its options. -->
<template>
  <Dialog
    :open="true"
    size="sm"
    :title="__('Mark this quote as accepted?')"
    :actions="[
      { label: __('Cancel'), onClick: () => $emit('close') },
      {
        label: __('Mark as accepted'),
        variant: 'solid',
        disabled: !option,
        loading: saving,
        onClick: save,
      },
    ]"
    @update:open="(open) => !open && $emit('close')"
  >
    <p class="text-base text-ink-gray-8">
      {{
        __(
          'The trip will be confirmed, and the quote can’t be changed any more.',
        )
      }}
    </p>
    <fieldset v-if="options.length > 1" class="mt-4">
      <legend class="mb-2 text-sm text-ink-gray-6">
        {{ __('Which option did the client take?') }}
      </legend>
      <label
        v-for="row in options"
        :key="row.name"
        class="flex cursor-pointer items-center gap-2 rounded-4 px-2 py-2 text-base text-ink-gray-9 hover:bg-surface-gray-2"
      >
        <input v-model="option" type="radio" name="option" :value="row.name" />
        <span class="flex-1">{{ __(row.name) }}</span>
        <span class="tabular-nums">{{ money(row.sell) }}</span>
      </label>
    </fieldset>
  </Dialog>
</template>

<script setup>
import { Dialog } from 'frappe-ui'
import { ref } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from './notify'
import { optionsInUse, optionTotals } from './trip'

const props = defineProps({
  quote: { type: Object, required: true },
  money: { type: Function, required: true },
  accept: { type: Function, required: true }, // (option) => promise
})
const emit = defineEmits(['close'])

const names = optionsInUse(props.quote)
const options = optionTotals(props.quote).filter(({ name }) =>
  names.includes(name),
)
const option = ref(names.length === 1 ? names[0] : '')
const saving = ref(false)
async function save() {
  saving.value = true
  try {
    await props.accept(option.value)
    notify.success(__('The trip is confirmed'))
    emit('close')
  } catch (error) {
    notify.error(
      serverMessage(error, __('The quote could not be marked as accepted.')),
    )
  } finally {
    saving.value = false
  }
}
</script>
