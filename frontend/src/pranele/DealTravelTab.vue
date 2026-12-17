<template>
  <div class="flex h-full flex-col">
    <div class="flex justify-end px-3 pb-2 sm:px-10">
      <Button
        :label="__('New {0}', [__(page.record).toLowerCase()])"
        iconLeft="lucide-plus"
        @click="createRecord"
      />
    </div>
    <div
      v-if="records.loading && !records.fetched"
      class="flex flex-1 flex-col items-center justify-center gap-3 text-2xl-medium text-ink-gray-4"
    >
      <LoadingIndicator class="h-6 w-6" />
      <span>{{ __('Loading...') }}</span>
    </div>
    <EmptyState
      v-else-if="!records.data?.length"
      :name="tab.name"
      :title="__('No {0} yet', [__(tab.name).toLowerCase()])"
      :description="
        __('Use the button above to add one for this trip request.')
      "
      :icon="tab.icon"
      top="30%"
    />
    <div v-else class="flex flex-col px-3 pb-3 sm:px-10 sm:pb-5">
      <div v-for="(record, i) in records.data" :key="record.name">
        <router-link
          :to="{ name: page.record, params: { name: record.name } }"
          class="-mx-3 flex items-center gap-4 rounded-4 px-3 py-3 duration-300 ease-in-out hover:bg-surface-gray-1"
        >
          <div class="flex min-w-0 flex-1 flex-col gap-2 truncate text-base">
            <div class="flex items-center gap-2">
              <span class="truncate font-medium text-ink-gray-9">
                {{ recordTitle(record) }}
              </span>
              <Badge
                v-if="record.status"
                :label="__(record.status)"
                :theme="statusColor(record.status)"
                variant="subtle"
                size="sm"
              />
            </div>
            <div class="flex items-center gap-2 text-ink-gray-6">
              <template v-for="field in tab.details" :key="field">
                <span v-if="detail(record, field)">{{
                  detail(record, field)
                }}</span>
                <span v-if="detail(record, field)" class="text-ink-gray-4"
                  >·</span
                >
              </template>
              <span>{{ __(timeAgo(record.modified)) }}</span>
            </div>
          </div>
        </router-link>
        <div
          v-if="i < records.data.length - 1"
          class="h-px border-t border-outline-elevation-2"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import EmptyState from '@/components/ListViews/EmptyState.vue'
import { useDoctypeModal } from '@/composables/doctypeModal'
import { getMeta } from '@/stores/meta'
import { formatDate, timeAgo } from '@/utils'
import { dealTab, travelPage } from './pages'
import { statusColor } from './cells'
import { withDealDetails } from './dealDefaults'
import { Badge, LoadingIndicator, createListResource } from 'frappe-ui'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  name: { type: String, required: true },
  deal: { type: String, required: true },
})

const router = useRouter()
const tab = computed(() => dealTab(props.name))
const page = computed(() => travelPage(tab.value.doctype))
const { doctypeMeta, getFormattedCurrency } = getMeta(tab.value.doctype)

const records = createListResource({
  doctype: tab.value.doctype,
  filters: { [tab.value.link]: props.deal },
  fields: ['*'],
  orderBy: 'modified desc',
  pageLength: 50,
  cache: ['Deal travel tab', tab.value.doctype, props.deal],
  auto: true,
})

function recordTitle(record) {
  const field = doctypeMeta.value?.title_field
  return (field && record[field]) || record.name
}

function detail(record, field) {
  const value = record[field]
  if (value === null || value === undefined || value === '' || value === 0)
    return ''
  const df = doctypeMeta.value?.fields?.find((f) => f.fieldname === field)
  if (df?.fieldtype === 'Currency') return getFormattedCurrency(field, record)
  if (df?.fieldtype === 'Date') return formatDate(value, 'D MMM YYYY')
  if (field === 'version') return __('Version {0}', [value])
  return __(value)
}

const { showModal } = useDoctypeModal()

async function createRecord() {
  showModal({
    doctype: tab.value.doctype,
    title: page.value.record,
    defaults: await withDealDetails(tab.value.doctype, {
      [tab.value.link]: props.deal,
    }),
    callbacks: {
      afterInsert: (doc) =>
        doc?.name
          ? router.push({ name: page.value.record, params: { name: doc.name } })
          : records.reload(),
    },
  })
}
</script>
