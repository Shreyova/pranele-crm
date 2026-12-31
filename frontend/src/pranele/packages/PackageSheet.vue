<!-- A new package, or the basics of one. -->
<template>
  <Sheet
    ref="sheet"
    :title="item ? __('Edit package') : __('New package')"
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
      <FormControl
        v-model="form.package_name"
        required
        :label="__('Package name')"
        :error="error"
      />
      <FormControl v-model="form.destination" :label="__('Destination')" />
      <Stepper
        v-if="!item"
        v-model="form.nights"
        :label="__('Nights')"
        :min="1"
      />
      <p class="text-sm text-ink-gray-6">
        {{
          item
            ? __('The nights follow from the days of the package.')
            : __('The package starts with {0} empty days.', [form.nights + 1])
        }}
      </p>
      <FormControl
        v-model="form.pricing"
        type="select"
        :label="__('Price')"
        :options="
          ['Fixed price', 'From supplier rates'].map((value) => ({
            label: __(value),
            value,
          }))
        "
        :description="
          !isFixed(form) && !item?.inclusions?.length
            ? __(
                'This needs something under Inclusions. Save with a fixed price first, and change it after adding them.',
              )
            : ''
        "
      />
      <FormControl
        v-if="isFixed(form)"
        v-model="form.price_per_person"
        inputmode="decimal"
        :label="__('Price per person ({0})', [currency])"
      />
      <Switch v-model="form.active" class="self-start" :label="__('Active')" />
      <FormControl
        v-model="form.description"
        type="textarea"
        :rows="4"
        :label="__('Description')"
      />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" :disabled="busy" @click="close" />
        <Button
          type="submit"
          variant="solid"
          :form="formId"
          :label="__('Save package')"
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
import { Button, Dialog, FormControl, Switch } from 'frappe-ui'
import { reactive, ref, useId, useTemplateRef } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import Stepper from '../enquiry/Stepper.vue'
import Sheet from '../Sheet.vue'
import { notify } from '../trip/notify'
import { toNumber } from '../trip/trip'
import { daysFor, isFixed } from './packages'
import { createPackage } from './usePackages'

const props = defineProps({
  item: { type: Object, default: null },
  save: { type: Function, default: null }, // changes the package that is open
})
const emit = defineEmits(['close', 'saved'])

const currency = window.sysdefaults?.currency || 'INR'
const form = reactive({
  package_name: props.item?.package_name || '',
  destination: props.item?.destination || '',
  nights: 1,
  pricing: props.item?.pricing || 'Fixed price',
  price_per_person: String(props.item?.price_per_person || ''),
  active: Boolean(props.item?.active ?? 1),
  description: props.item?.description || '',
})
const before = JSON.stringify(form)

const formId = useId()
const sheet = useTemplateRef('sheet')
const error = ref('')
const failure = ref('')
const busy = ref(false)
async function submit() {
  if (busy.value) return
  error.value = form.package_name.trim() ? '' : __('Enter a name')
  if (error.value) return sheet.value.scrollToTop()
  busy.value = true
  failure.value = ''
  const { nights, ...rest } = form
  const values = {
    ...rest,
    package_name: form.package_name.trim(),
    destination: form.destination.trim(),
    description: form.description.trim(),
    price_per_person: toNumber(form.price_per_person),
    active: Number(form.active),
  }
  try {
    if (props.item) {
      await props.save((doc) => ({ ...doc, ...values }))
      emit('close')
    } else {
      const saved = await createPackage({ ...values, days: daysFor(nights) })
      emit('saved', saved.name)
    }
    notify.success(__('Package saved'))
  } catch (problem) {
    failure.value = serverMessage(
      problem,
      __('The package could not be saved.'),
    )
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
