<!-- Asks a supplier to hold something for the trip. It is sent at once. -->
<template>
  <Sheet :title="__('Request booking')" @close="askToClose()">
    <form :id="formId" class="flex flex-col gap-4" @submit.prevent="submit">
      <div
        v-if="failure"
        role="alert"
        class="failure whitespace-pre-line rounded-4 px-3 py-2 text-p-base"
      >
        {{ failure }}
      </div>
      <div>
        <Link
          v-model="form.supplier"
          doctype="Travel Supplier"
          :label="__('Supplier')"
          :filters="{ active: 1 }"
          required
        />
        <p v-if="shown.supplier" class="wrong mt-1.5 text-sm">
          {{ shown.supplier }}
        </p>
        <p v-else-if="about" class="mt-1.5 text-sm text-ink-gray-6">
          {{ about }}
        </p>
      </div>
      <FormControl
        v-model="form.service_type"
        type="select"
        :label="__('What to book')"
        required
        :options="SERVICES.map((value) => ({ label: __(value), value }))"
      />
      <div>
        <div class="grid grid-cols-2 items-start gap-3">
          <FormControl
            v-model="form.date_from"
            type="date"
            :format="DATE"
            :label="__('From')"
            :error="shown.date_from"
          />
          <FormControl
            v-model="form.date_to"
            type="date"
            :format="DATE"
            :label="__('To')"
            :error="shown.date_to"
          />
        </div>
        <p
          v-if="form.date_from && !form.date_to"
          class="mt-1.5 text-sm text-ink-gray-6"
        >
          {{
            __('Without an end date, this asks for {0} only.', [
              dateRange(form.date_from),
            ])
          }}
        </p>
        <p v-if="outsideTrip(form, trip)" class="outside mt-1.5 text-sm">
          {{
            __('Outside the trip’s dates ({0})', [
              dateRange(trip.travel_from, trip.travel_to),
            ])
          }}
        </p>
      </div>
      <div>
        <Stepper v-model="form.quantity" :label="__('How many')" :min="1" />
        <p class="mt-1.5 text-sm text-ink-gray-6">
          {{ __('Rooms, cars, guides or people.') }}
        </p>
      </div>
      <FormControl
        v-model="form.details"
        type="textarea"
        :rows="3"
        :label="__('Details')"
        :placeholder="__('For example: Deluxe rooms with breakfast.')"
      />
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button :label="__('Cancel')" :disabled="busy" @click="askToClose()" />
        <Button
          variant="solid"
          type="submit"
          :form="formId"
          :loading="busy"
          :label="__('Send request')"
        />
      </div>
    </template>
    <Dialog
      v-if="leaving"
      :open="true"
      size="sm"
      :title="__('Discard this request?')"
      :message="__('Nothing has been sent to the supplier.')"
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
import { computed, reactive, ref, useId, watch } from 'vue'
import { DATE } from '../../dates'
import { serverMessage } from '../../enquiry/enquiry'
import Stepper from '../../enquiry/Stepper.vue'
import Sheet from '../../Sheet.vue'
import { dateRange } from '../trip'
import {
  SERVICES,
  emptyRequest,
  outsideTrip,
  requestErrors,
  toSend,
} from './bookings'
import { loadSupplier, requestBooking } from './useBookings'

const props = defineProps({ trip: { type: Object, required: true } })
const emit = defineEmits(['close', 'sent'])

const formId = useId()
const form = reactive(emptyRequest(props.trip))
const before = JSON.stringify(form)

const about = ref('')
watch(
  () => form.supplier,
  async (name) => {
    about.value = ''
    if (!name) return
    const supplier = await loadSupplier(name).catch(() => null)
    if (supplier && form.supplier === name) {
      about.value = [__(supplier.supplier_type || ''), supplier.city]
        .filter(Boolean)
        .join(' · ')
    }
  },
)

const tried = ref(false)
const shown = computed(() => (tried.value ? requestErrors(form) : {}))
const busy = ref(false)
const failure = ref('')
async function submit() {
  tried.value = true
  if (busy.value || Object.keys(shown.value).length) return
  busy.value = true
  failure.value = ''
  try {
    const sent = await requestBooking(props.trip.name, toSend(form))
    emit('sent', sent)
  } catch (error) {
    failure.value = serverMessage(error, __('The request could not be sent.'))
  } finally {
    busy.value = false
  }
}

const leaving = ref(false)
function askToClose() {
  if (busy.value) return
  if (JSON.stringify(form) === before) emit('close')
  else leaving.value = true
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
.wrong {
  color: var(--pranele-status-red);
}
.outside {
  color: var(--pranele-status-amber);
}
</style>
