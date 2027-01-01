<!-- CRM's dashboard in Pranele's look: the same widgets, numbers and places. -->
<template>
  <InsightsDashboard v-if="hasInsights" />
  <template v-else>
    <LayoutHeader>
      <template #left-header>
        <h1 class="text-lg-medium text-ink-gray-9">{{ __('Reports') }}</h1>
      </template>
      <template #right-header>
        <ReportFilters v-if="!isNarrow" v-bind="filterProps" @change="change" />
        <Button
          v-if="isAdmin()"
          :label="__('Edit layout')"
          iconLeft="lucide-pen-line"
          @click="router.push({ name: 'Dashboard Layout' })"
        />
      </template>
    </LayoutHeader>
    <div ref="page" class="reports min-h-0 flex-1 overflow-y-auto">
      <div v-if="isNarrow" class="px-3 pt-3 sm:px-5">
        <ReportFilters v-bind="filterProps" @change="change" />
      </div>
      <div
        v-if="card.error"
        role="alert"
        class="failure mx-3 mt-3 flex items-center gap-2 rounded-4 px-3 py-2 text-base sm:mx-5"
      >
        {{ __('Could not load reports.') }}
        <Button :label="__('Retry')" size="sm" @click="card.reload()" />
      </div>
      <div
        v-else
        class="grid-area p-1 sm:p-3"
        :aria-busy="card.loading"
        :aria-label="card.loading ? __('Loading reports') : undefined"
      >
        <template v-for="widget in widgets" :key="widget.layout.i">
          <div
            v-if="widget.type !== 'spacer'"
            class="widget p-2"
            :class="{ number: widget.type === 'number_chart' }"
            :style="placeStyle(widget.place)"
          >
            <Skeleton
              v-if="card.loading || !widget.data"
              class="h-full w-full rounded-6"
            />
            <NumberWidget
              v-else-if="widget.type === 'number_chart'"
              :widget="widget"
            />
            <section
              v-else
              class="chart pranele-card h-full rounded-6 bg-surface-base p-4"
              :aria-label="widget.data.title"
            >
              <component
                :is="widget.type === 'donut_chart' ? DonutWidget : AxisWidget"
                :widget="widget"
                :palette="palette"
              />
            </section>
          </div>
        </template>
      </div>
    </div>
  </template>
</template>

<script setup>
import InsightsDashboard from '@/components/Dashboard/InsightsDashboard.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
import { getSettings } from '@/stores/settings'
import { usersStore } from '@/stores/users'
import { getLastXDays, parseDateRange } from '@/utils/dashboard'
import { Button, Skeleton, call, usePageMeta } from 'frappe-ui'
import { useChartTokens } from 'frappe-ui/charts'
import { computed, reactive, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { isNarrow } from '../shell/useShell'
import { useCard } from '../today/useToday'
import AxisWidget from './AxisWidget.vue'
import DonutWidget from './DonutWidget.vue'
import NumberWidget from './NumberWidget.vue'
import ReportFilters from './ReportFilters.vue'
import { STANDARD_LAYOUT, placeWidgets } from './reports'

const hasInsights = Boolean(window.is_insights_installed)
const router = useRouter()
const { crmUsers, isAdmin, isManager } = usersStore()
const { brand } = getSettings()
const solo = crmUsers.length <= 1

const filters = reactive({ period: getLastXDays(), user: null })
// the people whose numbers the server lets you pick; null means everyone
const allowed = shallowRef([])
const people = computed(() => {
  if (solo || !(isAdmin() || isManager())) return []
  const names = crmUsers.map((user) => user.name)
  return allowed.value
    ? names.filter((name) => allowed.value.includes(name))
    : names
})
const filterProps = computed(() => ({ filters, people: people.value }))

async function load() {
  const [from_date, to_date] = parseDateRange(filters.period)
  const { layout, users } = await call('crm.api.dashboard.get_dashboard', {
    from_date,
    to_date,
    user: filters.user,
    include_users: true,
  })
  allowed.value = users
  return layout
}
const card = hasInsights ? reactive({}) : useCard(load)

function change(value) {
  Object.assign(filters, value)
  card.reload()
}

const widgets = computed(() =>
  placeWidgets(card.data || STANDARD_LAYOUT, { solo }),
)
const placeStyle = ({ x, y, w, h }) => ({
  '--column': `${x + 1} / span ${w}`,
  '--row': `${y + 1} / span ${h}`,
})

// The chart library reads the page's --chart-categorical-* colours, set below.
const page = ref(null)
const { tokens } = useChartTokens(page)
const palette = computed(() => ({
  colors: tokens.value.categorical.slice(0, 8),
  surface: tokens.value.categorical[8],
}))

usePageMeta(() => ({ title: __('Reports'), icon: brand.favicon }))
</script>

<style scoped>
/* reports.js names these: six for what has no colour of its own, then teal and
   grey for stages and leftovers. The ninth is the card behind them. */
.reports {
  --chart-categorical-1: var(--pranele-accent);
  --chart-categorical-2: var(--pranele-status-orange);
  --chart-categorical-3: var(--pranele-status-green);
  --chart-categorical-4: var(--pranele-status-violet);
  --chart-categorical-5: var(--pranele-status-amber);
  --chart-categorical-6: var(--pranele-status-pink);
  --chart-categorical-7: var(--pranele-status-teal);
  --chart-categorical-8: var(--pranele-status-gray);
  --chart-categorical-9: var(--pranele-surface);
}
.grid-area {
  display: grid;
  grid-template-columns: repeat(20, minmax(0, 1fr));
  grid-auto-rows: 42px;
}
.widget {
  grid-column: var(--column);
  grid-row: var(--row);
}
.chart {
  box-shadow: var(--pranele-shadow-card);
}
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
/* one below the other, in the same order; the numbers two by two */
@media (max-width: 1023px) {
  .grid-area {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: auto;
  }
  .widget {
    grid-column: 1 / -1;
    grid-row: auto;
    height: 380px;
  }
  .widget.number {
    grid-column: auto;
    height: 126px;
  }
}
</style>
