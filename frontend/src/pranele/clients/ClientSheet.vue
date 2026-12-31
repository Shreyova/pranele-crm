<!-- Changes a client's name, numbers and emails. -->
<template>
  <Sheet ref="sheet" :title="__('Edit client')" @close="close">
    <form
      :id="formId"
      novalidate
      class="flex flex-col gap-5"
      @submit.prevent="save"
    >
      <p
        v-if="failure"
        role="alert"
        class="failure whitespace-pre-line rounded-4 px-3 py-2 text-p-base"
      >
        {{ failure }}
      </p>
      <Link
        v-model="form.salutation"
        doctype="Salutation"
        :label="__('Salutation')"
      />
      <FormControl
        v-model="form.first_name"
        required
        :label="__('First name')"
        :error="error"
      />
      <FormControl v-model="form.last_name" :label="__('Last name')" />
      <FormControl
        v-model="form.company_name"
        :label="__('Family / Company')"
      />
      <ContactRows
        v-model:rows="form.phones"
        :title="__('Contact numbers')"
        :label="__('Number')"
        :addLabel="__('Add number')"
        type="tel"
        :warn="phoneWarning"
      />
      <ContactRows
        v-model:rows="form.emails"
        :title="__('Email IDs')"
        :label="__('Email')"
        :addLabel="__('Add email')"
        type="email"
        :warn="emailWarning"
      />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" :disabled="saving" @click="close" />
        <Button
          type="submit"
          variant="solid"
          :form="formId"
          :label="__('Save client')"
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
import Link from '@/components/Controls/Link.vue'
import { Button, Dialog, FormControl } from 'frappe-ui'
import { reactive, ref, useId, useTemplateRef } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import Sheet from '../Sheet.vue'
import { notify } from '../trip/notify'
import ContactRows from './ContactRows.vue'
import {
  contactForm,
  contactValues,
  emailWarning,
  phoneWarning,
} from './clients'

const props = defineProps({
  contact: { type: Object, required: true },
  setFields: { type: Function, required: true },
})
const emit = defineEmits(['close'])

const form = reactive(contactForm(props.contact))
const before = JSON.stringify(form)

const formId = useId()
const sheet = useTemplateRef('sheet')
const error = ref('')
const failure = ref('')
const saving = ref(false)
async function save() {
  if (saving.value) return
  error.value = form.first_name.trim() ? '' : __('Enter a first name')
  if (error.value) return sheet.value.scrollToTop()
  saving.value = true
  failure.value = ''
  try {
    await props.setFields(contactValues(form, props.contact))
    notify.success(__('Client saved'))
    emit('close')
  } catch (problem) {
    failure.value = serverMessage(problem, __('The client could not be saved.'))
    sheet.value.scrollToTop()
  } finally {
    saving.value = false
  }
}

const leaving = ref(false)
function close() {
  if (saving.value) return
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
