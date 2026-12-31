<!-- Tells that the trip changed after the quote was made, with the way to fix it. -->
<template>
  <div
    role="status"
    class="outdated flex flex-wrap items-center gap-x-4 gap-y-2 rounded-6 px-4 py-3 text-base text-ink-gray-9"
  >
    <span class="lucide-triangle-alert icon size-4" aria-hidden="true" />
    <p class="min-w-60 flex-1">
      {{ __('The quote doesn’t match the trip: {0}.', [differences]) }}
      <template v-if="!draft">
        {{ __('A sent quote stays as it is, so make a new version.') }}
      </template>
    </p>
    <Button
      :label="draft ? __('Update quote') : __('Save as new version')"
      :loading="busy"
      @click="update"
    />
  </div>
</template>

<script setup>
import { Button } from 'frappe-ui'
import { computed, ref } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from './notify'
import { dateRange, followsTrip } from './trip'

const props = defineProps({
  quote: { type: Object, required: true },
  changes: { type: Object, required: true }, // the trip's values, by field
  setFields: { type: Function, required: true },
  makeVersion: { type: Function, required: true },
})

const draft = computed(() => followsTrip(props.quote))
const differences = computed(() => {
  const { quote, changes } = props
  const now = { ...quote, ...changes }
  const say = (label, trip, own) =>
    __('{0} {1} (quote: {2})', [label, trip, own || '—'])
  return [
    'destination' in changes &&
      say(__('destination'), now.destination, quote.destination),
    ('travel_from' in changes || 'travel_to' in changes) &&
      say(
        __('dates'),
        dateRange(now.travel_from, now.travel_to),
        dateRange(quote.travel_from, quote.travel_to),
      ),
    'adults' in changes && say(__('adults'), now.adults, quote.adults || '0'),
    'children' in changes &&
      say(__('children'), now.children, quote.children || '0'),
  ]
    .filter(Boolean)
    .join(', ')
})

const busy = ref(false)
async function update() {
  busy.value = true
  try {
    if (draft.value) {
      await props.setFields(props.quote, props.changes)
      notify.success(__('Quote updated'))
    } else {
      const { version } = await props.makeVersion()
      notify.success(__('Version {0} is ready', [version]))
    }
  } catch (error) {
    notify.error(serverMessage(error, __('The quote could not be updated.')))
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.outdated {
  background: var(--pranele-status-amber-soft);
}
.icon {
  color: var(--pranele-status-amber);
}
</style>
