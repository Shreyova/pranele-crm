<template>
  <LayoutHeader>
    <template #left-header>
      <ViewBreadcrumbs v-model="viewControls" :routeName="page.route" />
    </template>
    <template #right-header>
      <Button
        variant="solid"
        :label="__('Create')"
        iconLeft="lucide-plus"
        @click="createRecord"
      />
    </template>
  </LayoutHeader>
  <ViewControls
    :key="doctype"
    ref="viewControls"
    v-model="list"
    v-model:loadMore="loadMore"
    v-model:resizeColumn="triggerResize"
    v-model:updatedPageCount="updatedPageCount"
    :doctype="doctype"
  />
  <TravelListView
    v-if="list.data && rows.length"
    v-model="list.data.page_length_count"
    v-model:list="list"
    :doctype="doctype"
    :rows="rows"
    :columns="columns"
    :options="{
      showTooltip: false,
      resizeColumn: true,
      rowCount: list.data.row_count,
      totalCount: list.data.total_count,
    }"
    @openRecord="openRecord"
    @loadMore="() => loadMore++"
    @columnWidthUpdated="() => triggerResize++"
    @updatePageCount="(count) => (updatedPageCount = count)"
    @applyFilter="(data) => viewControls.applyFilter(data)"
    @applyLikeFilter="(data) => viewControls.applyLikeFilter(data)"
    @likeDoc="(data) => viewControls.likeDoc(data)"
    @selectionsChanged="
      (selections) => viewControls.updateSelections(selections)
    "
  />
  <EmptyState
    v-else-if="list.data && !rows.length"
    :name="page.route"
    :icon="page.icon"
    :filtered="!!Object.keys(list.params?.filters || {}).length"
    @create="createRecord"
  />
</template>

<script setup>
import ViewBreadcrumbs from '@/components/ViewBreadcrumbs.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
import ViewControls from '@/components/ViewControls.vue'
import EmptyState from '@/components/ListViews/EmptyState.vue'
import { useDoctypeModal } from '@/composables/doctypeModal'
import TravelListView from './TravelListView.vue'
import { travelPage } from './pages'
import { getTravelCell } from './cells'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  doctype: { type: String, required: true },
})

const router = useRouter()
const page = computed(() => travelPage(props.doctype))

// the list's data is loaded by ViewControls
const list = ref({})
const loadMore = ref(1)
const triggerResize = ref(1)
const updatedPageCount = ref(20)
const viewControls = ref(null)

const rows = computed(() => {
  const data = list.value?.data
  if (!data?.data || !['list', 'group_by'].includes(data.view_type)) return []
  return data.data.map((doc) => {
    const row = {}
    data.rows.forEach((key) => {
      row[key] = getTravelCell(props.doctype, key, doc, data.columns)
    })
    return row
  })
})

const columns = computed(() => {
  const _columns = list.value?.data?.columns || []
  return _columns.map((col, index) =>
    index === _columns.length - 1 ? { ...col, align: 'right' } : col,
  )
})

function openRecord(name) {
  router.push({ name: page.value.record, params: { name } })
}

const { showModal } = useDoctypeModal()

function createRecord() {
  showModal({
    doctype: props.doctype,
    title: page.value.record,
    callbacks: {
      afterInsert: (doc) =>
        doc?.name ? openRecord(doc.name) : list.value.reload(),
    },
  })
}
</script>
