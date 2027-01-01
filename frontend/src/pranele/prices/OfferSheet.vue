<!-- An offer a supplier gave by phone or in a chat. -->
<template>
  <Sheet
    :title="__('Add an offer taken by phone')"
    @close="!busy && $emit('close')"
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
      <FormControl
        v-model="form.supplier"
        type="select"
        required
        :label="__('Supplier')"
        :options="
          suppliers.map((row) => ({
            label: row.supplier_name || row.supplier,
            value: row.supplier,
          }))
        "
      />
      <FormControl
        v-model="form.price"
        required
        inputmode="decimal"
        :label="__('Total price ({0})', [currency])"
        :error="error"
      />
      <FormControl
        v-model="form.valid_till"
        type="date"
        :format="DATE"
        :label="__('Price valid till')"
      />
      <FormControl
        v-model="form.received_via"
        type="select"
        :label="__('Received via')"
        :options="
          ['Phone', 'WhatsApp', 'Email', 'Reply link'].map((value) => ({
            label: __(value),
            value,
          }))
        "
      />
      <FormControl
        v-model="form.notes"
        type="textarea"
        :rows="3"
        :label="__('Supplier’s notes')"
      />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button
          :label="__('Cancel')"
          :disabled="busy"
          @click="$emit('close')"
        />
        <Button
          type="submit"
          variant="solid"
          :form="formId"
          :label="__('Save offer')"
          :loading="busy"
        />
      </div>
    </template>
  </Sheet>
</template>

<script setup>
import { Button, FormControl } from 'frappe-ui'
import { reactive, ref, useId } from 'vue'
import { DATE } from '../dates'
import { serverMessage } from '../enquiry/enquiry'
import Sheet from '../Sheet.vue'
import { notify } from '../trip/notify'
import { toNumber } from '../trip/trip'

const props = defineProps({
  suppliers: { type: Array, required: true },
  currency: { type: String, required: true },
  save: { type: Function, required: true },
})
const emit = defineEmits(['close'])

const formId = useId()
const form = reactive({
  supplier: props.suppliers[0].supplier,
  price: '',
  valid_till: '',
  received_via: 'Phone',
  notes: '',
})
const busy = ref(false)
const error = ref('')
const failure = ref('')
async function submit() {
  if (busy.value) return
  const price = toNumber(form.price)
  error.value = price > 0 ? '' : __('Enter the price')
  if (error.value) return
  busy.value = true
  failure.value = ''
  try {
    await props.save({ ...form, price, valid_till: form.valid_till || null })
    notify.success(__('Offer added'))
    emit('close')
  } catch (problem) {
    failure.value = serverMessage(problem, __('The offer could not be added.'))
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
