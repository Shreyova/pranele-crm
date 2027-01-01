<!-- What the client asked for, who they are, where it stands and what happened. -->
<template>
  <div class="overview grid items-start gap-4">
    <div class="request min-w-0">
      <TripCardBox :title="__('Trip request')">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SavedField
            :label="__('Destination')"
            :value="facts.destination"
            :save="saver('destination')"
          />
          <SavedField
            type="number"
            :label="__('Budget ({0})', [currency])"
            :value="facts.budget"
            :save="saver('budget')"
          />
          <FormControl
            type="date"
            :format="DATE"
            :label="__('Travel from')"
            :modelValue="dates.travel_from"
            @update:modelValue="(value) => setDate('travel_from', value)"
          />
          <FormControl
            type="date"
            :format="DATE"
            :label="__('Travel to')"
            :modelValue="dates.travel_to"
            :error="
              datesWrong(dates.travel_from, dates.travel_to)
                ? __('End date must be after start date')
                : ''
            "
            @update:modelValue="(value) => setDate('travel_to', value)"
          />
          <Stepper
            :label="__('Adults')"
            :min="1"
            :modelValue="people.adults"
            @update:modelValue="(value) => setPeople('adults', value)"
          />
          <Stepper
            :label="__('Children')"
            :modelValue="people.children"
            @update:modelValue="(value) => setPeople('children', value)"
          />
          <SavedField
            type="link"
            doctype="CRM Lead Source"
            :label="__('Source')"
            :value="facts.source"
            :save="saver('source')"
          />
          <SavedField
            :type="data.deal ? 'link' : 'text'"
            doctype="CRM Organization"
            :label="__('Family / Company')"
            :value="facts.organization"
            :save="saver('organization')"
          />
        </div>
      </TripCardBox>
    </div>

    <!-- CRM's own timeline, with its own heading and its menu to add a note -->
    <section
      :aria-label="__('Activity')"
      class="activity-box flex min-w-0 flex-col overflow-hidden rounded-6 bg-surface-elevation-1"
    >
      <!-- its email box reads the address once, when it is made -->
      <Activities
        v-if="timelineReady"
        ref="activities"
        :key="record.name"
        :doctype="record.doctype"
        :docname="record.name"
        :tabs="ACTIVITY"
        embedded
      />
    </section>

    <div class="side flex min-w-0 flex-col gap-4">
      <TripCardBox :title="__('Client')" hue="pink">
        <div class="flex flex-col gap-1 text-base text-ink-gray-8">
          <component
            :is="client.contact ? RouterLink : 'span'"
            class="text-base-medium text-ink-gray-9"
            v-bind="
              client.contact
                ? {
                    to: {
                      name: 'Contact',
                      params: { contactId: client.contact },
                    },
                  }
                : {}
            "
          >
            {{ client.name }}
          </component>
          <span>{{ client.mobile || __('No mobile number') }}</span>
          <span class="truncate">{{ client.email || __('No email') }}</span>
        </div>
        <div class="mt-3 flex gap-2">
          <Button
            v-if="callEnabled && client.mobile"
            iconLeft="lucide-phone"
            :label="__('Call')"
            @click="makeCall(client.mobile)"
          />
          <Button
            v-if="client.email"
            iconLeft="lucide-mail"
            :label="__('Email')"
            @click="openEmail()"
          />
        </div>
      </TripCardBox>

      <TripCardBox v-if="data.deal" :title="__('Status')" hue="teal">
        <div class="flex flex-col gap-4">
          <SavedField
            :key="asked"
            type="select"
            :label="__('Trip request status')"
            :options="dealStatuses"
            :value="data.deal.status"
            :save="setDealStatus"
          />
          <template v-if="data.trip">
            <SavedField
              type="select"
              :label="__('Trip status')"
              :options="TRIP_STATUSES"
              :value="data.trip.status"
              :save="(status) => setFields(data.trip, { status })"
            />
            <SavedField
              type="number"
              :label="__('Agreed price ({0})', [currency])"
              :value="data.trip.selling_price"
              :save="(selling_price) => setFields(data.trip, { selling_price })"
            />
            <SavedField
              :label="__('Invoice number')"
              :value="data.trip.invoice_number"
              :save="
                (invoice_number) => setFields(data.trip, { invoice_number })
              "
            />
          </template>
          <template v-else>
            <SavedField
              type="date"
              :label="__('Expected closure date')"
              :value="data.deal.expected_closure_date"
              :save="saver('expected_closure_date')"
            />
            <SavedField
              :label="__('Next step')"
              :value="data.deal.next_step"
              :save="saver('next_step')"
            />
          </template>
        </div>
      </TripCardBox>

      <TripCardBox
        v-if="data.quote || data.trip"
        :title="__('Details')"
        hue="amber"
      >
        <TripDetails :quote="data.quote" :trip="data.trip" />
      </TripCardBox>
    </div>
  </div>

  <LostReasonModal
    v-if="lost"
    :modelValue="true"
    doctype="CRM Deal"
    @save="lost.save"
    @cancel="lost.cancel"
  />
</template>

<script setup>
import Activities from '@/components/Activities/Activities.vue'
import LostReasonModal from '@/components/Modals/LostReasonModal.vue'
import { callEnabled } from '@/composables/telephony'
import { globalStore } from '@/stores/global'
import { Button, FormControl } from 'frappe-ui'
import {
  computed,
  onBeforeUnmount,
  reactive,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import { RouterLink } from 'vue-router'
import { DATE } from '../dates'
import { serverMessage } from '../enquiry/enquiry'
import Stepper from '../enquiry/Stepper.vue'
import { statusWord } from '../words'
import { notify } from './notify'
import SavedField from './SavedField.vue'
import TripCardBox from './TripCardBox.vue'
import TripDetails from './TripDetails.vue'
import { datesWrong, recordFor } from './trip'

const props = defineProps({
  data: { type: Object, required: true },
  facts: { type: Object, required: true },
  currency: { type: String, required: true },
  setFields: { type: Function, required: true },
  timelineReady: { type: Boolean, default: false },
})
const emit = defineEmits(['won'])

const ACTIVITY = [{ name: 'Activity', value: 'activity' }]
const TRIP_STATUSES = ['Planned', 'Under way', 'Completed', 'Cancelled'].map(
  (value) => ({ label: statusWord('Trip', value), value }),
)
const { makeCall } = globalStore()

// a trip's timeline is its trip request's: that is where people write
const record = computed(() => props.data.deal || props.data.lead)
const activities = useTemplateRef('activities')
const openEmail = () => activities.value?.emailBox?.openEmailBox()

const saver = (field) => (value) =>
  props.setFields(recordFor(props.data, field), { [field]: value })

async function save(values) {
  const field = Object.keys(values)[0]
  try {
    await props.setFields(recordFor(props.data, field), values)
  } catch (error) {
    notify.error(serverMessage(error, __('The change could not be saved.')))
    resetDates()
    resetPeople()
  }
}

// both dates are saved together, once they fit: moving a trip to a later month
// passes through an end date before the start date
const dates = reactive({ travel_from: '', travel_to: '' })
function resetDates() {
  dates.travel_from = props.facts.travel_from
  dates.travel_to = props.facts.travel_to
}
watch(() => [props.facts.travel_from, props.facts.travel_to], resetDates, {
  immediate: true,
})
function setDate(field, value) {
  value ||= ''
  if (dates[field] === value) return
  dates[field] = value
  if (!datesWrong(dates.travel_from, dates.travel_to)) save({ ...dates })
}

// tapping + three times is one change
const people = reactive({ adults: 1, children: 0 })
let waiting
function resetPeople() {
  people.adults = props.facts.adults || 1
  people.children = props.facts.children
}
watch(() => [props.facts.adults, props.facts.children], resetPeople, {
  immediate: true,
})
function setPeople(field, value) {
  people[field] = value
  clearTimeout(waiting)
  waiting = setTimeout(savePeople, 600)
}
function savePeople() {
  clearTimeout(waiting)
  waiting = null
  save({ ...people })
}
// leaving the tab doesn't wait: the quote may be sent from the next one
onBeforeUnmount(() => waiting && savePeople())

const client = computed(() => {
  const { lead, deal, contacts } = props.data
  const main = contacts.find((contact) => contact.is_primary) || contacts[0]
  const own = deal || lead
  return {
    contact: main?.name,
    name: main?.full_name || props.facts.title,
    mobile: main?.mobile_no || own.mobile_no,
    email: main?.email || own.email,
  }
})

const dealStatuses = computed(() =>
  Object.keys(props.data.statuses.deal).map((value) => ({
    label: statusWord('CRM Deal', value),
    value,
  })),
)
const lost = ref(null)
const asked = ref(0) // remounts the status field after a cancelled question
async function setDealStatus(status) {
  const type = props.data.statuses.deal[status]
  if (type === 'Lost') {
    const reason = await new Promise((resolve) => {
      lost.value = { save: resolve, cancel: () => resolve(null) }
    })
    lost.value = null
    if (!reason) return asked.value++
    return props.setFields(props.data.deal, { status, ...reason })
  }
  await props.setFields(props.data.deal, { status })
  if (type === 'Won') emit('won')
}
</script>

<style scoped>
.overview {
  grid-template: 'request' 'side' 'activity' / minmax(0, 1fr);
}
@container trip (min-width: 860px) {
  .overview {
    grid-template:
      'request side' auto
      'activity side' 1fr
      / minmax(0, 1fr) 320px;
  }
}
.request {
  grid-area: request;
}
.side {
  grid-area: side;
}
.activity-box {
  grid-area: activity;
  height: 560px;
  box-shadow: var(--pranele-shadow-card);
}
/* the timeline's own heading, as the header of a TripCardBox */
.activity-box > :deep(:first-child) {
  min-height: 44px;
  margin: 0 0 12px;
  padding: 8px 16px;
  border-bottom: 1px solid var(--outline-gray-1);
  background: var(--pranele-status-violet-soft);
}
.activity-box > :deep(:first-child > :first-child) {
  font-size: 14px;
  font-weight: 500;
  color: var(--pranele-status-violet);
}
</style>
