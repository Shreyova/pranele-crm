<!--
  The day plan of one date. It has its own Save, because every save makes a new
  version for the client to approve and, during the trip, can message them.
-->
<template>
  <div class="border-b px-4 py-3">
    <form
      v-if="editing"
      class="flex flex-col gap-3"
      @submit.prevent="submit"
      @keydown.esc="editing = false"
    >
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormControl v-model="form.title" :label="__('Title')" />
        <FormControl v-model="form.hotel" :label="__('Hotel')" />
        <FormControl
          v-for="[field, label] in LONG"
          :key="field"
          v-model="form[field]"
          type="textarea"
          :rows="2"
          :label="label"
        />
        <FormControl
          v-model="form.meals"
          type="select"
          :label="__('Meals')"
          :options="MEALS"
        />
        <div>
          <span class="mb-1.5 block text-sm text-ink-gray-6">
            {{ __('Photo') }}
          </span>
          <div class="flex items-center gap-2">
            <img
              v-if="form.photo"
              :src="form.photo"
              alt=""
              class="size-12 rounded-4 object-cover"
            />
            <!-- public: clients see the photo without signing in -->
            <FileUploader
              :private="false"
              :fileTypes="['image/*']"
              @success="(file) => (form.photo = file.file_url)"
            >
              <template #default="{ openFileSelector, uploading }">
                <Button
                  type="button"
                  :loading="uploading"
                  :label="form.photo ? __('Change photo') : __('Add photo')"
                  @click="openFileSelector"
                />
              </template>
            </FileUploader>
            <Button
              v-if="form.photo"
              type="button"
              variant="ghost"
              :label="__('Remove')"
              @click="form.photo = ''"
            />
          </div>
        </div>
      </div>
      <p v-if="tellsClient" class="note rounded-4 px-3 py-2 text-p-sm">
        {{
          __(
            'This trip is under way. Saving a change to today or later can send the client a message.',
          )
        }}
      </p>
      <div class="flex justify-end gap-2">
        <Button
          type="button"
          :label="__('Cancel')"
          :disabled="busy"
          @click="editing = false"
        />
        <Button
          type="submit"
          variant="solid"
          :label="__('Save day')"
          :loading="busy"
        />
      </div>
    </form>

    <div v-else class="flex items-start gap-3">
      <img
        v-if="plan?.photo"
        :src="plan.photo"
        alt=""
        class="size-16 shrink-0 rounded-4 object-cover"
      />
      <div class="min-w-0 flex-1 text-base text-ink-gray-8">
        <p v-if="plan?.title" class="text-base-medium text-ink-gray-9">
          {{ plan.title }}
        </p>
        <p
          v-for="[label, value] in facts"
          :key="label"
          class="whitespace-pre-line text-p-base"
        >
          <span class="text-ink-gray-6">{{ label }}:</span> {{ value }}
        </p>
        <p v-if="!plan?.title && !facts.length" class="text-ink-gray-6">
          {{ __('No plan for this day yet') }}
        </p>
      </div>
      <Button
        size="sm"
        :label="plan ? __('Edit plan') : __('Add plan')"
        @click="edit"
      />
    </div>
  </div>
</template>

<script setup>
import { Button, FileUploader, FormControl } from 'frappe-ui'
import { computed, reactive, ref } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from './notify'
import { PLAN_FIELDS } from './trip'

const props = defineProps({
  plan: { type: Object, default: null },
  tellsClient: { type: Boolean, default: false },
  save: { type: Function, required: true },
})

const LONG = [
  ['places', __('Places')],
  ['sightseeing', __('Sightseeing')],
  ['transfers', __('Transfers')],
  ['notes', __('Notes')],
]
const MEALS = [
  { label: __('Not set'), value: '' },
  ...['Breakfast', 'Breakfast and dinner', 'All meals', 'None'].map(
    (value) => ({ label: __(value), value }),
  ),
]

const facts = computed(() =>
  [
    ...LONG.slice(0, 3),
    ['hotel', __('Hotel')],
    ['meals', __('Meals')],
    ['notes', __('Notes')],
  ]
    .map(([field, label]) => [
      label,
      field === 'meals' ? __(props.plan?.meals || '') : props.plan?.[field],
    ])
    .filter(([, value]) => value),
)

const editing = ref(false)
const busy = ref(false)
const form = reactive({})
function edit() {
  for (const field of PLAN_FIELDS) form[field] = props.plan?.[field] || ''
  editing.value = true
}
async function submit() {
  busy.value = true
  try {
    await props.save({ ...form })
    editing.value = false
  } catch (error) {
    notify.error(serverMessage(error, __('The day could not be saved.')))
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.note {
  color: var(--pranele-status-amber);
  background: var(--pranele-status-amber-soft);
}
</style>
