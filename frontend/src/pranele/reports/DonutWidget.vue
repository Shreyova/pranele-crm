<!-- A donut of the reports, with every slice's number and share beside it. -->
<template>
  <div class="donut flex h-full flex-col gap-1.5">
    <div class="min-w-0">
      <div class="truncate text-p-base text-ink-gray-8">
        {{ widget.data.title }}
      </div>
      <div class="truncate text-p-sm text-ink-gray-5">
        {{ widget.data.subtitle }}
      </div>
    </div>
    <div
      v-if="!slices.length"
      class="flex flex-1 items-center justify-center text-base text-ink-gray-6"
    >
      {{ __('No data for this period') }}
    </div>
    <div v-else class="body flex min-h-0 flex-1 gap-4">
      <div class="ring-box min-h-0 min-w-0 flex-1">
        <DonutChart
          :title="widget.data.title"
          :data="slices"
          category="label"
          value="value"
          :maxSlices="slices.length + 1"
          :palette="slices.map((slice) => slice.fill)"
          :centerLabel="__('Total')"
          :format="(value) => value.toLocaleString('en-IN')"
        />
      </div>
      <ul class="legend flex min-h-0 flex-col gap-1 overflow-y-auto">
        <li
          v-for="slice in slices"
          :key="slice.label"
          class="flex items-center gap-2 text-sm"
        >
          <span
            class="size-2 shrink-0 rounded-full"
            :style="{ background: slice.fill }"
            aria-hidden="true"
          />
          <span class="min-w-0 flex-1 truncate text-ink-gray-6">
            {{ slice.label }}
          </span>
          <span class="tabular-nums text-ink-gray-9">
            {{ slice.value.toLocaleString('en-IN') }}
          </span>
          <span class="w-9 text-right tabular-nums text-ink-gray-6">
            {{ shareText(slice.share) }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { DonutChart } from 'frappe-ui/charts'
import { computed } from 'vue'
import { statusWord } from '../words'
import { colorOf, donutSlices, shareText, stageColors } from './reports'

const props = defineProps({
  widget: { type: Object, required: true },
  palette: { type: Object, required: true }, // { colors, surface }
})

const slices = computed(() => {
  const { name, data } = props.widget
  const found = donutSlices(data, __('Others'))
  if (name !== 'deals_by_stage_donut') {
    return found.map((slice) => ({
      ...slice,
      fill: colorOf(props.palette.colors, slice.color),
    }))
  }
  const types = Object.fromEntries(
    data.data.map((row) => [row.stage, row.status_type]),
  )
  const fills = stageColors(
    found.map((slice) => slice.label),
    (stage) => types[stage],
    props.palette,
  )
  return found.map((slice) => ({
    ...slice,
    fill: fills[slice.label],
    label: statusWord('CRM Deal', slice.label),
  }))
})
</script>

<style scoped>
.donut {
  container-type: inline-size;
}
/* the title and the legend are ours; the chart keeps them for screen readers */
.ring-box :deep([data-slot='chart-header']),
.ring-box :deep([data-slot='chart-legend']) {
  display: none;
}
.body {
  align-items: center;
}
.ring-box {
  height: 100%;
}
.legend {
  width: 44%;
  max-height: 100%;
}
@container (max-width: 420px) {
  .body {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }
  .legend {
    width: 100%;
    max-height: 45%;
    flex: none;
  }
}
</style>
