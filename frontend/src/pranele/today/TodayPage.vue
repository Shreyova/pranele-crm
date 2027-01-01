<!-- What needs doing today, read from the enquiries, trips, quotes and bookings. -->
<template>
  <LayoutHeader>
    <template #left-header>
      <Breadcrumbs
        :items="[{ label: __('Today'), route: { name: 'Today' } }]"
      />
    </template>
    <!-- on a computer it is in the top bar, which a phone doesn't have -->
    <template v-if="isMobileView" #right-header>
      <Button
        variant="solid"
        :label="__('New enquiry')"
        iconLeft="lucide-plus"
        @click="openNewEnquiry()"
      />
    </template>
  </LayoutHeader>

  <div class="relative flex min-h-0 flex-1" @keydown.esc="picked = null">
    <div class="min-w-0 flex-1 overflow-y-auto">
      <div
        class="page mx-auto flex max-w-[1120px] flex-col gap-5 px-3 py-5 sm:px-5"
      >
        <div>
          <p class="text-sm text-ink-gray-6">
            {{ now.format('dddd, D MMM') }}
          </p>
          <h1 class="text-2xl-semibold text-ink-gray-9">{{ greeting }}</h1>
        </div>

        <div class="kpis grid gap-3">
          <KpiCard
            :label="__('Open enquiries')"
            tint="lavender"
            :card="enquiries"
            :to="{ name: 'All Trips', query: { stage: 'new' } }"
            :value="enquiries.data?.total"
            :note="
              enquiries.data?.recent
                ? __('+{0} since yesterday', [enquiries.data.recent])
                : ''
            "
            :chip="
              enquiries.data?.unanswered
                ? __('{0} not replied', [enquiries.data.unanswered])
                : ''
            "
          />
          <KpiCard
            :label="__('Quotes out')"
            tint="peach"
            :card="quotes"
            :to="{ name: 'All Trips', query: { stage: 'quote' } }"
            :value="quotes.data?.count"
            :note="quotes.data ? money(quotes.data.value) : ''"
            :chip="
              quotes.data?.expiring
                ? __('{0} expire this week', [quotes.data.expiring])
                : ''
            "
          />
          <KpiCard
            :label="__('Departing this week')"
            tint="sky"
            :card="departures"
            :to="{ name: 'Departures' }"
            :value="departures.data?.total"
            :chip="
              departures.data?.late
                ? __('{0} supplier late', [departures.data.late])
                : ''
            "
            chipTheme="red"
          />
          <KpiCard
            :label="__('Confirmed this month')"
            tint="mint"
            :card="won"
            :to="{ name: 'All Trips', query: { stage: 'confirmed' } }"
            :value="won.data ? money(won.data.value) : ''"
            :fullValue="
              won.data ? fullMoney(won.data.value, currency) : undefined
            "
            :note="
              won.data?.count === 1
                ? __('1 trip')
                : __('{0} trips', [won.data?.count || 0])
            "
          />
        </div>

        <div class="lists grid items-start gap-4">
          <TodayCard
            :title="__('Follow up today')"
            tint="lavender"
            :card="followUps"
            :count="followUpCount"
            :empty="!followUps.data?.rows.length"
            :emptyText="__('Nothing to follow up today.')"
            emptyIcon="lucide-circle-check"
          >
            <template v-if="!solo" #actions>
              <TabButtons v-model="scope" :options="scopes" />
            </template>
            <li
              v-for="row in followUps.data?.rows"
              :key="row.key"
              class="row flex items-center gap-3 px-4 py-2"
              :class="{ picked: picked?.key === row.key }"
            >
              <span
                :class="KINDS[row.kind].icon"
                class="size-4 shrink-0 text-ink-gray-6"
                aria-hidden="true"
              />
              <button
                type="button"
                class="pick min-w-0 flex-1 text-left"
                :aria-expanded="picked?.key === row.key"
                @click="picked = row"
              >
                <span class="block truncate text-base text-ink-gray-9">
                  {{ row.title }}
                </span>
                <span class="block truncate text-sm text-ink-gray-6">
                  {{
                    [KINDS[row.kind].label, row.about]
                      .filter(Boolean)
                      .join(' · ')
                  }}
                </span>
              </button>
              <span
                class="shrink-0 text-sm tabular-nums text-ink-gray-6"
                :class="{ late: isLate(row, now) }"
              >
                {{ dueText(row) }}
              </span>
              <UserAvatar
                v-if="!solo && row.owner"
                :user="row.owner"
                size="sm"
                hideStatus
              />
              <div class="actions flex shrink-0 gap-1">
                <Button
                  v-if="canCall(row)"
                  icon="lucide-phone"
                  :tooltip="__('Call')"
                  :aria-label="__('Call {0}', [row.title])"
                  @click="makeCall(row.phone)"
                />
                <Button
                  :aria-label="__('Open {0}', [row.title])"
                  @click="open(row)"
                >
                  {{ __('Open') }}
                </Button>
              </div>
            </li>
          </TodayCard>

          <TodayCard
            :title="__('Travelling now')"
            tint="mint"
            :card="travelling"
            :count="travelling.data?.length ?? null"
            :empty="!travelling.data?.length"
            :emptyText="__('No one is travelling right now.')"
            emptyIcon="lucide-plane"
          >
            <li v-for="trip in travelling.data" :key="trip.name">
              <RouterLink
                class="row trip flex items-center gap-3 px-4 py-2"
                :to="tripRoute('Trip', trip.name)"
              >
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-base text-ink-gray-9">
                    {{
                      [trip.client_name || trip.name, trip.destination]
                        .filter(Boolean)
                        .join(' · ')
                    }}
                  </span>
                  <span v-if="trip.day" class="block text-sm text-ink-gray-6">
                    {{ __('Day {0} of {1}', [trip.day.day, trip.day.days]) }}
                  </span>
                </span>
                <Badge
                  v-if="trip.concerns"
                  theme="amber"
                  variant="subtle"
                  :label="
                    trip.concerns === 1
                      ? __('1 concern')
                      : __('{0} concerns', [trip.concerns])
                  "
                />
                <span v-else class="good text-sm">{{ __('All good') }}</span>
              </RouterLink>
            </li>
            <template v-if="planTime" #footer>
              <p class="border-t px-4 py-2 text-sm text-ink-gray-6">
                {{ __("Tomorrow's day plans go out at {0}", [planTime]) }}
              </p>
            </template>
          </TodayCard>
        </div>
      </div>
    </div>

    <FollowUpDetails
      v-if="picked"
      :row="picked"
      :kindLabel="KINDS[picked.kind].label"
      :due="dueText(picked)"
      :canCall="canCall(picked)"
      :showOwner="!solo"
      @close="picked = null"
      @open="open(picked)"
      @call="makeCall(picked.phone)"
    />
  </div>
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { useDoctypeModal } from '@/composables/doctypeModal'
import { callEnabled } from '@/composables/telephony'
import { globalStore } from '@/stores/global'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/users'
import { isMobileView } from '@/composables/settings'
import { greetingFor } from '@/utils/home'
import { timeAgo } from '@/utils'
import { formatTaskDue } from '@/utils/task'
import { enquiriesSaved, openNewEnquiry } from '../enquiry/useNewEnquiry'
import FollowUpDetails from './FollowUpDetails.vue'
import KpiCard from './KpiCard.vue'
import TodayCard from './TodayCard.vue'
import { fullMoney, isLate, shortMoney, systemNow } from './today'
import { tripRoute } from '../trip/trip'
import {
  loadDepartures,
  loadEnquiries,
  loadFollowUps,
  loadPlanHour,
  loadQuotes,
  loadTravelling,
  loadWon,
  useCard,
} from './useToday'
import {
  Badge,
  Breadcrumbs,
  Button,
  TabButtons,
  dayjs,
  dayjsLocal,
} from 'frappe-ui'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

const KINDS = {
  task: { icon: 'lucide-circle-check', label: __('Task') },
  booking: {
    icon: 'lucide-calendar-clock',
    label: __('Supplier has not replied'),
  },
  enquiry: {
    icon: 'lucide-message-circle',
    label: __('Enquiry waiting for a reply'),
  },
}

const router = useRouter()
const { user } = sessionStore()
const { getUser, crmUsers, isAdmin } = usersStore()
const { makeCall } = globalStore()
const { showModal } = useDoctypeModal()

const now = systemNow()
const greeting = greetingFor(
  new Date(),
  getUser().first_name || getUser().full_name,
)

// The server returns the people of one's own agency: alone means Solo.
const solo = crmUsers.length <= 1
const scope = ref('mine')
const scopes = [
  { label: __('Everyone'), value: 'everyone' },
  { label: __('Me'), value: 'mine' },
]

const enquiries = useCard(loadEnquiries)
const quotes = useCard(loadQuotes)
const departures = useCard(loadDepartures)
const won = useCard(loadWon)
const travelling = useCard(loadTravelling)
const followUps = useCard(() =>
  loadFollowUps(!solo && scope.value === 'mine' ? user : null),
)

watch(enquiriesSaved, () => {
  enquiries.reload()
  followUps.reload()
})

const picked = ref(null)
watch(scope, () => {
  picked.value = null
  followUps.reload()
})

const followUpCount = computed(() => {
  if (!followUps.data) return null
  const { rows, more } = followUps.data
  return more ? `${rows.length}+` : rows.length
})

const planTime = ref('')
// only a System Manager may read the travel settings
if (isAdmin()) {
  loadPlanHour().then((hour) => {
    if (hour === null) return
    planTime.value = dayjs().hour(hour).minute(0).format('h A')
  })
}

const currency = window.sysdefaults?.currency || 'INR'
const money = (value) => shortMoney(value, currency)

function dueText(row) {
  if (!row.due) return row.since ? timeAgo(row.since) : ''
  if (row.kind === 'task') return formatTaskDue(row.doc)
  return dayjsLocal(row.due).format('D MMM, hh:mm a')
}

const canCall = (row) => Boolean(callEnabled.value && row.phone)

function open(row) {
  if (row.kind === 'task') {
    showModal({
      doctype: 'CRM Task',
      name: row.name,
      title: __('Task'),
      callbacks: {
        afterUpdate: () => {
          picked.value = null
          followUps.reload()
        },
      },
    })
  } else if (row.kind === 'booking') {
    router.push({ name: 'Booking Request', params: { name: row.name } })
  } else {
    router.push(tripRoute('CRM Lead', row.name))
  }
}
</script>

<style scoped>
.page {
  container-type: inline-size;
}
.kpis {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
/* four in a row, or two by two: never three and one */
@container (min-width: 760px) {
  .kpis {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
.lists {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr));
}
li + li {
  border-top: 1px solid var(--pranele-border);
}
.row {
  min-height: 52px;
  position: relative;
}
.row:hover {
  background: var(--pranele-surface-hover);
}
.row.picked {
  background: var(--pranele-accent-soft);
}
/* the whole row picks it; the buttons sit above that */
.pick::after {
  content: '';
  position: absolute;
  inset: 0;
}
.pick:focus-visible,
.trip:focus-visible {
  outline: none;
}
.pick:focus-visible::after,
.trip:focus-visible {
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
.actions {
  position: relative;
  z-index: 1;
}
.late {
  color: var(--pranele-status-red);
}
.good {
  color: var(--pranele-status-green);
}
@media (max-width: 479px) {
  .row {
    flex-wrap: wrap;
  }
}
</style>
