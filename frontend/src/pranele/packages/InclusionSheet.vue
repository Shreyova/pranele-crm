<!-- One thing a package includes. -->
<template>
  <Sheet
    :title="inclusion ? __('Edit inclusion') : __('Add inclusion')"
    @close="!busy && $emit('close')"
  >
    <form :id="formId" class="flex flex-col gap-4" @submit.prevent="submit">
      <p
        v-if="failure"
        role="alert"
        class="failure whitespace-pre-line rounded-4 px-3 py-2 text-p-base"
      >
        {{ failure }}
      </p>
      <FormControl
        v-model="form.service_type"
        type="select"
        :label="__('Service')"
        :options="serviceTypes"
      />
      <FormControl v-model="form.description" :label="__('Description')" />
      <Link
        v-model="form.supplier"
        doctype="Travel Supplier"
        :label="__('Supplier')"
      />
      <FormControl
        v-model="form.day"
        type="select"
        :label="__('On day')"
        :options="[
          { label: __('Whole trip'), value: '0' },
          ...Array.from({ length: days }, (_, index) => ({
            label: __('Day {0}', [index + 1]),
            value: String(index + 1),
          })),
        ]"
      />
      <FormControl
        v-model="form.qty"
        inputmode="decimal"
        :label="__('Quantity')"
      />
      <Checkbox v-model="form.per_traveller" :label="__('Per traveller')" />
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
          :label="__('Save inclusion')"
          :loading="busy"
        />
      </div>
    </template>
  </Sheet>
</template>

<script setup>
import Link from '@/components/Controls/Link.vue'
import { Button, Checkbox, FormControl } from 'frappe-ui'
import { reactive, ref, useId } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import Sheet from '../Sheet.vue'
import { useServiceTypes } from '../trip/serviceTypes'
import { toNumber } from '../trip/trip'

const props = defineProps({
  inclusion: { type: Object, default: null },
  days: { type: Number, required: true },
  save: { type: Function, required: true },
})
const emit = defineEmits(['close'])

const formId = useId()
const form = reactive({
  service_type: props.inclusion?.service_type || 'Room',
  description: props.inclusion?.description || '',
  supplier: props.inclusion?.supplier || '',
  day: String(props.inclusion ? props.inclusion.day || 0 : 1),
  qty: String(props.inclusion?.qty ?? 1),
  per_traveller: Boolean(props.inclusion?.per_traveller),
})
if (!props.inclusion && !props.days) form.day = '0'
const serviceTypes = useServiceTypes('Package Inclusion', form.service_type)

const busy = ref(false)
const failure = ref('')
async function submit() {
  if (busy.value) return
  busy.value = true
  failure.value = ''
  try {
    await props.save({
      ...form,
      supplier: form.supplier || '',
      day: Number(form.day),
      qty: toNumber(form.qty),
      per_traveller: Number(form.per_traveller),
    })
    emit('close')
  } catch (error) {
    failure.value = serverMessage(
      error,
      __('The inclusion could not be saved.'),
    )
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
