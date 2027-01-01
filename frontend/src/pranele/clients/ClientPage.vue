<!-- One client: how to reach them, what they agreed to, their trips and travellers. -->
<template>
  <RecordFrame :page="page" :back="{ label: __('Clients'), route: 'Contacts' }">
    <template #actions>
      <Button
        variant="solid"
        iconLeft="lucide-plus"
        :label="
          isMobileView ? __('New enquiry') : __('New enquiry for this client')
        "
        @click="openNewEnquiry(enquiryFor(contact))"
      />
      <Dropdown v-if="canDelete" align="end" :options="more">
        <Button
          variant="ghost"
          icon="lucide-ellipsis"
          :aria-label="__('More for this client')"
        />
      </Dropdown>
    </template>

    <div class="flex flex-wrap items-center gap-3">
      <Avatar size="2xl" :label="nameOf(contact)" :image="contact.image" />
      <div class="min-w-0">
        <h1 class="text-2xl-semibold text-ink-gray-9">
          {{ nameOf(contact) }}
        </h1>
        <p class="mt-1 text-base text-ink-gray-7">
          {{
            [contact.mobile_no, contact.email_id].filter(Boolean).join(' · ')
          }}
          <!-- without a record of the family it is only a name -->
          <template v-if="contact.company_name && !family.data">
            <span v-if="contact.mobile_no || contact.email_id"> · </span>
            {{ contact.company_name }}
          </template>
        </p>
      </div>
      <div class="flex flex-wrap gap-2 sm:ml-auto">
        <CallButton :number="contact.mobile_no || contact.phone || ''" />
        <Button
          iconLeft="lucide-download"
          :label="__('Download vCard')"
          @click="downloadCard"
        />
        <Button
          iconLeft="lucide-pencil"
          :label="__('Edit')"
          @click="editing = true"
        />
      </div>
    </div>

    <LinkedRecords :links="links" />
    <TripRows :card="trips" />
    <div ref="travellers">
      <TravellersCard :contact="contact" :setFields="setFields" />
    </div>

    <div class="grid items-start gap-4 lg:grid-cols-2">
      <TripCardBox :title="__('Consent')">
        <div class="flex flex-col items-start gap-3">
          <Switch
            v-for="[field, label] in CONSENTS"
            :key="field"
            :label="label"
            :modelValue="Boolean(contact[field])"
            :disabled="saving"
            @update:modelValue="(on) => agree(field, on)"
          />
        </div>
      </TripCardBox>
      <TripCardBox :title="__('Preferences')">
        <SavedField
          type="textarea"
          :label="__('Food, rooms, seats, pace, things to avoid')"
          :value="contact.preferences"
          :save="(preferences) => setFields({ preferences })"
        />
      </TripCardBox>
      <TripCardBox :title="__('Contact details')">
        <dl class="flex flex-col gap-3 text-base">
          <div>
            <dt class="text-sm text-ink-gray-6">{{ __('Contact numbers') }}</dt>
            <dd
              v-for="row in contact.phone_nos"
              :key="row.name"
              class="text-ink-gray-9"
            >
              {{ row.phone }}
              <span v-if="row.is_primary_mobile_no" class="primary text-sm">
                {{ __('Primary') }}
              </span>
            </dd>
            <dd v-if="!contact.phone_nos?.length">—</dd>
          </div>
          <div>
            <dt class="text-sm text-ink-gray-6">{{ __('Email IDs') }}</dt>
            <dd
              v-for="row in contact.email_ids"
              :key="row.name"
              class="break-words text-ink-gray-9"
            >
              {{ row.email_id }}
              <span v-if="row.is_primary" class="primary text-sm">
                {{ __('Primary') }}
              </span>
            </dd>
            <dd v-if="!contact.email_ids?.length">—</dd>
          </div>
        </dl>
        <SavedField
          class="mt-3"
          type="link"
          doctype="Address"
          :label="__('Address')"
          :value="contact.address"
          :save="(address) => setFields({ address })"
        />
      </TripCardBox>
    </div>
  </RecordFrame>

  <ClientSheet
    v-if="editing"
    :contact="contact"
    :setFields="setFields"
    @close="editing = false"
  />
  <DeleteLinkedDocModal
    v-if="deleting"
    v-model="deleting"
    doctype="Contact"
    :docname="contactId"
    name="Contacts"
  />
</template>

<script setup>
import { isMobileView } from '@/composables/settings'
import DeleteLinkedDocModal from '@/components/DeleteLinkedDocModal.vue'
import { Avatar, Button, Dropdown, Switch, call } from 'frappe-ui'
import { computed, nextTick, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { list } from '../api'
import { familyLink, tripLink } from '../linked'
import LinkedRecords from '../LinkedRecords.vue'
import { serverMessage } from '../enquiry/enquiry'
import { enquiriesSaved, openNewEnquiry } from '../enquiry/useNewEnquiry'
import { useCard } from '../today/useToday'
import { notify } from '../trip/notify'
import SavedField from '../trip/SavedField.vue'
import TripCardBox from '../trip/TripCardBox.vue'
import CallButton from './CallButton.vue'
import ClientSheet from './ClientSheet.vue'
import RecordFrame from './RecordFrame.vue'
import TravellersCard from './TravellersCard.vue'
import TripRows from './TripRows.vue'
import { enquiryFor, nameOf } from './clients'
import { loadClient, loadClientTrips, saveFields } from './useClients'

const props = defineProps({ contactId: { type: String, required: true } })

const CONSENTS = [
  ['consent_messages', __('Agrees to get messages (WhatsApp, email)')],
  ['consent_id', __('Agrees to us keeping ID details')],
]

const page = useCard(() => loadClient(props.contactId))
const contact = computed(() => page.data)

const trips = shallowRef({ data: null })
// the name typed on a contact is only a link if there is a record of it
const family = shallowRef({ data: false })
watch(
  () =>
    contact.value && [contact.value.mobile_no, contact.value.email_id].join(),
  (known) =>
    known != null &&
    (trips.value = useCard(() => loadClientTrips(contact.value))),
)
watch(
  () => contact.value?.company_name,
  (name) => {
    family.value = name
      ? useCard(
          async () =>
            (await list('CRM Organization', ['name'], { name })).length > 0,
        )
      : { data: false }
  },
)
const links = computed(() => [
  ...(family.value.data ? [familyLink(contact.value.company_name)] : []),
  ...(trips.value.data || []).slice(0, 2).map(tripLink),
])
watch(enquiriesSaved, () => trips.value.reload?.())

// from the list of travellers
const route = useRoute()
const travellers = useTemplateRef('travellers')
const arrive = watch(
  () => contact.value && trips.value.data,
  async (ready) => {
    if (!ready) return
    arrive()
    await nextTick()
    if (route.hash === '#travellers') travellers.value?.scrollIntoView()
  },
)

const saving = ref(false)
async function setFields(values) {
  saving.value = true
  try {
    page.data = await saveFields('Contact', props.contactId, values)
  } finally {
    saving.value = false
  }
}
async function agree(field, on) {
  try {
    await setFields({ [field]: on ? 1 : 0 })
  } catch (error) {
    notify.error(serverMessage(error, __('The change could not be saved.')))
  }
}

const downloadCard = () =>
  window.location.assign(
    `/api/method/frappe.contacts.doctype.contact.contact.download_vcard?${new URLSearchParams({ contact: props.contactId })}`,
  )

const canDelete = ref(false)
call('frappe.client.get_doc_permissions', {
  doctype: 'Contact',
  docname: props.contactId,
})
  .then(({ permissions }) => (canDelete.value = Boolean(permissions?.delete)))
  .catch(() => {})
const deleting = ref(false)
const more = [
  {
    label: __('Delete client'),
    icon: 'lucide-trash-2',
    onClick: () => (deleting.value = true),
  },
]

const editing = ref(false)
</script>

<style scoped>
.primary {
  color: var(--pranele-status-green);
}
</style>
