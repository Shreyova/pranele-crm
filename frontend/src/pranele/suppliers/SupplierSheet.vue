<!-- Adds a supplier, or changes one. -->
<template>
  <Sheet
    ref="sheet"
    :title="supplier ? __('Edit supplier') : __('New supplier')"
    @close="close"
  >
    <form
      :id="formId"
      novalidate
      class="form flex flex-col gap-6"
      @submit.prevent="save"
      @change="checked = true"
    >
      <div
        v-if="failure"
        role="alert"
        class="failure whitespace-pre-line rounded-4 px-3 py-2 text-p-base"
      >
        {{ failure }}
      </div>
      <fieldset
        v-for="group in groups"
        :key="group.title"
        class="flex flex-col gap-4"
      >
        <legend class="mb-3 text-base-medium text-ink-gray-9">
          {{ group.title }}
        </legend>
        <template v-for="[field, label, options] in group.fields" :key="field">
          <Switch
            v-if="field === 'active'"
            v-model="form.active"
            class="self-start"
            :label="label"
          />
          <FormControl
            v-else
            v-model="form[field]"
            :type="options?.type || 'text'"
            :rows="options?.type === 'textarea' ? 3 : undefined"
            :options="options?.options"
            :label="label"
            :required="options?.required"
            :error="tried ? errors[field] : ''"
            :description="warnings[field]"
          />
        </template>
      </fieldset>
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" :disabled="saving" @click="close" />
        <Button
          type="submit"
          variant="solid"
          :form="formId"
          :label="__('Save supplier')"
          :loading="saving"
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
import { usersStore } from '@/stores/users'
import { Button, Dialog, FormControl, Switch } from 'frappe-ui'
import { computed, reactive, ref, useId, useTemplateRef } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import Sheet from '../Sheet.vue'
import { notify } from '../trip/notify'
import {
  CONTACT_FIELDS,
  PAYMENT_FIELDS,
  TYPES,
  changesIn,
  errorsIn,
  formOf,
  warningsIn,
} from './suppliers'
import { saveSupplier } from './useSuppliers'

const props = defineProps({
  supplier: { type: Object, default: null },
  type: { type: String, default: '' },
  // whether the person may see and change the bank details
  payment: { type: Boolean, default: undefined },
})
const emit = defineEmits(['close', 'saved'])

const { isManager } = usersStore()
const mayPay = props.supplier ? props.payment : isManager()

const contact = Object.fromEntries(
  CONTACT_FIELDS.map(([field, label]) => [field, __(label)]),
)
const pick = (...fields) => fields.map((field) => [field, contact[field]])
const groups = [
  {
    title: __('Basics'),
    fields: [
      ['supplier_name', __('Supplier name'), { required: true }],
      [
        'supplier_type',
        __('Type'),
        {
          type: 'select',
          required: true,
          options: Object.keys(TYPES).map((value) => ({
            label: __(value),
            value,
          })),
        },
      ],
      ['active', __('Active')],
    ],
  },
  {
    title: __('Contact details'),
    fields: pick('contact_person', 'phone', 'whatsapp', 'email'),
  },
  {
    title: __('Address'),
    fields: [
      ['address', contact.address, { type: 'textarea' }],
      ...pick('city', 'district', 'state'),
    ],
  },
  {
    title: __('Payment details'),
    fields: [
      ['gst_number', __('GST number')],
      ...(mayPay
        ? PAYMENT_FIELDS.map(([field, label]) => [field, __(label)])
        : []),
    ],
  },
  {
    title: __('Notes'),
    fields: [['notes', __('Notes'), { type: 'textarea' }]],
  },
]

const before = formOf(props.supplier || { supplier_type: props.type })
const form = reactive({ ...before })
const errors = computed(() => errorsIn(form))
const warnings = computed(() => (checked.value ? warningsIn(form) : {}))

// checked once a field has been left, not while the first one is filled in
const checked = ref(Boolean(props.supplier))

const formId = useId()
const sheet = useTemplateRef('sheet')
const tried = ref(false)
const saving = ref(false)
const failure = ref('')
async function save() {
  tried.value = true
  checked.value = true
  if (saving.value) return
  if (Object.keys(errors.value).length) return sheet.value.scrollToTop()
  const changes = changesIn(
    form,
    props.supplier ? before : formOf({ active: 0 }),
  )
  if (!props.supplier) changes.active = Number(form.active)
  if (!Object.keys(changes).length) return emit('close')
  saving.value = true
  failure.value = ''
  try {
    const saved = await saveSupplier(props.supplier?.name, changes)
    notify.success(props.supplier ? __('Supplier saved') : __('Supplier added'))
    emit('saved', saved.name)
  } catch (error) {
    failure.value = serverMessage(error, __('The supplier could not be saved.'))
    sheet.value.scrollToTop()
  } finally {
    saving.value = false
  }
}

const leaving = ref(false)
function close() {
  if (saving.value) return
  if (Object.keys(changesIn(form, before)).length) leaving.value = true
  else emit('close')
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
/* the only text under these fields is a warning */
.form :deep([data-slot='description']) {
  color: var(--pranele-status-amber);
}
</style>
