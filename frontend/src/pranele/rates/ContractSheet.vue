<!-- A new rate contract with its first rate, or the basics of one. -->
<template>
  <Sheet
    ref="sheet"
    :title="contract ? __('Edit rate contract') : __('New rate contract')"
    @close="close"
  >
    <form
      :id="formId"
      novalidate
      class="flex flex-col gap-4"
      @submit.prevent="submit"
    >
      <p
        v-if="failure"
        role="alert"
        class="failure whitespace-pre-line rounded-4 px-3 py-2 text-p-base"
      >
        {{ failure }}
      </p>
      <div>
        <Link
          v-model="form.supplier"
          required
          doctype="Travel Supplier"
          :label="__('Supplier')"
        />
        <TypeChip v-if="type" class="mt-1.5 inline-block" :type="type" />
      </div>
      <div class="grid grid-cols-2 items-start gap-3">
        <FormControl
          v-model="form.valid_from"
          type="date"
          :format="DATE"
          required
          :label="__('Valid from')"
        />
        <FormControl
          v-model="form.valid_to"
          type="date"
          :format="DATE"
          required
          :label="__('Valid to')"
        />
      </div>
      <fieldset v-if="!contract" class="flex flex-col gap-4">
        <legend class="mb-1 text-base-medium text-ink-gray-9">
          {{ __('First rate') }}
        </legend>
        <p class="text-sm text-ink-gray-6">
          {{ __('A contract needs one rate. Add the others on its page.') }}
        </p>
        <FormControl
          v-model="rate.service_type"
          type="select"
          :label="__('Service')"
          :options="serviceTypes"
        />
        <FormControl
          v-model="rate.description"
          :label="__('Room or vehicle type')"
        />
        <FormControl
          v-model="rate.rate"
          required
          inputmode="decimal"
          :label="__('Rate ({0})', [currency])"
          :error="error"
        />
      </fieldset>
      <FormControl
        v-model="form.notes"
        type="textarea"
        :rows="3"
        :label="__('Notes')"
      />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" :disabled="busy" @click="close" />
        <Button
          type="submit"
          variant="solid"
          :form="formId"
          :label="__('Save contract')"
          :loading="busy"
        />
      </div>
    </template>
    <Dialog
      v-if="leaving"
      :open="true"
      size="sm"
      :title="__('Discard your changes?')"
      :message="__('What you typed will be lost.')"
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
import { Button, Dialog, FormControl } from 'frappe-ui'
import { reactive, ref, useId, useTemplateRef, watch } from 'vue'
import { DATE } from '../dates'
import { serverMessage } from '../enquiry/enquiry'
import Sheet from '../Sheet.vue'
import TypeChip from '../suppliers/TypeChip.vue'
import { notify } from '../trip/notify'
import { useServiceTypes } from '../trip/serviceTypes'
import { toNumber } from '../trip/trip'
import { createContract, loadSupplierType } from './useRates'

const props = defineProps({
  contract: { type: Object, default: null },
  save: { type: Function, default: null }, // changes the contract that is open
})
const emit = defineEmits(['close', 'saved'])

const currency = window.sysdefaults?.currency || 'INR'
const form = reactive({
  supplier: props.contract?.supplier || '',
  valid_from: props.contract?.valid_from || '',
  valid_to: props.contract?.valid_to || '',
  notes: props.contract?.notes || '',
})
const rate = reactive({ service_type: 'Room', description: '', rate: '' })
const typed = () => JSON.stringify([form, rate])
const before = typed()
const serviceTypes = useServiceTypes('Rate Line', rate.service_type)

const type = ref('')
watch(
  () => form.supplier,
  async (name) => {
    type.value = ''
    if (!name) return
    const found = await loadSupplierType(name).catch(() => '')
    if (form.supplier === name) type.value = found || ''
  },
  { immediate: true },
)

const formId = useId()
const sheet = useTemplateRef('sheet')
const busy = ref(false)
const error = ref('')
const failure = ref('')
async function submit() {
  if (busy.value) return
  // the server takes an empty rate for 0, and would then price quotes with it
  error.value =
    props.contract || toNumber(rate.rate) > 0 ? '' : __('Enter the rate')
  if (error.value) return
  busy.value = true
  failure.value = ''
  const values = {
    ...form,
    valid_from: form.valid_from || null,
    valid_to: form.valid_to || null,
  }
  try {
    if (props.contract) {
      await props.save((doc) => ({ ...doc, ...values }))
      emit('close')
    } else {
      const saved = await createContract({
        ...values,
        rates: [{ ...rate, rate: toNumber(rate.rate) }],
      })
      emit('saved', saved.name)
    }
    notify.success(__('Contract saved'))
  } catch (problem) {
    failure.value = serverMessage(
      problem,
      __('The contract could not be saved.'),
    )
    sheet.value?.scrollToTop()
  } finally {
    busy.value = false
  }
}

const leaving = ref(false)
function close() {
  if (busy.value) return
  if (typed() !== before) leaving.value = true
  else emit('close')
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
