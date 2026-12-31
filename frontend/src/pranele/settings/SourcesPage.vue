<!-- Where enquiries come from. -->
<template>
  <SettingsPage :title="__('Lead sources')" :page="page" :readOnly="!isAdmin()">
    <SharedList
      :title="__('Sources')"
      desk="crm-lead-source"
      :rows="page.data"
    />
  </SettingsPage>
</template>

<script setup>
import { usersStore } from '@/stores/users'
import { list } from '../api'
import { useCard } from '../today/useToday'
import SettingsPage from './SettingsPage.vue'
import SharedList from './SharedList.vue'

const { isAdmin } = usersStore()
const page = useCard(() =>
  list('CRM Lead Source', ['name'], {}, { order_by: 'name asc' }),
)
</script>
