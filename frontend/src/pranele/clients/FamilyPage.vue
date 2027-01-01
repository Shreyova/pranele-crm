<!-- One family or company, with its clients and their trips. -->
<template>
  <RecordFrame
    :page="page"
    :back="{ label: __('Families and companies'), route: 'Organizations' }"
  >
    <div class="flex flex-wrap items-center gap-3">
      <Avatar
        size="2xl"
        shape="square"
        :label="title"
        :image="page.data.organization_logo"
      />
      <div class="min-w-0">
        <h1 class="text-2xl-semibold text-ink-gray-9">{{ title }}</h1>
        <p v-if="page.data.website" class="mt-1 text-base text-ink-gray-7">
          {{ page.data.website }}
        </p>
      </div>
    </div>
    <LinkedRecords :links="links" />
    <TripCardBox
      :title="
        clients.data
          ? __('Clients ({0})', [clients.data.length])
          : __('Clients')
      "
    >
      <CardList :card="clients" :empty="__('No clients yet.')">
        <li v-for="row in clients.data" :key="row.name">
          <RouterLink
            class="entry"
            :to="{ name: 'Contact', params: { contactId: row.name } }"
          >
            <Avatar size="sm" :label="row.title" :image="row.image" />
            <span class="min-w-32 flex-1 truncate">{{ row.title }}</span>
            <span class="text-ink-gray-7">{{ row.mobile_no }}</span>
            <span class="text-ink-gray-7">{{ row.email_id }}</span>
          </RouterLink>
        </li>
      </CardList>
    </TripCardBox>
    <TripRows :card="trips" />
    <TripCardBox :title="__('Details')">
      <div class="grid gap-4 sm:grid-cols-2">
        <SavedField
          :label="__('Website')"
          :value="page.data.website"
          :save="(website) => setFields({ website })"
        />
        <SavedField
          type="link"
          doctype="Address"
          :label="__('Address')"
          :value="page.data.address"
          :save="(address) => setFields({ address })"
        />
      </div>
    </TripCardBox>
  </RecordFrame>
</template>

<script setup>
import { Avatar } from 'frappe-ui'
import { computed } from 'vue'
import { clientLink, tripLink } from '../linked'
import LinkedRecords from '../LinkedRecords.vue'
import { useCard } from '../today/useToday'
import CardList from '../trip/messages/CardList.vue'
import SavedField from '../trip/SavedField.vue'
import TripCardBox from '../trip/TripCardBox.vue'
import RecordFrame from './RecordFrame.vue'
import TripRows from './TripRows.vue'
import {
  loadClients,
  loadFamily,
  loadFamilyTrips,
  saveFields,
} from './useClients'

const props = defineProps({ organizationId: { type: String, required: true } })

const page = useCard(() => loadFamily(props.organizationId))
const title = computed(() => page.data.organization_name || page.data.name)
const clients = useCard(() =>
  loadClients({ company_name: props.organizationId }),
)
const trips = useCard(() => loadFamilyTrips(props.organizationId))
const links = computed(() => [
  ...(clients.data || [])
    .slice(0, 3)
    .map((row) => clientLink(row.name, row.title)),
  ...(trips.data || []).slice(0, 2).map(tripLink),
])

async function setFields(values) {
  page.data = await saveFields('CRM Organization', props.organizationId, values)
}
</script>

<style scoped>
.entry {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  min-height: var(--pranele-size-row);
  padding: 8px;
  font-size: 14px;
  color: var(--pranele-text);
}
.entry:hover {
  background: var(--pranele-surface-hover);
}
.entry:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
</style>
