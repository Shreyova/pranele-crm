<!-- Every trip, from the first enquiry to the journey home. -->
<template>
  <LayoutHeader>
    <template #left-header>
      <Breadcrumbs
        :items="[{ label: __('Trips'), route: { name: 'All Trips' } }]"
      />
    </template>
    <template #right-header>
      <TabButtons
        v-if="!solo"
        :modelValue="onlyMine ? 'mine' : 'everyone'"
        :options="[
          { label: __('Everyone'), value: 'everyone' },
          { label: __('Me'), value: 'mine' },
        ]"
        @update:modelValue="setOwner"
      />
      <!-- on a computer it is in the top bar, which a phone doesn't have -->
      <Button
        v-if="isMobileView"
        variant="solid"
        icon="lucide-plus"
        :aria-label="__('New enquiry')"
        @click="openNewEnquiry()"
      />
    </template>
  </LayoutHeader>

  <div class="flex min-h-0 flex-1 flex-col">
    <div class="flex flex-wrap items-center gap-2 px-3 pt-3 sm:px-5">
      <TabButtons
        v-if="!onlyStage && shownView !== 'departures'"
        :modelValue="kind"
        :options="[
          { label: __('All'), value: '' },
          ...KINDS.map(({ key, label }) => ({ label: __(label), value: key })),
        ]"
        :aria-label="__('Show')"
        @update:modelValue="setKind"
      />
      <Button
        v-if="onlyStage"
        iconRight="lucide-x"
        :aria-label="__('Show all stages')"
        @click="router.push({ name: 'All Trips' })"
      >
        <StageLabel :name="onlyStage" />
      </Button>
      <TabButtons
        class="sm:ml-auto"
        :modelValue="shownView"
        :options="[
          { label: __('Board'), value: 'board' },
          { label: __('List'), value: 'list' },
          { label: __('Departures'), value: 'departures' },
        ]"
        @update:modelValue="setView"
      />
    </div>
    <div class="flex flex-wrap items-center gap-2 px-3 py-3 sm:px-5">
      <TextInput
        v-model="search"
        class="w-full sm:w-72"
        type="search"
        :placeholder="__('Name, destination or mobile')"
        :aria-label="__('Search trips')"
      >
        <template #prefix>
          <span class="lucide-search size-4" aria-hidden="true" />
        </template>
      </TextInput>
      <Select
        v-for="filter in filters"
        :key="filter.key"
        class="w-auto max-w-44"
        :modelValue="chosen[filter.key]"
        :options="filter.options"
        :aria-label="filter.label"
        @update:modelValue="(value) => (chosen[filter.key] = value || '')"
      />
      <Button
        v-if="narrowed"
        variant="ghost"
        :label="__('Clear')"
        @click="clearFilters()"
      />
      <Button
        v-if="kind && shownView === 'list'"
        variant="ghost"
        iconLeft="lucide-columns-3"
        :label="__('All columns')"
        :tooltip="__('More columns, saved views and bulk changes')"
        @click="router.push({ name: kindOf(kind).list })"
      />
    </div>

    <div
      v-if="board.error"
      role="alert"
      class="failure mx-3 mb-3 flex items-center gap-2 rounded-4 px-3 py-2 text-base sm:mx-5"
    >
      {{ __('Could not load trips.') }}
      <Button :label="__('Retry')" size="sm" @click="board.reload()" />
    </div>
    <p
      v-if="board.data?.more"
      class="px-3 pb-2 text-sm text-ink-gray-6 sm:px-5"
    >
      {{ __('Showing the 500 latest of each kind.') }}
    </p>

    <template v-if="board.data || !board.error">
      <div
        v-if="empty"
        class="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-base text-ink-gray-7"
      >
        {{
          narrowed || onlyMine || kind
            ? __('No trips match')
            : __('No trips yet')
        }}
        <Button
          v-if="narrowed"
          :label="__('Clear filters')"
          @click="clearFilters()"
        />
        <Button
          v-else
          variant="solid"
          iconLeft="lucide-plus"
          :label="__('New enquiry')"
          @click="openNewEnquiry()"
        />
      </div>

      <div
        v-else-if="shownView === 'board'"
        class="columns flex min-h-0 flex-1 gap-3 overflow-x-auto px-3 pb-3 sm:px-5"
      >
        <BoardColumn
          v-for="stage in stages"
          :key="stage.key"
          v-slot="{ item }"
          :stage="stage"
          :cards="columns[stage.key]"
          :loading="!board.data"
          :foldable="stage.key === 'lost' && !onlyStage"
          :folded="stage.key === 'lost' && !lostOpen && !onlyStage"
          :dragging="Boolean(dragged)"
          :canDrop="Boolean(dragged && moveFor(dragged, stage.key))"
          @fold="lostOpen = false"
          @unfold="lostOpen = true"
          @drop="drop(stage.key)"
        >
          <TripCard
            class="shrink-0"
            :item="item"
            :to="linkTo(item)"
            :today="today"
            :showOwner="!solo"
            :moving="moving?.key === item.key"
            @dragstart="startDrag($event, item)"
            @dragend="dragged = null"
            @move="(to) => startMove(item, to)"
          />
        </BoardColumn>
      </div>

      <div v-else class="min-h-0 flex-1 overflow-y-auto px-3 pb-5 sm:px-5">
        <div v-if="!board.data" class="flex flex-col gap-2">
          <Skeleton v-for="i in 6" :key="i" class="h-11 w-full rounded-4" />
        </div>
        <TripTable
          v-else-if="shownView === 'list'"
          :cards="cards"
          :linkTo="linkTo"
          :showOwner="!solo"
        />
        <DepartureList v-else :cards="cards" :linkTo="linkTo" :today="today" />
      </div>
    </template>
  </div>

  <LostReasonModal
    v-if="asking?.move.reason"
    :modelValue="true"
    :doctype="asking.item.doctype"
    @save="(reason) => confirmMove(reason)"
    @cancel="asking = null"
  />
  <Dialog
    v-else-if="asking"
    :open="true"
    :title="__('Cancel this trip?')"
    :message="__('{0} will be marked as cancelled.', [asking.item.title])"
    size="sm"
    :actions="[
      { label: __('Keep trip'), onClick: () => (asking = null) },
      {
        label: __('Cancel trip'),
        variant: 'solid',
        theme: 'red',
        onClick: () => confirmMove(),
      },
    ]"
    @update:open="(open) => !open && (asking = null)"
  />
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue'
import LostReasonModal from '@/components/Modals/LostReasonModal.vue'
import { isMobileView } from '@/composables/settings'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/users'
import {
  Breadcrumbs,
  Button,
  Dialog,
  Select,
  Skeleton,
  TabButtons,
  TextInput,
  dayjs,
  toast,
} from 'frappe-ui'
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { enquiriesSaved, openNewEnquiry } from '../enquiry/useNewEnquiry'
import { serverMessage } from '../enquiry/enquiry'
import { systemNow } from '../today/today'
import { tripRoute } from '../trip/trip'
import BoardColumn from './BoardColumn.vue'
import DepartureList from './DepartureList.vue'
import StageLabel from './StageLabel.vue'
import TripCard from './TripCard.vue'
import TripTable from './TripTable.vue'
import {
  KINDS,
  STAGES,
  byStage,
  filterCards,
  filterOptions,
  kindOf,
  moveFor,
  stageOf,
} from './board'
import { loadSettings, runMove, saveSettings, useBoard } from './useBoard'

const props = defineProps({
  mine: { type: Boolean, default: false },
  departures: { type: Boolean, default: false },
})

const route = useRoute()
const router = useRouter()
const { user } = sessionStore()
const { crmUsers } = usersStore()
// The server returns the people of one's own agency: alone means Solo.
const solo = crmUsers.length <= 1

const today = systemNow().format('YYYY-MM-DD')
const board = useBoard()
watch(enquiriesSaved, () => board.reload())

// ?stage=quote shows one stage, as the numbers on Today do. The saved filters
// stay out of it, or it could show fewer trips than the number said.
const onlyStage = props.departures ? null : stageOf(route.query.stage)?.key
const kind = ref(kindOf(route.query.kind)?.key || '')
const stages = computed(() =>
  STAGES.filter(
    ({ key }) =>
      (!onlyStage || key === onlyStage) &&
      (!kind.value || kindOf(kind.value).stages.includes(key)),
  ),
)
/** In the address, so that it is there again after going back. */
function setKind(value) {
  kind.value = value || ''
  // not through the router, which would load the whole page again
  const current = router.resolve({
    name: route.name,
    query: value ? { kind: value } : {},
  })
  const state = { ...window.history.state, current: current.fullPath }
  window.history.replaceState(state, '', current.href)
}

// "All trips", "Mine" and "Departures" are pages of their own in the menu, so
// the switches that mean the same go to them.
const view = ref('board')
const shownView = computed(() => (props.departures ? 'departures' : view.value))
const onlyMine = ref(props.mine)
function setView(value) {
  if (value === 'departures') return router.push({ name: 'Departures' })
  view.value = value
  if (props.departures) {
    save().then(() => router.push({ name: 'All Trips' }))
  }
}
function setOwner(value) {
  if (props.departures) onlyMine.value = value === 'mine'
  else router.push({ name: value === 'mine' ? 'My Trips' : 'All Trips' })
}

const search = ref('')
const chosen = reactive({ destination: '', source: '', month: '' })
const narrowed = computed(
  () => Boolean(search.value.trim()) || Object.values(chosen).some(Boolean),
)
function clearFilters() {
  search.value = ''
  Object.assign(chosen, { destination: '', source: '', month: '' })
}

const save = () => saveSettings({ view: view.value, filters: { ...chosen } })
if (!onlyStage) loadSettings().then(useSettings)
function useSettings(saved) {
  if (['board', 'list'].includes(saved.view)) view.value = saved.view
  for (const key of Object.keys(chosen))
    chosen[key] = saved.filters?.[key] || ''
  // from here on, changes are the person's own
  watch([view, chosen], save)
}

const filters = computed(() => {
  const options = filterOptions(board.data?.cards || [], chosen)
  const choice = (key, label, name = (value) => value) => ({
    key,
    label,
    options: [
      { label, value: '' },
      ...options[key].map((value) => ({ label: name(value), value })),
    ],
  })
  return [
    choice('destination', __('Destination')),
    choice('source', __('Source'), (value) => __(value)),
    choice('month', __('Travel month'), (value) =>
      dayjs(`${value}-01`).format('MMM YYYY'),
    ),
  ]
})

// a card that is being moved is already shown where it goes
const moving = ref(null)
const cards = computed(() => {
  const all = (board.data?.cards || []).map((item) =>
    item.key === moving.value?.key
      ? { ...item, stage: moving.value.stage, modified: '9' }
      : item,
  )
  return filterCards(all, {
    ...chosen,
    stage: onlyStage,
    kind: shownView.value === 'departures' ? '' : kind.value,
    search: search.value,
    owner: onlyMine.value && !solo ? user : undefined,
  })
})
const columns = computed(() => byStage(cards.value))
const empty = computed(() => {
  if (!board.data) return false
  if (shownView.value !== 'departures') return !cards.value.length
  return !cards.value.some((item) =>
    ['confirmed', 'travelling'].includes(item.stage),
  )
})

const lostOpen = ref(false)

const linkTo = (item) => tripRoute(item.doctype, item.name)

const dragged = ref(null)
function startDrag(event, item) {
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', item.title)
  dragged.value = item
}
function drop(stage) {
  const item = dragged.value
  dragged.value = null
  if (!item || item.stage === stage) return
  startMove(item, stage)
}

// { item, stage, move } while a lost reason or a yes is needed
const asking = ref(null)
function startMove(item, stage) {
  if (moving.value) return
  const move = moveFor(item, stage)
  if (!move) return toast.info(__('This step is done from the trip'))
  if (move.reason || move.confirm) asking.value = { item, stage, move }
  else makeMove(item, stage, move)
}
function confirmMove(reason) {
  const { item, stage, move } = asking.value
  asking.value = null
  makeMove(item, stage, move, reason)
}
async function makeMove(item, stage, move, reason) {
  moving.value = { key: item.key, stage }
  try {
    await runMove(item, move, reason)
    toast.success(
      __('{0} moved to {1}', [item.title, __(stageOf(stage).label)]),
    )
    await board.reload()
  } catch (error) {
    toast.error(serverMessage(error, __('The trip could not be moved.')))
  } finally {
    moving.value = null
  }
}
</script>

<style scoped>
.columns {
  scroll-snap-type: x proximity;
  scroll-padding-inline: 12px;
}
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
