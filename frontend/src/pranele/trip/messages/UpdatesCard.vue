<!-- The messages the client gets by themselves around and during the trip. -->
<template>
  <TripCardBox :title="__('Trip updates')" hue="violet">
    <div class="flex flex-col gap-3">
      <p v-if="off" class="text-base text-ink-gray-7">
        {{ __('Trip updates are off for the agency') }}
      </p>
      <Switch
        class="self-start"
        :modelValue="Boolean(trip.trip_updates)"
        :label="__('Send the client trip updates')"
        :disabled="off || saving"
        @update:modelValue="turn"
      />
      <p v-if="!off && note" class="text-sm text-ink-gray-6">{{ note }}</p>
      <div v-if="pack || plan" class="flex flex-wrap gap-2">
        <Button
          v-if="pack"
          :label="
            busy === PACK ? __('Sending...') : __('Send trip-start pack now')
          "
          :disabled="Boolean(busy)"
          @click="send(PACK)"
        />
        <Button
          v-if="plan"
          :label="busy === PLAN ? __('Sending...') : __('Send today')"
          :disabled="Boolean(busy)"
          @click="send(PLAN)"
        />
      </div>
    </div>
  </TripCardBox>
</template>

<script setup>
import { Button, Switch } from 'frappe-ui'
import { computed, ref } from 'vue'
import { serverMessage } from '../../enquiry/enquiry'
import { systemNow } from '../../today/today'
import { notify } from '../notify'
import TripCardBox from '../TripCardBox.vue'
import { canSendPack, canSendToday, updatesNote } from './messages'
import { loadUpdateSettings, sendNow } from './useMessages'

const props = defineProps({
  trip: { type: Object, required: true },
  setFields: { type: Function, required: true },
  runIfSaved: { type: Function, required: true },
})
const emit = defineEmits(['sent'])

const PACK = 'Trip-start pack'
const PLAN = 'Daily plan'

const settings = ref(null)
loadUpdateSettings().then((found) => (settings.value = found))
const off = computed(() =>
  Boolean(settings.value && !settings.value.send_trip_updates),
)
const note = computed(() => updatesNote(settings.value))

const today = systemNow().format('YYYY-MM-DD')
const pack = computed(() => canSendPack(props.trip, today))
const plan = computed(() => canSendToday(props.trip, today))

const saving = ref(false)
async function turn(on) {
  saving.value = true
  try {
    await props.setFields(props.trip, { trip_updates: on ? 1 : 0 })
  } catch (error) {
    notify.error(serverMessage(error, __('The change could not be saved.')))
  } finally {
    saving.value = false
  }
}

const busy = ref('')
async function send(kind) {
  busy.value = kind
  try {
    const { status } = await props.runIfSaved(() => sendNow(props.trip, kind))
    if (status === 'Failed') {
      notify.error(__('Could not send. Check the client’s email.'))
    } else notify.success(__('{0} sent to the client', [__(kind)]))
    emit('sent')
  } catch (error) {
    notify.error(serverMessage(error, __('Could not send. Check the client.')))
  } finally {
    busy.value = ''
  }
}
</script>
