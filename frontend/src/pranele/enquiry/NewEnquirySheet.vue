<!-- A new enquiry, with only the basics of the trip. It becomes a CRM Lead. -->
<template>
  <Sheet
    ref="sheet"
    :title="__('New enquiry')"
    @close="askToClose()"
    @openAutoFocus="focusFirst"
  >
    <form
      class="form flex flex-col gap-4"
      @submit.prevent
      @keydown.enter.capture="onEnter"
      @focusout="onLeave"
    >
      <p role="status" class="sr-only">{{ savedNote }}</p>
      <div
        v-if="failure"
        role="alert"
        class="failure whitespace-pre-line rounded-4 px-3 py-2 text-p-base"
      >
        {{ failure }}
      </div>

      <PhoneField
        ref="phone"
        v-model:number="form.mobile_no"
        v-model:country="form.country"
        data-field="mobile_no"
        :label="__('Mobile No.')"
        :codes="codes"
        :warning="shown('mobile_no')"
      />
      <div class="grid grid-cols-2 items-start gap-3">
        <FormControl
          v-model="form.first_name"
          data-field="first_name"
          :label="__('First Name')"
          required
          :error="left.has('first_name') ? errors.first_name : ''"
        />
        <FormControl v-model="form.last_name" :label="__('Last Name')" />
      </div>
      <FormControl v-model="form.destination" :label="__('Destination')" />
      <div>
        <div class="grid grid-cols-2 items-start gap-3">
          <FormControl
            v-model="form.travel_from"
            type="date"
            :format="DATE"
            :label="__('Travel from')"
            :description="warnings.travel_from"
          />
          <FormControl
            v-model="form.travel_to"
            type="date"
            :format="DATE"
            :label="__('Travel to')"
            :description="warnings.travel_to"
          />
        </div>
        <p v-if="nights" class="mt-1.5 text-sm text-ink-gray-6">
          {{ nights === 1 ? __('1 night') : __('{0} nights', [nights]) }}
        </p>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <Stepper v-model="form.adults" :label="__('Adults')" :min="1" />
        <Stepper v-model="form.children" :label="__('Children')" />
      </div>
      <FormControl
        data-field="budget"
        :modelValue="form.budget"
        :label="__('Budget ({0})', [currency])"
        inputmode="decimal"
        @update:modelValue="setBudget"
      />

      <button
        type="button"
        class="more flex items-center gap-1 self-start rounded-4 text-base-medium text-ink-gray-8"
        :aria-expanded="detailsOpen"
        :aria-controls="detailsId"
        @click="detailsOpen = !detailsOpen"
      >
        <span
          class="size-4"
          :class="detailsOpen ? 'lucide-chevron-down' : 'lucide-chevron-right'"
          aria-hidden="true"
        />
        {{ __('More details') }}
      </button>
      <div v-show="detailsOpen" :id="detailsId" class="flex flex-col gap-4">
        <Link
          v-model="form.source"
          doctype="CRM Lead Source"
          :label="__('Source')"
          :placeholder="__('Select a source')"
        />
        <FormControl
          v-model="form.organization"
          :label="__('Family / Company')"
        />
        <FormControl
          v-model="form.email"
          data-field="email"
          type="email"
          :label="__('Email')"
          :description="shown('email')"
        />
        <FormControl
          v-if="!solo"
          v-model="form.lead_owner"
          type="combobox"
          :label="__('Lead Owner')"
          :options="owners"
        />
        <FormControl
          v-model="form.lead_temperature"
          data-field="lead_temperature"
          type="select"
          :label="__('Lead Temperature')"
          :options="TEMPERATURES"
        />
      </div>
    </form>

    <template #footer>
      <div class="flex flex-wrap items-center justify-end gap-2">
        <Button
          class="mr-auto"
          variant="ghost"
          :label="__('Save and add another')"
          :disabled="saving"
          @click="save({ another: true })"
        />
        <Button
          :label="__('Cancel')"
          :disabled="saving"
          @click="askToClose()"
        />
        <Button
          variant="solid"
          :label="__('Save enquiry')"
          :loading="saving"
          :disabled="saving"
          @click="save()"
        />
      </div>
    </template>
  </Sheet>

  <!-- made when needed: one that was already there is hidden from screen readers
       by the sheet -->
  <Dialog
    v-if="asking"
    v-model:open="asking"
    :title="__('Discard this enquiry?')"
    :message="__('What you typed will be lost.')"
    size="sm"
    :actions="[
      { label: __('Keep editing'), onClick: () => (asking = false) },
      {
        label: __('Discard'),
        variant: 'solid',
        theme: 'red',
        onClick: discard,
      },
    ]"
  />
</template>

<script setup>
import Link from '@/components/Controls/Link.vue'
import { useCrmOnboarding } from '@/composables/onboarding'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/users'
import { useTelemetry } from '@framework/ui/telemetry'
import { useEventListener, useStorage } from '@vueuse/core'
import { Button, Dialog, FormControl, call, toast } from 'frappe-ui'
import { computed, nextTick, reactive, ref, useId, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import { DATE } from '../dates'
import Sheet from '../Sheet.vue'
import { systemNow } from '../today/today'
import { tripRoute } from '../trip/trip'
import PhoneField from './PhoneField.vue'
import Stepper from './Stepper.vue'
import {
  INDIA,
  amountText,
  codeOf,
  emptyEnquiry,
  errorsIn,
  nightsBetween,
  serverMessage,
  toLead,
  warningsIn,
} from './enquiry'
import {
  codes,
  enquiriesSaved,
  enquiryStart,
  loadCodes,
  newEnquiryOpen,
} from './useNewEnquiry'

const TEMPERATURES = [
  { label: __('Not set'), value: '' },
  { label: __('Cold'), value: 'Cold' },
  { label: __('Warm'), value: 'Warm' },
  { label: __('Hot'), value: 'Hot' },
]

const router = useRouter()
const { user } = sessionStore()
const { crmUsers } = usersStore()
const { capture } = useTelemetry()
const { completeStep } = useCrmOnboarding()

// The server returns the people of one's own agency: alone means Solo.
const solo = crmUsers.length <= 1
const owners = crmUsers.map((person) => ({
  label: person.full_name,
  value: person.name,
}))

const { country, currency = 'INR' } = window.sysdefaults || {}
const today = systemNow().format('YYYY-MM-DD')
loadCodes()

let start = enquiryStart.value
// the country has its own field, so a number with its code would show it twice
const localNumber = (number = '') => {
  const own = codeOf(codes.value, country || INDIA.name)
  return own && number.startsWith(own)
    ? number.slice(own.length).trim()
    : number
}
const blank = () => ({
  ...emptyEnquiry({ country, owner: user }),
  ...start,
  mobile_no: localNumber(start.mobile_no),
})
const opened = blank()
const form = reactive({ ...opened })
const code = computed(() => codeOf(codes.value, form.country))
const nights = computed(() => nightsBetween(form.travel_from, form.travel_to))
const errors = computed(() => errorsIn(form))
const warnings = computed(() => warningsIn(form, { code: code.value, today }))

// A field is checked once it has been left, not while it is being filled in.
const left = reactive(new Set())
const shown = (field) => (left.has(field) ? warnings.value[field] : '')
function onLeave(event) {
  const field = event.target.closest('[data-field]')
  if (!field || field.contains(event.relatedTarget)) return
  const check = () => left.add(field.dataset.field)
  // A warning moves the fields below it. Shown during a click, it would move
  // the clicked button away before the mouse is up, and the click would be lost.
  if (pressed) window.addEventListener('click', check, { once: true })
  else check()
}
let pressed = false
useEventListener(window, 'pointerdown', () => (pressed = true), true)
useEventListener(window, ['pointerup', 'pointercancel'], () => {
  pressed = false
})

const detailsId = useId()
const detailsOpen = useStorage(`pranele-enquiry-details:${user}`, false)

const sheet = useTemplateRef('sheet')
const phone = useTemplateRef('phone')
function focusFirst(event) {
  event?.preventDefault()
  phone.value.focus()
}

function setBudget(text) {
  form.budget = amountText(text)
}

// Enter saves from the last field only, so it can't save a half-filled form.
function onEnter(event) {
  const last = detailsOpen.value ? 'lead_temperature' : 'budget'
  if (event.target.closest(`[data-field="${last}"]`)) {
    event.preventDefault()
    event.stopPropagation()
    save()
  }
}

const saving = ref(false)
const failure = ref('')
// the toast is outside the sheet, where a screen reader can't hear it
const savedNote = ref('')

async function save({ another = false } = {}) {
  if (saving.value) return
  for (const field of ['mobile_no', 'first_name', 'email']) left.add(field)
  failure.value = ''
  savedNote.value = ''
  if (errors.value.first_name) {
    await nextTick()
    document.querySelector('input[data-field="first_name"]')?.focus()
    return
  }

  saving.value = true
  try {
    const lead = await call('frappe.client.insert', {
      doc: toLead(form, code.value),
    })
    enquiriesSaved.value++
    capture('lead_created')
    completeStep('create_first_lead', () => {
      localStorage.setItem('firstLead' + user, lead.name)
    })
    toast.success(__('Enquiry saved'), {
      action: { label: __('Open'), onClick: () => openLead(lead.name) },
      // with the sheet still open: beside its buttons, and still clickable
      ...(another && {
        position: 'bottom-left',
        style: { pointerEvents: 'auto' },
      }),
    })
    if (another) {
      start = {} // the next one is for someone else
      Object.assign(opened, blank())
      Object.assign(form, opened)
      left.clear()
      savedNote.value = __('Enquiry saved')
      sheet.value.scrollToTop()
      focusFirst()
    } else {
      newEnquiryOpen.value = false
    }
  } catch (error) {
    failure.value = serverMessage(error)
    sheet.value.scrollToTop()
  } finally {
    saving.value = false
  }
}

const isChanged = () => JSON.stringify(form) !== JSON.stringify(opened)

function openLead(name) {
  if (!isChanged()) newEnquiryOpen.value = false
  router.push(tripRoute('CRM Lead', name))
}

const asking = ref(false)
function askToClose() {
  if (saving.value) return
  if (isChanged()) asking.value = true
  else newEnquiryOpen.value = false
}
function discard() {
  asking.value = false
  newEnquiryOpen.value = false
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
/* the only text under these fields is a warning */
.form :deep([data-slot='description']) {
  color: var(--pranele-status-amber);
}
.more:focus-visible {
  outline: 2px solid var(--pranele-focus);
  outline-offset: 2px;
}
</style>
