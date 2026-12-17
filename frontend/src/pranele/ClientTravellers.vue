<template>
  <LayoutHeader>
    <template #left-header>
      <Breadcrumbs :items="breadcrumbs" />
    </template>
    <template #right-header>
      <Button
        v-if="document.doc"
        variant="solid"
        :label="__('Save')"
        :disabled="!document.isDirty"
        :loading="document.save.loading"
        @click="save"
      />
    </template>
  </LayoutHeader>
  <div v-if="document.doc" class="flex-1 overflow-y-auto">
    <div class="mx-auto max-w-4xl px-3 py-4 sm:px-5">
      <FieldLayout
        v-if="tabs.length"
        :tabs="tabs"
        :data="document.doc"
        doctype="Contact"
        :docname="name"
      />
    </div>
  </div>
</template>

<script setup>
// The client's travel profile: the people who travel with them, their IDs and
// preferences. CRM's own contact page has no tables, so this page holds them.
import LayoutHeader from '@/components/LayoutHeader.vue'
import FieldLayout from '@/components/FieldLayout/FieldLayout.vue'
import { useDocument } from '@/data/document'
import { getMeta } from '@/stores/meta'
import { Breadcrumbs, toast } from 'frappe-ui'
import { computed, nextTick } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
})

// the travel profile fields pranele_travel adds to Contact
const PROFILE_FIELDS = [
  'consent_messages',
  'consent_id',
  'preferences',
  'travellers',
]

const { document } = useDocument('Contact', props.name)

const { doctypeMeta } = getMeta('Contact')

// one section with the profile fields, in the contact's own field order
const tabs = computed(() => {
  const fields = (doctypeMeta.value?.fields || []).filter((field) =>
    PROFILE_FIELDS.includes(field.fieldname),
  )
  if (!fields.length) return []
  return [
    {
      name: 'travel_profile',
      sections: [
        { name: 'travel_profile', columns: [{ name: 'fields', fields }] },
      ],
    },
  ]
})

const breadcrumbs = computed(() => [
  { label: __('Contacts'), route: { name: 'Contacts' } },
  {
    label: document.doc?.full_name || props.name,
    route: { name: 'Contact', params: { contactId: props.name } },
  },
  {
    label: __('Travellers and IDs'),
    route: { name: 'Client Travellers', params: { name: props.name } },
  },
])

async function save() {
  window.document.activeElement?.blur()
  await nextTick()
  document.save.submit(null, {
    onSuccess: () => toast.success(__('Saved')),
    onError: (err) => toast.error(err.messages?.[0] || __('Could not save')),
  })
}
</script>
