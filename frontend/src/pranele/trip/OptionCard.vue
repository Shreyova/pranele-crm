<!-- One option of a quote with the totals the server worked out. -->
<template>
  <div
    class="option flex flex-col gap-2 rounded-6 p-4"
    :style="{ background: `var(--pranele-card-${option.tint})` }"
  >
    <h3 class="flex items-center gap-2 text-base-medium text-ink-gray-9">
      {{ __(option.name) }}
      <span
        v-if="option.accepted"
        class="accepted flex items-center gap-1 text-sm-medium"
      >
        <span class="lucide-circle-check size-4" aria-hidden="true" />
        {{ __('Accepted {0}', [acceptedOn]) }}
      </span>
    </h3>
    <p>
      <span class="sr-only">{{ __('Selling price') }}</span>
      <span class="text-3xl-semibold tabular-nums text-ink-gray-9">
        {{ money(option.sell) }}
      </span>
    </p>
    <dl class="mt-auto grid grid-cols-3 gap-2 text-sm">
      <div
        v-for="[label, value] in [
          [__('Cost'), option.cost],
          [__('Margin'), option.margin],
          [__('Per person'), option.perPerson],
        ]"
        :key="label"
        class="min-w-0"
      >
        <dt class="text-ink-gray-6">{{ label }}</dt>
        <dd class="truncate tabular-nums text-ink-gray-9">
          {{ money(value) }}
        </dd>
      </div>
    </dl>
  </div>
</template>

<script setup>
defineProps({
  option: { type: Object, required: true },
  acceptedOn: { type: String, default: '' },
  money: { type: Function, required: true },
})
</script>

<style scoped>
.accepted {
  color: var(--pranele-status-green);
}
</style>
