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
        v-if="layout.data"
        :tabs="layout.data"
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
import { travelPage } from './pages'
import { Breadcrumbs, createResource, toast } from 'frappe-ui'
import { computed, nextTick } from 'vue'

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

const title = computed(() => {
  const doc = document.doc || {}
  const titleField = doctypeMeta.value?.title_field
  return (titleField && doc[titleField]) || doc.title || props.name
})

// a settings page has no list, so it is its own only crumb
// the record a travel record belongs to, so its crumbs read
// Trip Requests > the request > Quotes > the quote, and no "Open" button is needed
const parentCrumbs = computed(() => {
  const doc = document.doc || {}
  if (doc.deal)
    return [
      { label: __('Trip Requests'), route: { name: 'Deals' } },
      { label: doc.deal, route: { name: 'Deal', params: { dealId: doc.deal } } },
    ]
  if (doc.trip && props.doctype !== 'Trip')
    return [
      { label: __('Trips'), route: { name: 'Trips' } },
      { label: doc.trip, route: { name: 'Trip', params: { name: doc.trip } } },
    ]
  return []
})

const breadcrumbs = computed(() =>
  page.value.record
    ? [
        ...parentCrumbs.value,
        { label: __(page.value.route), route: { name: page.value.route } },
        {
          label: title.value,
          route: { name: page.value.record, params: { name: props.name } },
        },
      ]
    : [
        {
          label: __(page.value.label || page.value.route),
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
