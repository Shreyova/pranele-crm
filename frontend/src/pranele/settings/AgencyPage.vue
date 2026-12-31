<!-- The agency's own details, as clients see them on quotes and trips. -->
<template>
  <SettingsPage
    :title="__('Agency')"
    :page="page"
    :failure="failure"
    :readOnly="Boolean(page.data?.name) && !mayEdit"
    :changed="changed"
  >
    <template v-if="page.data?.name && mayEdit" #actions>
      <Button
        variant="solid"
        :label="__('Save')"
        :disabled="!changed"
        :loading="saving"
        @click="save"
      />
    </template>
    <ManyAgencies v-if="!page.data.name" />
    <TripCardBox v-else :title="__('Details')">
      <template #actions>
        <span class="status rounded-full px-2 py-0.5 text-sm" :style="look">
          {{ __(page.data.status) }}
        </span>
      </template>
      <form class="flex flex-col gap-4 py-1" novalidate @submit.prevent="save">
        <div class="flex items-center gap-3">
          <img
            v-if="form.logo"
            :src="form.logo"
            :alt="__('Logo')"
            class="h-14 max-w-40 rounded-4 border object-contain p-1"
          />
          <span v-else class="text-base text-ink-gray-6">
            {{ __('No logo') }}
          </span>
          <template v-if="mayEdit">
            <!-- public: clients see the logo without signing in -->
            <FileUploader
              :private="false"
              :fileTypes="['image/*']"
              @success="(file) => (form.logo = file.file_url)"
              @failure="notify.error(__('The file could not be uploaded.'))"
            >
              <template #default="{ openFileSelector, uploading }">
                <Button
                  type="button"
                  :loading="uploading"
                  :label="form.logo ? __('Change logo') : __('Add logo')"
                  @click="openFileSelector"
                />
              </template>
            </FileUploader>
            <Button
              v-if="form.logo"
              type="button"
              variant="ghost"
              :label="__('Remove')"
              @click="form.logo = ''"
            />
          </template>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <FormControl
            v-for="[field, label, type] in inputs"
            :key="field"
            v-model="form[field]"
            :type="type || 'text'"
            :label="label"
            :required="field === 'agency_name'"
            :disabled="!mayEdit"
          />
        </div>
        <FormControl
          v-model="form.address"
          type="textarea"
          :rows="3"
          :label="__('Address')"
          :disabled="!mayEdit"
        />
        <button type="submit" class="hidden" />
      </form>
    </TripCardBox>
  </SettingsPage>
</template>

<script setup>
import { usersStore } from '@/stores/users'
import { Button, FileUploader, FormControl } from 'frappe-ui'
import { computed } from 'vue'
import { notify } from '../trip/notify'
import TripCardBox from '../trip/TripCardBox.vue'
import ManyAgencies from './ManyAgencies.vue'
import SettingsPage from './SettingsPage.vue'
import { useAgency, useSettingsForm } from './useSettings'

const mayEdit = usersStore().isManager()
const page = useAgency()
const { form, changed, saving, failure, save } = useSettingsForm(page, {
  agency_name: '',
  logo: '',
  gst_number: '',
  phone: '',
  email: '',
  address: '',
})
const inputs = [
  ['agency_name', __('Agency name')],
  ['gst_number', __('GST number')],
  ['phone', __('Phone'), 'tel'],
  ['email', __('Email'), 'email'],
]
const look = computed(() => {
  const hue = page.data.status === 'Active' ? 'green' : 'red'
  return {
    color: `var(--pranele-status-${hue})`,
    background: `var(--pranele-status-${hue}-soft)`,
  }
})
</script>
