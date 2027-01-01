<!-- A new price request, saved as a draft. -->
<template>
  <Sheet ref="sheet" :title="__('New price request')" @close="close">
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
      <Link
        :value="form.deal"
        doctype="CRM Deal"
        :label="__('Trip request')"
        @change="fillFrom"
      />
      <FormControl
        v-model="form.service_type"
        type="select"
        required
        :label="__('What is needed')"
        :options="serviceTypes"
      />
      <FormControl v-model="form.destination" :label="__('Place')" />
      <div class="grid grid-cols-2 items-start gap-3">
        <FormControl
          v-model="form.date_from"
          type="date"
          :format="DATE"
          required
          :label="__('From')"
        />
        <FormControl
          v-model="form.date_to"
          type="date"
          :format="DATE"
          :label="__('To')"
          :description="__('Left empty, it is for one day.')"
        />
      </div>
      <div class="flex flex-wrap gap-6">
        <Stepper v-model="form.adults" :label="__('Adults')" :min="1" />
        <Stepper v-model="form.children" :label="__('Children')" :min="0" />
      </div>
      <FormControl
        v-model="form.details"
        type="textarea"
        required
        :rows="3"
        :label="__('Details for the supplier')"
        :placeholder="__('For example: Two deluxe rooms with breakfast.')"
      />
      <FormControl
        v-model="form.reply_by"
        type="datetime"
        :format="DATE_TIME"
        :label="__('Reply by')"
        :description="__('Left empty, suppliers get 24 hours from sending.')"
        :error="lateReply"
      />
      <SupplierPicker v-model="form.suppliers" />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" :disabled="busy" @click="close" />
        <Button
          type="submit"
          variant="solid"
          :form="formId"
          :label="__('Save draft')"
          :loading="busy"
        />
      </div>
    </template>
    <Dialog
      v-if="leaving"
      :open="true"
      size="sm"
      :title="__('Discard this request?')"
      :message="__('Nothing has been sent to the suppliers.')"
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
import { DATE, DATE_TIME } from '../dates'
import { withDealDetails } from '../dealDefaults'
import { serverMessage } from '../enquiry/enquiry'
import Stepper from '../enquiry/Stepper.vue'
import Sheet from '../Sheet.vue'
import { systemNow } from '../today/today'
import { notify } from '../trip/notify'
import { useServiceTypes } from '../trip/serviceTypes'
import SupplierPicker from './SupplierPicker.vue'
import { replyTimePassed, requestValues } from './prices'
import { createRequest } from './usePrices'

const props = defineProps({ start: { type: Object, required: true } })
const emit = defineEmits(['close', 'saved'])

const formId = useId()
const sheet = useTemplateRef('sheet')
const form = reactive({
  deal: props.start.deal || '',
  service_type: 'Room',
  destination: props.start.destination || '',
  date_from: props.start.date_from || '',
  date_to: props.start.date_to || '',
  adults: props.start.adults || 1,
  children: props.start.children || 0,
  details: '',
  reply_by: '',
  suppliers: [],
})
const before = JSON.stringify(form)
const serviceTypes = useServiceTypes('Price Request', form.service_type)

/** A trip request brings its place, dates and party with it. */
async function fillFrom(deal) {
  form.deal = deal || ''
  if (!deal) return
  const found = await withDealDetails('Price Request', { deal })
  if (form.deal !== deal) return
  for (const field of [
    'destination',
    'date_from',
    'date_to',
    'adults',
    'children',
  ]) {
    if (found[field]) form[field] = found[field]
  }
}

const busy = ref(false)
const failure = ref('')
const lateReply = ref('')
watch(
  () => form.reply_by,
  () => (lateReply.value = ''),
)
async function submit() {
  if (busy.value) return
  if (replyTimePassed(form.reply_by, systemNow())) {
    lateReply.value = __('Choose a time that is still to come')
    return
  }
  busy.value = true
  failure.value = ''
  try {
    const { name, asTyped } = await createRequest(requestValues(form))
    if (!asTyped) {
      notify.error(
        __(
          'The draft has the trip’s place or travellers instead of yours. Check it before you send it.',
        ),
      )
    }
    emit('saved', name)
  } catch (error) {
    failure.value = serverMessage(error, __('The request could not be saved.'))
    sheet.value?.scrollToTop()
  } finally {
    busy.value = false
  }
}

const leaving = ref(false)
function close() {
  if (busy.value) return
  if (JSON.stringify(form) !== before) leaving.value = true
  else emit('close')
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
