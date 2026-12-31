<!-- Everyone the agency has planned a trip for. -->
<template>
  <ListFrame
    v-model:search="search"
    :title="__('All clients')"
    :searchLabel="__('Search name, phone or email')"
    :card="card"
    :total="card.data?.length || 0"
    :shown="rows.length"
    :empty="__('No clients yet. They appear here when you add an enquiry.')"
    @clear="search = ''"
  >
    <template #actions>
      <Button
        variant="solid"
        iconLeft="lucide-plus"
        :label="__('New client')"
        @click="adding = true"
      />
    </template>
    <ListTable
      :columns="[
        __('Name'),
        __('Mobile no.'),
        __('Email address'),
        __('Family / Company'),
        __('Trips'),
        __('Last trip'),
        __('Consent'),
      ]"
      :rows="rows"
      :picked="picked"
      @open="(row) => open(row.name)"
    >
      <template #default="{ row }">
        <td>
          <span class="flex items-center gap-2">
            <Avatar size="sm" :label="row.title" :image="row.image" />
            <button
              type="button"
              class="whole truncate text-left"
              :aria-pressed="picked === row.name"
              @click="picked = row.name"
            >
              {{ row.title }}
            </button>
          </span>
        </td>
        <td>{{ row.mobile_no }}</td>
        <td>{{ row.email_id }}</td>
        <td>{{ row.company_name }}</td>
        <td class="tabular-nums">{{ row.trips || '' }}</td>
        <td>{{ date(row.lastTrip) }}</td>
        <td><ConsentIcons :client="row" /></td>
      </template>
    </ListTable>
    <SidePanel v-if="client" :title="__('Details')" @close="picked = ''">
      <div class="flex flex-col gap-4 text-base text-ink-gray-8">
        <p class="text-base-medium text-ink-gray-9">{{ client.title }}</p>
        <dl class="flex flex-col gap-3">
          <div v-for="[label, value] in details" :key="label">
            <dt class="text-sm text-ink-gray-6">{{ label }}</dt>
            <dd class="break-words text-ink-gray-9">{{ value }}</dd>
          </div>
          <div>
            <dt class="mb-1 text-sm text-ink-gray-6">{{ __('Consent') }}</dt>
            <dd><ConsentIcons :client="client" /></dd>
          </div>
        </dl>
        <div class="flex flex-wrap gap-2">
          <Button
            variant="solid"
            :label="__('Open page')"
            @click="open(client.name)"
          />
          <CallButton :number="client.mobile_no" />
        </div>
      </div>
    </SidePanel>
  </ListFrame>
  <ContactModal v-if="adding" v-model="adding" :contact="{}" />
</template>

<script setup>
import ContactModal from '@/components/Modals/ContactModal.vue'
import { Avatar, Button, dayjs } from 'frappe-ui'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { enquiriesSaved } from '../enquiry/useNewEnquiry'
import { useCard } from '../today/useToday'
import SidePanel from '../trip/SidePanel.vue'
import CallButton from './CallButton.vue'
import ConsentIcons from './ConsentIcons.vue'
import ListFrame from './ListFrame.vue'
import ListTable from './ListTable.vue'
import { searchClients } from './clients'
import { loadClients } from './useClients'

const router = useRouter()
const date = (value) => (value ? dayjs(value).format('D MMM YYYY') : '')

const card = useCard(() => loadClients())
watch(enquiriesSaved, () => card.reload())

const adding = ref(false) // the new client's page opens once it is saved
const search = ref('')
const rows = computed(() => searchClients(card.data || [], search.value))

const picked = ref('')
const client = computed(() =>
  rows.value.find(({ name }) => name === picked.value),
)
const details = computed(() =>
  [
    [__('Mobile no.'), client.value.mobile_no],
    [__('Email address'), client.value.email_id],
    [__('Family / Company'), client.value.company_name],
    [__('Last trip'), date(client.value.lastTrip)],
  ].filter(([, value]) => value),
)
const open = (contactId) =>
  router.push({ name: 'Contact', params: { contactId } })
</script>
