<!-- One trip, from the enquiry to the journey home. -->
<template>
  <LayoutHeader>
    <template #left-header>
      <BackButton :list="{ label: __('Trips'), route: 'All Trips' }" />
    </template>
    <template v-if="data" #right-header>
      <span role="status" class="hidden text-sm text-ink-gray-6 sm:inline">
        {{ saving ? __('Saving…') : '' }}
      </span>
      <Dropdown align="end" :options="more">
        <Button
          variant="ghost"
          icon="lucide-ellipsis"
          :aria-label="__('More for this trip')"
        />
      </Dropdown>
    </template>
  </LayoutHeader>

  <div
    v-if="page.error && !data"
    role="alert"
    class="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-base text-ink-gray-7"
  >
    {{ __('Could not open this trip.') }}
    <Button :label="__('Retry')" @click="page.reload()" />
  </div>
  <div v-else class="page relative min-h-0 flex-1 overflow-y-auto">
    <div class="mx-auto flex max-w-[1240px] flex-col gap-4 px-3 py-4 sm:px-5">
      <template v-if="!data">
        <Skeleton class="h-7 w-72 rounded-3" />
        <Skeleton class="h-5 w-96 max-w-full rounded-3" />
        <Skeleton class="h-72 w-full rounded-6" />
      </template>
      <template v-else>
        <header class="flex flex-col gap-1.5">
          <h1 class="text-2xl-semibold text-ink-gray-9">{{ facts.title }}</h1>
          <p
            class="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-ink-gray-7"
          >
            <template v-for="(part, i) in summary" :key="part">
              <span v-if="i" aria-hidden="true">·</span>
              <span>{{ part }}</span>
            </template>
          </p>
          <div
            class="flex flex-wrap items-center gap-x-5 gap-y-2 text-base text-ink-gray-8"
          >
            <span v-if="facts.budget">
              {{ __('Budget {0}', [fullMoney(facts.budget, currency)]) }}
            </span>
            <span v-if="!solo" class="flex items-center gap-2">
              <span class="text-ink-gray-6">{{ __('Advisor') }}</span>
              <AssignTo
                :key="owned.name"
                v-model="assignees.data"
                :doctype="owned.doctype"
                :docname="owned.name"
              />
              <!-- the picker names one person, but only shows faces for more -->
              <template v-if="owner && assignees.data?.length > 1">
                {{ getUser(owner).full_name }}
              </template>
            </span>
          </div>
          <LinkedRecords class="mt-1" :links="links" />
        </header>

        <TripProgress
          :stage="facts.stage"
          :next="next"
          :tab="tab"
          :busy="converting || confirming"
          @convert="convert"
          @confirm="confirm"
          @open="setTab"
        />

        <TabButtons
          v-if="data.deal"
          class="self-start"
          :modelValue="tab"
          :options="tabs"
          @update:modelValue="setTab"
        >
          <template #suffix="{ button }">
            <TabDot
              v-if="dots[button.value]"
              :hue="dots[button.value].hue"
              :label="dots[button.value].label"
            />
          </template>
        </TabButtons>

        <QuoteOutdated
          v-if="outdated"
          :quote="data.quote"
          :changes="outdated"
          :setFields="setFields"
          :makeVersion="makeVersion"
        />
        <OverviewTab
          v-if="tab === 'overview'"
          :data="data"
          :facts="facts"
          :currency="currency"
          :setFields="setFields"
          :timelineReady="Boolean(shownDocument?.doc)"
          @won="page.reload()"
        />
        <BookingsTab
          v-else-if="tab === 'bookings'"
          :trip="data.trip"
          :card="bookings"
        />
        <MessagesTab
          v-else-if="tab === 'messages'"
          :trip="data.trip"
          :client="mainClient(data)"
          :concerns="concerns"
          :setFields="setFields"
          :runIfSaved="runIfSaved"
          @sent="reloadTrip()"
        />
        <QuoteTab
          v-else
          :data="data"
          :currency="currency"
          :saving="saving"
          :setFields="setFields"
          :saveDoc="saveDoc"
          :reloadQuote="reloadQuote"
          :runIfSaved="runIfSaved"
          :makeVersion="makeVersion"
          @accepted="page.reload()"
        />
      </template>
    </div>
  </div>
</template>

<script setup>
import AssignTo from '@/components/AssignTo.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
import { useDocument } from '@/data/document'
import { usersStore } from '@/stores/users'
import { Button, Dropdown, Skeleton, TabButtons, usePageMeta } from 'frappe-ui'
import { computed, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BackButton from '../BackButton.vue'
import { serverMessage } from '../enquiry/enquiry'
import LinkedRecords from '../LinkedRecords.vue'
import { tripLinks } from '../linked'
import { loadTripRequests } from '../prices/usePrices'
import { fullMoney } from '../today/today'
import { useCard } from '../today/useToday'
import BookingsTab from './bookings/BookingsTab.vue'
import { isLate } from './bookings/bookings'
import { loadBookings } from './bookings/useBookings'
import MessagesTab from './messages/MessagesTab.vue'
import { loadConcerns } from './messages/useMessages'
import { notify } from './notify'
import TabDot from './TabDot.vue'
import OverviewTab from './OverviewTab.vue'
import QuoteOutdated from './QuoteOutdated.vue'
import QuoteTab from './QuoteTab.vue'
import TripProgress from './TripProgress.vue'
import { nextStep } from './progress'
import {
  dateRange,
  followsTrip,
  mainClient,
  quoteChanges,
  recordRoute,
  tripFacts,
  tripRoute,
} from './trip'
import { convertLead, useTrip } from './useTrip'

const props = defineProps({
  kind: { type: String, required: true },
  name: { type: String, required: true },
})

const route = useRoute()
const router = useRouter()
const { crmUsers, getUser } = usersStore()
const solo = crmUsers.length <= 1
const currency = window.sysdefaults?.currency || 'INR'

const {
  page,
  saving,
  setFields,
  saveDoc,
  reloadQuote,
  reloadTrip,
  runIfSaved,
  makeVersion,
} = useTrip(props.kind, props.name)
const data = computed(() => page.data)
const facts = computed(() => tripFacts(data.value, data.value.statuses))
usePageMeta(() => ({ title: data.value ? facts.value.title : __('Trip') }))

const summary = computed(() => {
  const { destination, travel_from, travel_to, adults, children } = facts.value
  return [
    destination,
    dateRange(travel_from, travel_to),
    adults && (adults === 1 ? __('1 adult') : __('{0} adults', [adults])),
    children &&
      (children === 1 ? __('1 child') : __('{0} children', [children])),
  ].filter(Boolean)
})

/** What the quote has wrong about the trip; nothing while a draft's save may fix it. */
const outdated = computed(() => {
  const { quote, trip } = data.value
  if (!quote || (saving.value && followsTrip(quote))) return null
  if (['Completed', 'Cancelled'].includes(trip?.status)) return null
  const changes = quoteChanges(quote, facts.value)
  return Object.keys(changes).length ? changes : null
})

// the advisor is on the enquiry or the trip request, never on the Trip itself
const owned = computed(() => data.value.deal || data.value.lead)
const assignees = shallowRef({ data: [] })
const shownDocument = shallowRef(null)
// from the shared record, which the picker changes
const owner = computed(() => {
  const doc = shownDocument.value?.doc
  return doc ? doc.deal_owner || doc.lead_owner : facts.value.owner
})
watch(
  () => data.value && `${owned.value.doctype}/${owned.value.name}`,
  (key) => {
    if (!key) return
    const shared = useDocument(owned.value.doctype, owned.value.name)
    assignees.value = shared.assignees
    shownDocument.value = shared.document
  },
  { immediate: true },
)

// asked for with the trip, because the tabs themselves say when something waits
const bookings = shallowRef(null)
const concerns = shallowRef(null)
watch(
  () => data.value?.trip?.name,
  (trip) => {
    bookings.value = trip ? useCard(() => loadBookings(trip)) : null
    concerns.value = trip ? useCard(() => loadConcerns(trip)) : null
  },
  { immediate: true },
)

const requests = shallowRef(null)
watch(
  () => data.value?.deal?.name,
  (deal) => {
    requests.value = deal ? useCard(() => loadTripRequests(deal)) : null
  },
  { immediate: true },
)
const links = computed(() =>
  tripLinks(data.value, {
    requests: requests.value?.data?.length,
    bookings: bookings.value?.data?.bookings.length,
  }),
)

const dots = computed(() => ({
  bookings: bookings.value?.data?.bookings.some(isLate) && {
    hue: 'red',
    label: __('Late reply'),
  },
  messages: concerns.value?.data?.some(({ status }) => status === 'Open') && {
    hue: 'amber',
    label: __('Open concern'),
  },
}))

const tabs = computed(() =>
  [
    { label: __('Overview'), value: 'overview' },
    data.value.deal && { label: __('Plan & price'), value: 'plan' },
    data.value.trip && {
      label: __('Bookings'),
      value: 'bookings',
    },
    data.value.trip && { label: __('Messages'), value: 'messages' },
  ].filter(Boolean),
)
const tab = computed(() => {
  const wanted = route.hash.slice(1)
  return tabs.value.some(({ value }) => value === wanted) ? wanted : 'overview'
})
// in the hash, because a change of the query loads the page again
const setTab = (value) =>
  router.replace({ hash: value === 'overview' ? '' : `#${value}` })

const next = computed(() =>
  nextStep({
    stage: facts.value.stage,
    quote: data.value.quote,
    trip: data.value.trip,
    bookings: bookings.value?.data?.bookings,
    concerns: concerns.value?.data,
  }),
)
const converting = ref(false)
async function convert() {
  converting.value = true
  try {
    const deal = await convertLead(data.value.lead.name)
    notify.success(__('This is now a trip request'))
    router.replace(tripRoute('CRM Deal', deal))
  } catch (error) {
    notify.error(
      serverMessage(error, __('The enquiry could not be converted.')),
    )
  } finally {
    converting.value = false
  }
}

/** Marks the trip request of an accepted quote as won, which makes its trip. */
const confirming = ref(false)
async function confirm() {
  const { deal, statuses } = data.value
  const won = Object.keys(statuses.deal).find(
    (status) => statuses.deal[status] === 'Won',
  )
  confirming.value = true
  try {
    await setFields(deal, { status: won })
    await page.reload()
    notify.success(__('The trip is confirmed'))
  } catch (error) {
    notify.error(serverMessage(error, __('The trip could not be confirmed.')))
  } finally {
    confirming.value = false
  }
}

const LABELS = {
  trip: __('Open the full trip'),
  deal: __('Open the full trip request'),
  lead: __('Open the full enquiry'),
}
const more = computed(() =>
  Object.keys(LABELS)
    .filter((key) => data.value[key])
    .map((key) => ({
      label: LABELS[key],
      icon: 'lucide-external-link',
      onClick: () =>
        router.push(recordRoute(data.value[key].doctype, data.value[key].name)),
    })),
)
</script>

<style scoped>
.page {
  container: trip / inline-size;
}
</style>
