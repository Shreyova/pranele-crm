<!-- One traveller, filled in where the row is. -->
<template>
  <form
    novalidate
    class="flex flex-col gap-3 py-1"
    @submit.prevent="submit"
    @keydown.esc.stop="$emit('close')"
  >
    <div class="grid gap-3 sm:grid-cols-3">
      <FormControl
        v-model="form.traveller_name"
        required
        :label="__('Traveller name')"
        :error="error"
      />
      <FormControl
        v-model="form.relation"
        type="select"
        :label="__('Relation')"
        :options="options(RELATIONS)"
      />
      <FormControl
        v-model="form.date_of_birth"
        type="date"
        :format="DATE"
        :label="__('Date of birth')"
      />
      <template v-if="seesIds">
        <FormControl
          v-model="form.id_type"
          type="select"
          :label="__('ID type')"
          :options="options(ID_TYPES)"
        />
        <FormControl v-model="form.id_number" :label="__('ID number')" />
        <FormControl
          v-model="form.id_expiry"
          type="date"
          :format="DATE"
          :label="__('ID expiry')"
        />
      </template>
    </div>
    <div v-if="seesIds" class="flex flex-wrap items-center gap-2">
      <!-- private: only the agency may open an ID -->
      <FileUploader
        :fileTypes="['image/*', '.pdf']"
        :uploadArgs="{ private: true, doctype: 'Contact', docname: contact }"
        @success="(file) => (form.id_photo = file.file_url)"
        @failure="notify.error(__('The file could not be uploaded.'))"
      >
        <template #default="{ openFileSelector, uploading }">
          <Button
            type="button"
            :loading="uploading"
            :label="form.id_photo ? __('Change ID photo') : __('Add ID photo')"
            @click="openFileSelector"
          />
        </template>
      </FileUploader>
      <template v-if="form.id_photo">
        <span class="truncate text-sm text-ink-gray-6">
          {{ form.id_photo.split('/').pop() }}
        </span>
        <Button
          type="button"
          variant="ghost"
          :label="__('Remove')"
          @click="form.id_photo = ''"
        />
      </template>
    </div>
    <p v-if="failure" role="alert" class="failure text-p-sm">{{ failure }}</p>
    <div class="flex gap-2">
      <Button
        type="submit"
        variant="solid"
        :label="__('Save traveller')"
        :loading="saving"
      />
      <Button
        type="button"
        :label="__('Cancel')"
        :disabled="saving"
        @click="$emit('close')"
      />
    </div>
  </form>
</template>

<script setup>
import { Button, FileUploader, FormControl } from 'frappe-ui'
import { reactive, ref } from 'vue'
import { DATE } from '../dates'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from '../trip/notify'
import { ID_TYPES, RELATIONS, travellerForm } from './clients'

const props = defineProps({
  traveller: { type: Object, default: null },
  contact: { type: String, required: true },
  seesIds: { type: Boolean, required: true },
  save: { type: Function, required: true },
})
const emit = defineEmits(['close'])

const options = (values) => [
  { label: __('Not set'), value: '' },
  ...values.map((value) => ({ label: __(value), value })),
]

const form = reactive(travellerForm(props.traveller))
const error = ref('')
const failure = ref('')
const saving = ref(false)
async function submit() {
  error.value = form.traveller_name.trim() ? '' : __('Enter a name')
  if (error.value || saving.value) return
  saving.value = true
  failure.value = ''
  try {
    const values = {
      ...form,
      traveller_name: form.traveller_name.trim(),
      id_number: form.id_number.trim(),
    }
    if (!props.seesIds) {
      for (const field of Object.keys(values)) {
        if (field.startsWith('id_')) delete values[field]
      }
    }
    await props.save(values)
    notify.success(__('Traveller saved'))
    emit('close')
  } catch (problem) {
    failure.value = serverMessage(
      problem,
      __('The traveller could not be saved.'),
    )
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
}
</style>
