<!-- One priced service: a new one, or a change to one. -->
<template>
  <Sheet :title="line ? __('Edit line') : __('Add line')" @close="askToClose()">
    <form :id="formId" class="flex flex-col gap-4" @submit.prevent="submit">
      <div
        v-if="failure"
        role="alert"
        class="failure whitespace-pre-line rounded-4 px-3 py-2 text-p-base"
      >
        {{ failure }}
      </div>
      <div class="grid grid-cols-2 gap-3">
        <FormControl
          v-model="form.option"
          type="select"
          :label="__('Option')"
          :options="choices(['All', 'Budget', 'Standard', 'Premium'])"
        />
        <FormControl
          v-model="form.service_type"
          type="select"
          :label="__('Service')"
          :options="serviceTypes"
        />
      </div>
      <FormControl v-model="form.description" :label="__('Description')" />
      <FormControl
        v-model="form.service_date"
        type="date"
        :label="__('Date')"
        :description="
          form.service_date ? '' : __('Without a date it is for the whole trip')
        "
      />
      <FormControl
        v-model="form.price_source"
        type="select"
        :label="__('Price from')"
        :options="choices(['By hand', 'Supplier offer', 'Rate contract'])"
      />
      <div v-if="form.price_source === 'Supplier offer'">
        <Link
          v-model="form.supplier_offer"
          doctype="Supplier Offer"
          :label="__('Supplier offer')"
        />
        <p v-if="shown.supplier_offer" class="wrong mt-1.5 text-sm">
          {{ shown.supplier_offer }}
        </p>
        <p v-else class="mt-1.5 text-sm text-ink-gray-6">
          {{ __('The supplier and the price come from the offer.') }}
        </p>
      </div>
      <div v-else>
        <Link
          v-model="form.supplier"
          doctype="Travel Supplier"
          :label="__('Supplier')"
        />
        <p v-if="shown.supplier" class="wrong mt-1.5 text-sm">
          {{ shown.supplier }}
        </p>
        <p
          v-else-if="form.price_source === 'Rate contract'"
          class="mt-1.5 text-sm text-ink-gray-6"
        >
          {{ __('The price is looked up in the contract when you save.') }}
        </p>
      </div>
      <Checkbox
        v-model="form.per_traveller"
        :label="__('Priced per traveller')"
      />
      <div class="grid grid-cols-2 gap-3">
        <FormControl
          v-if="form.per_traveller"
          v-model="form.qty_per_traveller"
          inputmode="decimal"
          :label="__('Qty per traveller')"
          :error="shown.qty_per_traveller"
        />
        <FormControl
          v-else
          v-model="form.qty"
          inputmode="decimal"
          :label="__('Qty')"
          :error="shown.qty"
        />
        <FormControl
          v-if="form.price_source === 'By hand'"
          v-model="form.unit_cost"
          inputmode="decimal"
          :label="__('Cost each ({0})', [currency])"
          :error="shown.unit_cost"
        />
      </div>
      <Checkbox
        v-model="form.own_margin"
        :label="__('Use its own margin instead of {0}%', [quoteMargin])"
      />
      <FormControl
        v-if="form.own_margin"
        v-model="form.margin_percent"
        inputmode="decimal"
        :label="__('Margin %')"
      />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" :disabled="busy" @click="askToClose()" />
        <Button
          variant="solid"
          type="submit"
          :form="formId"
          :loading="busy"
          :label="line ? __('Save line') : __('Add line')"
        />
      </div>
    </template>
    <Dialog
      v-if="leaving"
      :open="true"
      size="sm"
      :title="__('Discard changes?')"
      :message="__('What you typed on this line will be lost.')"
      :actions="[
        { label: __('Keep editing'), onClick: () => (leaving = false) },
        {
          label: __('Discard'),
          variant: 'solid',
          theme: 'red',
          onClick: () => $emit('close'),
        },
      ]"
      @update:open="(open) => !open && (leaving = false)"
    />
  </Sheet>
</template>

<script setup>
import Link from '@/components/Controls/Link.vue'
import { getMeta } from '@/stores/meta'
import { Button, Checkbox, Dialog, FormControl } from 'frappe-ui'
import { computed, reactive, ref, useId } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import Sheet from '../Sheet.vue'
import { copyLine, emptyLine, lineErrors, toNumber } from './trip'

const props = defineProps({
  line: { type: Object, default: null },
  date: { type: String, default: '' },
  quoteMargin: { type: Number, default: 0 },
  currency: { type: String, required: true },
  save: { type: Function, required: true },
})
const emit = defineEmits(['close'])

const formId = useId()
const NUMBERS = ['qty_per_traveller', 'qty', 'unit_cost', 'margin_percent']
const CHECKS = ['per_traveller', 'own_margin']

const form = reactive(props.line ? copyLine(props.line) : emptyLine(props.date))
for (const field of CHECKS) form[field] = Boolean(form[field])
for (const field of NUMBERS) form[field] = String(form[field] ?? '')
const before = JSON.stringify(form)

const choices = (values) => values.map((value) => ({ label: __(value), value }))
// the kinds of service are the doctype's own
const { doctypeMeta } = getMeta('Quote Line')
const serviceTypes = computed(() => {
  const field = doctypeMeta.value?.fields?.find(
    ({ fieldname }) => fieldname === 'service_type',
  )
  const options = field?.options
  const values = (
    typeof options === 'string'
      ? options.split('\n')
      : (options || []).map((option) => option.value ?? option)
  ).filter(Boolean)
  return choices(values.length ? values : [form.service_type])
})

function values() {
  const line = { ...form }
  for (const field of CHECKS) line[field] = form[field] ? 1 : 0
  for (const field of NUMBERS) line[field] = toNumber(form[field])
  line.service_date ||= null
  return line
}

const tried = ref(false)
const shown = computed(() => (tried.value ? lineErrors(values()) : {}))
const busy = ref(false)
const failure = ref('')
async function submit() {
  tried.value = true
  if (busy.value || Object.keys(shown.value).length) return
  busy.value = true
  failure.value = ''
  try {
    await props.save(values())
    emit('close')
  } catch (error) {
    failure.value = serverMessage(error, __('The line could not be saved.'))
  } finally {
    busy.value = false
  }
}

const leaving = ref(false)
function askToClose() {
  if (busy.value) return
  if (JSON.stringify(form) === before) emit('close')
  else leaving.value = true
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
.wrong {
  color: var(--pranele-status-red);
}
</style>
