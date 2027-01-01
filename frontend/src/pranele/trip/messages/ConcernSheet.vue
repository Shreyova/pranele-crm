<!-- A concern the traveller raised. -->
<template>
  <Sheet :title="__('Add a traveller concern')" @close="close">
    <form
      :id="formId"
      novalidate
      class="flex flex-col gap-4"
      @submit.prevent="submit"
    >
      <FormControl
        v-model="form.issue"
        :label="__('What is the concern')"
        required
        :error="error"
      />
      <FormControl
        v-model="form.details"
        type="textarea"
        :rows="4"
        :label="__('Details')"
      />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" :disabled="busy" @click="close" />
        <Button
          type="submit"
          variant="solid"
          :form="formId"
          :label="__('Save concern')"
          :loading="busy"
        />
      </div>
    </template>
    <Dialog
      v-if="leaving"
      :open="true"
      size="sm"
      :title="__('Discard this concern?')"
      :message="__('It has not been saved.')"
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
import { Button, Dialog, FormControl } from 'frappe-ui'
import { reactive, ref, useId } from 'vue'
import { serverMessage } from '../../enquiry/enquiry'
import Sheet from '../../Sheet.vue'
import { notify } from '../notify'
import { addConcern } from './useMessages'

const props = defineProps({ trip: { type: Object, required: true } })
const emit = defineEmits(['close', 'added'])

const formId = useId()
const form = reactive({ issue: '', details: '' })
const error = ref('')
const busy = ref(false)
async function submit() {
  error.value = form.issue.trim() ? '' : __('Write what the concern is')
  if (error.value || busy.value) return
  busy.value = true
  try {
    await addConcern(props.trip, {
      issue: form.issue.trim(),
      details: form.details.trim(),
    })
    notify.success(__('Concern added'))
    emit('added')
  } catch (failure) {
    error.value = serverMessage(failure, __('The concern could not be saved.'))
  } finally {
    busy.value = false
  }
}

const leaving = ref(false)
function close() {
  if (busy.value) return
  if (form.issue || form.details) leaving.value = true
  else emit('close')
}
</script>
