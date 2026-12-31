<!-- One concern, and what was done about it. -->
<template>
  <div class="flex flex-col gap-4 text-base">
    <div>
      <p class="text-base-medium text-ink-gray-9">{{ concern.issue }}</p>
      <p class="text-sm text-ink-gray-6">
        {{ __(concern.status) }} ·
        {{ formatDate(concern.reported_on, 'D MMM, h:mm a') }}
      </p>
    </div>
    <p
      v-if="concern.details"
      class="whitespace-pre-line break-words text-p-base text-ink-gray-8"
    >
      {{ concern.details }}
    </p>
    <form
      v-if="concern.status === 'Open'"
      novalidate
      class="flex flex-col gap-3"
      @submit.prevent="resolve"
    >
      <FormControl
        v-model="done"
        type="textarea"
        :rows="3"
        required
        :label="__('What was done')"
        :error="error"
      />
      <Button
        class="self-start"
        type="submit"
        variant="solid"
        :label="__('Mark resolved')"
        :loading="busy"
      />
    </form>
    <div v-else>
      <p class="text-sm text-ink-gray-6">
        {{
          __('Resolved {0}', [formatDate(concern.resolved_on, 'D MMM, h:mm a')])
        }}
      </p>
      <p class="whitespace-pre-line break-words text-p-base text-ink-gray-9">
        {{ concern.resolution }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { formatDate } from '@/utils'
import { Button, FormControl } from 'frappe-ui'
import { ref } from 'vue'
import { serverMessage } from '../../enquiry/enquiry'
import { notify } from '../notify'
import { resolveConcern } from './useMessages'

const props = defineProps({ concern: { type: Object, required: true } })
const emit = defineEmits(['resolved'])

const done = ref('')
const error = ref('')
const busy = ref(false)
async function resolve() {
  error.value = done.value.trim() ? '' : __('Write what was done')
  if (error.value || busy.value) return
  busy.value = true
  try {
    await resolveConcern(props.concern.name, done.value.trim())
    notify.success(__('Concern resolved'))
    emit('resolved')
  } catch (failure) {
    error.value = serverMessage(failure, __('This could not be saved.'))
  } finally {
    busy.value = false
  }
}
</script>
