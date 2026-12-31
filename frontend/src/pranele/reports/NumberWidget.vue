<!-- One number of the reports, and how it changed against the period before. -->
<template>
  <div
    class="number flex h-full flex-col gap-1 rounded-6 px-4 py-3"
    :style="{ '--tint': `var(--pranele-card-${widget.tint})` }"
  >
    <div class="flex items-start gap-1.5 text-sm-medium text-ink-gray-6">
      <span class="line-clamp-2 min-w-0">{{ __(widget.data.title) }}</span>
      <Tooltip v-if="widget.data.tooltip" :text="__(widget.data.tooltip)">
        <button
          type="button"
          class="info relative flex shrink-0 rounded-full focus-visible:focus-ring"
          :aria-label="__(widget.data.tooltip)"
        >
          <span class="lucide-info size-3.5" aria-hidden="true" />
        </button>
      </Tooltip>
    </div>
    <div class="mt-auto flex flex-wrap items-baseline gap-x-2">
      <span
        class="text-2xl-semibold tabular-nums text-ink-gray-9"
        :title="texts.title"
      >
        {{ texts.value }}
      </span>
      <span
        class="text-sm-medium tabular-nums"
        :class="`tone-${texts.tone}`"
        :title="__('Compared with the period before')"
      >
        {{ texts.delta }}
        <span class="sr-only">
          {{ __('Compared with the period before') }}
        </span>
      </span>
    </div>
  </div>
</template>

<script setup>
import { Tooltip } from 'frappe-ui'
import { computed } from 'vue'
import { numberTexts } from './reports'

const props = defineProps({ widget: { type: Object, required: true } })

const currency = window.sysdefaults?.currency || 'INR'
const texts = computed(() => numberTexts(props.widget, currency))
</script>

<style scoped>
.number {
  background: linear-gradient(
    160deg,
    var(--pranele-surface) 35%,
    color-mix(in srgb, var(--tint) 40%, var(--pranele-surface))
  );
  box-shadow: var(--pranele-shadow-card);
}
/* a larger target than the icon */
.info::after {
  content: '';
  position: absolute;
  inset: -6px;
}
.tone-good {
  color: var(--pranele-status-green);
}
.tone-bad {
  color: var(--pranele-status-red);
}
.tone-none {
  color: var(--pranele-text-tertiary);
}
</style>
