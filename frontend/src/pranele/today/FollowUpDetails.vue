<!-- The follow-up picked in the list: its key fields to read, and what can be done. -->
<template>
  <aside
    class="details flex shrink-0 flex-col gap-4 overflow-y-auto bg-surface-base p-4"
    :aria-label="__('Details')"
  >
    <div class="flex items-start gap-2">
      <div class="min-w-0 flex-1">
        <p class="text-sm text-ink-gray-6">{{ kindLabel }}</p>
        <h2 class="break-words text-lg-semibold text-ink-gray-9">
          {{ row.title }}
        </h2>
      </div>
      <Button
        variant="ghost"
        icon="lucide-x"
        :tooltip="__('Close')"
        :aria-label="__('Close')"
        @click="$emit('close')"
      />
    </div>
    <dl class="flex flex-col gap-3 text-base">
      <div v-for="field in fields" :key="field.label">
        <dt class="text-sm text-ink-gray-6">{{ field.label }}</dt>
        <dd class="break-words text-ink-gray-9">{{ field.value }}</dd>
      </div>
    </dl>
    <div class="flex flex-wrap gap-2">
      <Button variant="solid" :label="__('Open')" @click="$emit('open')" />
      <Button
        v-if="canCall"
        :label="__('Call')"
        iconLeft="lucide-phone"
        @click="$emit('call')"
      />
      <Button
        v-if="row.doc.trip"
        :label="__('Open trip')"
        :route="{ name: 'Trip', params: { name: row.doc.trip } }"
      />
    </div>
  </aside>
</template>

<script setup>
import { usersStore } from '@/stores/users'
import { Button, dayjs } from 'frappe-ui'
import { computed } from 'vue'
import { statusWord } from '../words'

const props = defineProps({
  row: { type: Object, required: true },
  kindLabel: { type: String, required: true },
  due: { type: String, default: '' },
  canCall: { type: Boolean, default: false },
  showOwner: { type: Boolean, default: true },
})
defineEmits(['close', 'open', 'call'])

const { getUser } = usersStore()

const dates = (from, to) =>
  [from, to]
    .filter(Boolean)
    .map((day) => dayjs(day).format('D MMM YYYY'))
    .join(' – ')

const fields = computed(() => {
  const { kind, doc, about, owner } = props.row
  const byKind = {
    task: [
      [__('About'), about],
      [__('Priority'), doc.priority && __(doc.priority)],
      [__('Due'), props.due],
    ],
    booking: [
      [__('Trip'), about],
      [__('Service'), doc.service_type && __(doc.service_type)],
      [__('Dates'), dates(doc.date_from, doc.date_to)],
      [__('Reply was due'), props.due],
    ],
    enquiry: [
      [__('Destination'), about],
      [__('Travel dates'), dates(doc.travel_from, doc.travel_to)],
      [doc.response_by ? __('Reply due') : __('Came in'), props.due],
    ],
  }
  return [
    [__('Status'), statusWord(kind === 'enquiry' && 'CRM Lead', doc.status)],
    ...byKind[kind],
    [__('Phone'), props.row.phone],
    [__('Advisor'), props.showOwner && owner && getUser(owner).full_name],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => ({ label, value }))
})
</script>

<style scoped>
.details {
  width: min(100%, var(--pranele-size-context));
  border-left: 1px solid var(--pranele-border);
}
@media (max-width: 1023px) {
  .details {
    position: absolute;
    inset: 0 0 0 auto;
    z-index: 10;
    box-shadow: var(--pranele-shadow-pop);
  }
}
</style>
