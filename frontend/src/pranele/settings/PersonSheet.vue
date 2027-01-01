<!-- Adds a person to the agency; the server makes their login. -->
<template>
  <Sheet ref="sheet" :title="__('Add user')" @close="!busy && $emit('close')">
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
        v-model="form.email"
        type="email"
        required
        :label="__('Email')"
        :description="__('A new person gets an email to set a password.')"
      />
      <FormControl v-model="form.full_name" required :label="__('Full name')" />
      <FormControl
        v-model="form.role"
        type="select"
        :label="__('Role')"
        :options="
          ['Staff', 'Owner'].map((value) => ({ label: __(value), value }))
        "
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
          :label="__('Save user')"
          :loading="busy"
        />
      </div>
    </template>
  </Sheet>
</template>

<script setup>
import { Button, FormControl } from 'frappe-ui'
import { reactive, ref, useId, useTemplateRef } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import Sheet from '../Sheet.vue'
import { notify } from '../trip/notify'
import { addPerson } from './useSettings'

const props = defineProps({ agency: { type: String, required: true } })
const emit = defineEmits(['close', 'saved'])

const formId = useId()
const sheet = useTemplateRef('sheet')
const form = reactive({ email: '', full_name: '', role: 'Staff' })
const busy = ref(false)
const failure = ref('')
async function submit() {
  if (busy.value) return
  busy.value = true
  failure.value = ''
  try {
    const { new_login } = await addPerson({ ...form, agency: props.agency })
    notify.success(
      new_login
        ? __('{0} added. They get an email to set a password.', [
            form.full_name,
          ])
        : __('{0} added', [form.full_name]),
    )
    emit('saved')
  } catch (error) {
    failure.value = serverMessage(error, __('The person could not be added.'))
    sheet.value?.scrollToTop()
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
