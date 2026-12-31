<!-- One number of the Today page. The whole card opens the list behind it. -->
<template>
  <div
    class="kpi relative flex min-h-[116px] flex-col gap-1 rounded-6 p-4"
    :style="{ '--tint': `var(--pranele-card-${tint})` }"
  >
    <component
      :is="card.error ? 'span' : RouterLink"
      class="kpi-link text-sm-medium text-ink-gray-6"
      v-bind="card.error ? {} : { to }"
    >
      {{ label }}
    </component>
    <CardError v-if="card.error" @retry="card.reload()" />
    <template v-else-if="!card.data">
      <Skeleton class="mt-1 h-7 w-20 rounded-3" />
      <Skeleton class="mt-1 h-4 w-28 rounded-3" />
    </template>
    <template v-else>
      <span
        class="text-3xl-semibold tabular-nums text-ink-gray-9"
        :title="fullValue"
      >
        {{ value }}
      </span>
      <div
        class="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-gray-6"
      >
        <span v-if="note">{{ note }}</span>
        <Badge v-if="chip" :label="chip" :theme="chipTheme" variant="subtle" />
      </div>
    </template>
  </div>
</template>

<script setup>
import CardError from './CardError.vue'
import { Badge, Skeleton } from 'frappe-ui'
import { RouterLink } from 'vue-router'

defineProps({
  label: { type: String, required: true },
  card: { type: Object, required: true },
  to: { type: Object, required: true },
  tint: { type: String, required: true },
  value: { type: [String, Number], default: '' },
  fullValue: { type: String, default: undefined },
  note: { type: String, default: '' },
  chip: { type: String, default: '' },
  chipTheme: { type: String, default: 'amber' },
})
</script>

<style scoped>
.kpi {
  background: linear-gradient(
    160deg,
    var(--pranele-surface) 35%,
    color-mix(in srgb, var(--tint) 40%, var(--pranele-surface))
  );
  box-shadow: var(--pranele-shadow-card);
}
.kpi:has(a:hover) {
  box-shadow: var(--pranele-shadow-raised);
}
.kpi-link::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
}
.kpi-link:focus-visible {
  outline: none;
}
.kpi-link:focus-visible::after {
  box-shadow: 0 0 0 2px var(--pranele-focus);
}
</style>
