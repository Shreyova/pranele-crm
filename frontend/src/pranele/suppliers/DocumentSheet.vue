<!-- One of a supplier's papers: what it is, the file and until when it is valid. -->
<template>
  <Sheet
    :title="document ? __('Edit document') : __('Add document')"
    @close="!saving && $emit('close')"
  >
    <form
      :id="formId"
      novalidate
      class="flex flex-col gap-4"
      @submit.prevent="submit"
    >
      <FormControl
        v-model="form.document_type"
        type="select"
        required
        :label="__('Document')"
        :options="DOCUMENT_TYPES.map((value) => ({ label: __(value), value }))"
        :error="error"
      />
      <div>
        <p class="mb-1.5 text-sm text-ink-gray-6">{{ __('File') }}</p>
        <div class="flex flex-wrap items-center gap-2">
          <span v-if="form.file" class="min-w-0 truncate text-base">
            {{ form.file.split('/').pop() }}
          </span>
          <!-- private: these can be ID proofs, which only the agency may open -->
          <FileUploader
            :uploadArgs="{
              private: true,
              doctype: 'Travel Supplier',
              docname: supplier,
            }"
            @success="(file) => (form.file = file.file_url)"
            @failure="notify.error(__('The file could not be uploaded.'))"
          >
            <template #default="{ openFileSelector, uploading }">
              <Button
                type="button"
                :loading="uploading"
                :label="form.file ? __('Change file') : __('Choose file')"
                @click="openFileSelector"
              />
            </template>
          </FileUploader>
        </div>
      </div>
      <FormControl
        v-model="form.valid_till"
        type="date"
        :label="__('Valid till')"
      />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button
          v-if="document"
          class="mr-auto"
          theme="red"
          variant="ghost"
          :label="__('Remove')"
          :disabled="saving"
          @click="$emit('save', null)"
        />
        <Button
          :label="__('Cancel')"
          :disabled="saving"
          @click="$emit('close')"
        />
        <Button
          type="submit"
          variant="solid"
          :form="formId"
          :label="__('Save document')"
          :loading="saving"
        />
      </div>
    </template>
  </Sheet>
</template>

<script setup>
import { Button, FileUploader, FormControl } from 'frappe-ui'
import { reactive, ref, useId } from 'vue'
import Sheet from '../Sheet.vue'
import { notify } from '../trip/notify'
import { DOCUMENT_TYPES } from './suppliers'

const props = defineProps({
  supplier: { type: String, required: true },
  document: { type: Object, default: null },
  saving: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'save'])

const formId = useId()
const form = reactive({
  document_type: props.document?.document_type || '',
  file: props.document?.file || '',
  valid_till: props.document?.valid_till || '',
})
const error = ref('')
function submit() {
  error.value = form.document_type ? '' : __('Choose a document')
  if (!error.value && !props.saving) emit('save', { ...form })
}
</script>
