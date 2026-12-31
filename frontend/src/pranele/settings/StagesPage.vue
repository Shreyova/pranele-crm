<!-- The stages of enquiries and trip requests, and the reasons one is lost. -->
<template>
  <SettingsPage
    :title="__('Stages and reasons')"
    :page="page"
    :readOnly="!isAdmin()"
  >
    <SharedList
      :title="__('Enquiry stages')"
      desk="crm-lead-status"
      :rows="page.data.lead"
    />
    <SharedList
      :title="__('Trip request stages')"
      desk="crm-deal-status"
      :rows="page.data.deal"
    />
    <SharedList
      :title="__('Reasons a trip is lost')"
      desk="crm-lost-reason"
      :rows="page.data.reasons"
    />
  </SettingsPage>
</template>

<script setup>
import { usersStore } from '@/stores/users'
import { list } from '../api'
import { useCard } from '../today/useToday'
import SettingsPage from './SettingsPage.vue'
import SharedList from './SharedList.vue'
import { byPosition } from './settings'

const { isAdmin } = usersStore()
const stages = async (doctype) =>
  byPosition(await list(doctype, ['name', 'type', 'position']))
const page = useCard(async () => {
  const [lead, deal, reasons] = await Promise.all([
    stages('CRM Lead Status'),
    stages('CRM Deal Status'),
    list('CRM Lost Reason', ['name'], {}, { order_by: 'name asc' }),
  ])
  return { lead, deal, reasons }
})
</script>
