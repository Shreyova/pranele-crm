<!-- When clients and suppliers hear from the agency. One setting for the site. -->
<template>
  <SettingsPage
    :title="__('Trip messages')"
    :page="page"
    :failure="failure"
    :changed="changed"
  >
    <template #actions>
      <Button
        variant="solid"
        :label="__('Save')"
        :disabled="!changed"
        :loading="saving"
        @click="save"
      />
    </template>
    <TripCardBox :title="__('Messages to clients')">
      <div class="flex flex-col gap-4 py-1">
        <Switch
          class="self-start"
          :modelValue="Boolean(form.send_trip_updates)"
          :label="__('Send trip updates')"
          @update:modelValue="(on) => (form.send_trip_updates = on ? 1 : 0)"
        />
        <p v-if="!form.send_trip_updates" class="text-sm text-ink-gray-6">
          {{ __('Trip updates are off') }}
        </p>
        <div
          class="flex flex-wrap gap-x-10 gap-y-4"
          :class="{ 'opacity-60': !form.send_trip_updates }"
        >
          <Stepper
            v-model="form.start_pack_days_before"
            :label="__('Send the trip-start pack (days before)')"
          />
          <div class="flex items-end gap-3">
            <Stepper
              v-model="form.daily_plan_hour"
              :max="23"
              :label="__('Send each day’s plan at (hour, 0–23)')"
            />
            <span class="pb-1 text-base tabular-nums text-ink-gray-6">
              {{ hourOf(form.daily_plan_hour) }}
            </span>
          </div>
        </div>
      </div>
    </TripCardBox>
    <TripCardBox :title="__('Reminders for the team')">
      <div class="flex flex-wrap gap-x-10 gap-y-4 py-1">
        <Stepper
          v-model="form.booking_reply_hours"
          :label="__('Supplier reply time for bookings (hours)')"
        />
        <Stepper
          v-model="form.id_expiry_warning_days"
          :label="__('Warn about ID expiry (days before)')"
        />
      </div>
    </TripCardBox>
  </SettingsPage>
</template>

<script setup>
import { Button, Switch } from 'frappe-ui'
import Stepper from '../enquiry/Stepper.vue'
import TripCardBox from '../trip/TripCardBox.vue'
import SettingsPage from './SettingsPage.vue'
import { hourOf } from './settings'
import { useSettingsForm, useTripSettings } from './useSettings'

const page = useTripSettings()
const { form, changed, saving, failure, save } = useSettingsForm(page, {
  send_trip_updates: 0,
  start_pack_days_before: 0,
  daily_plan_hour: 0,
  booking_reply_hours: 0,
  id_expiry_warning_days: 0,
})
</script>
