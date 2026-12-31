<!-- A line or bar chart of the reports. -->
<template>
  <component :is="CHARTS[kind]" v-bind="chart">
    <template #empty>
      <span class="text-base text-ink-gray-6">
        {{ __('No data for this period') }}
      </span>
    </template>
  </component>
</template>

<script setup>
import { statusesStore } from '@/stores/statuses'
import { getAxisChartKind, toAxisChartProps } from '@/utils/dashboardCharts'
import { AreaChart, BarChart, LineChart } from 'frappe-ui/charts'
import { computed } from 'vue'
import { dressAxisChart, stageColors } from './reports'

const props = defineProps({
  widget: { type: Object, required: true },
  palette: { type: Object, required: true }, // { colors, surface }
})

const CHARTS = { line: LineChart, area: AreaChart, bar: BarChart }
const currency = window.sysdefaults?.currency || 'INR'
const { getDealStatus } = statusesStore()

const kind = computed(() => getAxisChartKind(props.widget.data))
const chart = computed(() => {
  const { name, data } = props.widget
  const stages = name === 'funnel_conversion'
  return dressAxisChart(toAxisChartProps(data), {
    colors: props.palette.colors,
    currency,
    barColors: stages
      ? stageColors(
          data.data.map((row) => row.stage),
          (stage) => getDealStatus(stage)?.type,
          props.palette,
        )
      : undefined,
  })
})
</script>
