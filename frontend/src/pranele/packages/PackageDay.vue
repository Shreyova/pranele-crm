<!-- One day of a package. Each field saves when it is left. -->
<template>
  <TripCardBox
    :title="
      [__('Day {0}', [day.day_number]), day.title].filter(Boolean).join(' · ')
    "
  >
    <template #actions>
      <Dropdown align="end" :options="menu">
        <Button
          size="sm"
          variant="ghost"
          icon="lucide-ellipsis"
          :aria-label="__('More for day {0}', [day.day_number])"
        />
      </Dropdown>
    </template>
    <div class="grid gap-3 sm:grid-cols-2">
      <SavedField
        v-for="[field, label, type, options] in FIELDS"
        :key="field"
        :label="label"
        :type="type"
        :options="options"
        :value="day[field]"
        :save="(value) => save({ [field]: value })"
      />
      <div>
        <span class="mb-1.5 block text-sm text-ink-gray-6">
          {{ __('Photo') }}
        </span>
        <div class="flex items-center gap-2">
          <img
            v-if="day.photo"
            :src="day.photo"
            alt=""
            class="size-12 rounded-4 object-cover"
          />
          <!-- public: clients see the photo without signing in -->
          <FileUploader
            :private="false"
            :fileTypes="['image/*']"
            @success="(file) => savePhoto(file.file_url)"
            @failure="notify.error(__('The photo could not be uploaded.'))"
          >
            <template #default="{ openFileSelector, uploading }">
              <Button
                :loading="uploading"
                :label="day.photo ? __('Change photo') : __('Add photo')"
                @click="openFileSelector"
              />
            </template>
          </FileUploader>
          <Button
            v-if="day.photo"
            variant="ghost"
            :label="__('Remove')"
            @click="savePhoto('')"
          />
        </div>
      </div>
    </div>
  </TripCardBox>
</template>

<script setup>
import { Button, Dropdown, FileUploader } from 'frappe-ui'
import { computed } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from '../trip/notify'
import SavedField from '../trip/SavedField.vue'
import TripCardBox from '../trip/TripCardBox.vue'

const props = defineProps({
  day: { type: Object, required: true },
  first: { type: Boolean, default: false },
  last: { type: Boolean, default: false },
  save: { type: Function, required: true },
})
const emit = defineEmits(['move', 'remove'])

const FIELDS = [
  ['title', __('Title'), 'text'],
  ['hotel', __('Hotel'), 'text'],
  ['places', __('Places'), 'textarea'],
  ['sightseeing', __('Sightseeing'), 'textarea'],
  ['transfers', __('Transfers'), 'textarea'],
  ['notes', __('Notes'), 'textarea'],
  [
    'meals',
    __('Meals'),
    'select',
    [
      { label: __('Not set'), value: '' },
      ...['Breakfast', 'Breakfast and dinner', 'All meals', 'None'].map(
        (value) => ({ label: __(value), value }),
      ),
    ],
  ],
]

const menu = computed(() =>
  [
    !props.first && {
      label: __('Move up'),
      icon: 'lucide-arrow-up',
      onClick: () => emit('move', -1),
    },
    !props.last && {
      label: __('Move down'),
      icon: 'lucide-arrow-down',
      onClick: () => emit('move', 1),
    },
    {
      label: __('Delete'),
      icon: 'lucide-trash-2',
      onClick: () => emit('remove'),
    },
  ].filter(Boolean),
)

async function savePhoto(photo) {
  try {
    await props.save({ photo })
  } catch (error) {
    notify.error(serverMessage(error, __('The photo could not be saved.')))
  }
}
</script>
