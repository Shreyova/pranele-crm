<!--
  A field that saves when it is left (or picked, for a choice). `save` gets the
  new value; if it fails, the field goes back to what the server has.
-->
<template>
  <div @focusout="onLeave" @keydown.enter="onEnter">
    <Link
      v-if="type === 'link'"
      :value="draft"
      :doctype="doctype"
      :label="bare ? undefined : label"
      :placeholder="placeholder"
      :disabled="disabled"
      @change="pick"
    />
    <FormControl
      v-else
      :modelValue="draft"
      :type="type === 'number' ? 'text' : type"
      :format="{ date: DATE, datetime: DATE_TIME }[type]"
      :inputmode="type === 'number' ? 'decimal' : undefined"
      :label="bare ? undefined : label"
      :aria-label="bare ? label : undefined"
      :options="options"
      :placeholder="placeholder"
      :disabled="disabled"
      :error="error"
      @update:modelValue="onInput"
    />
  </div>
</template>

<script setup>
import Link from '@/components/Controls/Link.vue'
import { FormControl } from 'frappe-ui'
import { ref, watch } from 'vue'
import { DATE, DATE_TIME } from '../dates'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from './notify'
import { toNumber } from './trip'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' }, // text, textarea, number, date, datetime, select or link
  doctype: { type: String, default: '' },
  options: { type: Array, default: undefined },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  error: { type: String, default: '' },
  bare: { type: Boolean, default: false }, // in a table, whose column names it
  quiet: { type: Boolean, default: false }, // the page itself tells what failed
  save: { type: Function, required: true },
})

const shown = (value) =>
  props.type === 'number' ? (value ? String(value) : '') : value || ''
const draft = ref(shown(props.value))
watch(
  () => props.value,
  (value) => (draft.value = shown(value)),
)

const picked = ['select', 'date', 'datetime', 'link'].includes(props.type)
function onInput(value) {
  if (picked) pick(value)
  else draft.value = value
}
function pick(value) {
  draft.value = value || ''
  commit()
}
function onLeave() {
  if (!picked) commit()
}
function onEnter(event) {
  if (!picked && props.type !== 'textarea') event.target.blur()
}

async function commit() {
  if (draft.value === shown(props.value)) return
  const value =
    props.type === 'number' ? toNumber(draft.value) : draft.value.trim()
  try {
    await props.save(value)
    draft.value = shown(props.value)
  } catch (error) {
    draft.value = shown(props.value)
    if (props.quiet) return
    notify.error(serverMessage(error, __('The change could not be saved.')))
  }
}
</script>
