<template>
  <LayoutHeader>
    <template #left-header>
      <Breadcrumbs :items="breadcrumbs" />
    </template>
    <template #right-header>
      <!-- the doctype's page controllers (CRM Form Scripts) add these -->
      <CustomActions
        v-if="document.actions?.length"
        :actions="document.actions"
      />
      <Button
        v-if="document.doc && !closed"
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
      <p
        v-if="closed"
        class="closed mb-4 rounded-4 px-3 py-2 text-p-base text-ink-gray-8"
      >
        {{
          document.doc.status === 'Accepted'
            ? __('The client accepted this quote, so it can’t be changed.')
            : __('A newer version has replaced this quote.')
        }}
      </p>
      <FieldLayout
        v-if="tabs"
        :tabs="tabs"
        :data="document.doc"
        :doctype="doctype"
        :docname="name"
      />
    </div>
  </div>
  <div
    v-else-if="document.get?.error"
    class="flex flex-1 items-center justify-center text-base text-ink-gray-6"
  >
    {{ __('Could not open this record.') }}
  </div>
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue'
import CustomActions from '@/components/CustomActions.vue'
import FieldLayout from '@/components/FieldLayout/FieldLayout.vue'
import { useDocument } from '@/data/document'
import { getMeta } from '@/stores/meta'
import { routeLabel, travelPage } from './pages'
import { isReadOnly, withoutEditing } from './trip/trip'
import { Breadcrumbs, createResource, toast } from 'frappe-ui'
import { computed, nextTick, watch } from 'vue'

const props = defineProps({
  doctype: { type: String, required: true },
  name: { type: String, required: true },
})

const page = computed(() => travelPage(props.doctype))

const { document } = useDocument(props.doctype, props.name)
const { doctypeMeta } = getMeta(props.doctype)

// the doctype's form from its CRM Fields Layout, or its own fields when it has none
const layout = createResource({
  url: 'crm.fcrm.doctype.crm_fields_layout.crm_fields_layout.get_fields_layout',
  cache: ['Data Fields', props.doctype],
  params: { doctype: props.doctype, type: 'Data Fields' },
  auto: true,
})

// an accepted or replaced quote is shown, not changed
const closed = computed(
  () =>
    props.doctype === 'Travel Quote' &&
    Boolean(document.doc) &&
    isReadOnly(document.doc),
)
const tabs = computed(() =>
  closed.value && layout.data ? withoutEditing(layout.data) : layout.data,
)

const title = computed(() => {
  const doc = document.doc || {}
  const titleField = doctypeMeta.value?.title_field
  return (titleField && doc[titleField]) || doc.title || props.name
})

// a settings page has no list, so it is its own only crumb
// the record a travel record belongs to, so its crumbs read
// Trip Requests > the request > Quotes > the quote, and no "Open" button is needed
const parent = computed(() => {
  const doc = document.doc || {}
  if (doc.deal)
    return {
      doctype: 'CRM Deal',
      name: doc.deal,
      fields: ['organization', 'lead_name'],
    }
  if (doc.trip && props.doctype !== 'Trip')
    return { doctype: 'Trip', name: doc.trip, fields: ['client_name'] }
  return null
})

// the parent's own name (the family or client), not its id
const parentTitle = createResource({
  url: 'frappe.client.get_value',
  makeParams: () => ({
    doctype: parent.value.doctype,
    filters: parent.value.name,
    fieldname: parent.value.fields,
  }),
  transform: (r) => Object.values(r || {}).find(Boolean) || '',
})
watch(
  () => parent.value?.name,
  (name) => name && parentTitle.reload(),
  { immediate: true },
)

const parentCrumbs = computed(() => {
  const p = parent.value
  if (!p) return []
  const label = parentTitle.data || p.name
  return p.doctype === 'CRM Deal'
    ? [
        { label: __('Trip Requests'), route: { name: 'Deals' } },
        { label, route: { name: 'Deal', params: { dealId: p.name } } },
      ]
    : [
        { label: __('Trips'), route: { name: 'Trips' } },
        { label, route: { name: 'Trip', params: { name: p.name } } },
      ]
})

const breadcrumbs = computed(() =>
  page.value.record
    ? [
        ...parentCrumbs.value,
        {
          label: __(routeLabel(page.value.route)),
          route: { name: page.value.route },
        },
        {
          label: title.value,
          route: { name: page.value.record, params: { name: props.name } },
        },
      ]
    : [
        {
          label: __(routeLabel(page.value.route)),
          route: { name: page.value.route },
        },
      ],
)

async function save() {
  // editors save their text on blur
  window.document.activeElement?.blur()
  await nextTick()
  document.save.submit(null, {
    onSuccess: () => toast.success(__('Saved')),
    onError: (err) => toast.error(err.messages?.[0] || __('Could not save')),
  })
}
</script>

<style scoped>
.closed {
  background: var(--pranele-status-amber-soft);
}
</style>
