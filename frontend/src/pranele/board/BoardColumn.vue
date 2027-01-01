<template>
  <!-- closed, "Did not go ahead" is a narrow strip that opens on click -->
  <button
    v-if="folded"
    type="button"
    :style="colours"
    class="column folded flex shrink-0 flex-col items-center gap-2 rounded-6 py-3 text-sm text-ink-gray-7"
    :class="{ target: over, open: canDrop }"
    :aria-label="__('Show {0}', [__(stage.label)])"
    @click="$emit('unfold')"
    v-on="dropEvents"
  >
    <span
      :class="stage.icon"
      class="size-4"
      :style="{ color: 'var(--stage)' }"
      aria-hidden="true"
    />
    <span class="tabular-nums">{{ loading ? '' : cards.length }}</span>
    <span class="sideways">{{ __(stage.label) }}</span>
  </button>
  <section
    v-else
    :style="colours"
    class="column flex shrink-0 flex-col rounded-6"
    :class="{ target: over, open: canDrop }"
    :aria-label="__(stage.label)"
    v-on="dropEvents"
  >
    <header class="flex items-center gap-2 px-3 py-2.5">
      <h2 class="min-w-0 text-base-medium text-ink-gray-9">
        <StageLabel :name="stage.key" />
      </h2>
      <span v-if="!loading" class="text-sm tabular-nums text-ink-gray-6">
        {{ cards.length }}
      </span>
      <Button
        v-if="foldable"
        class="ml-auto"
        variant="ghost"
        size="sm"
        icon="lucide-chevrons-right"
        :aria-label="__('Hide {0}', [__(stage.label)])"
        @click="$emit('fold')"
      />
    </header>
    <div class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
      <template v-if="loading">
        <Skeleton v-for="i in 3" :key="i" class="h-24 shrink-0 rounded-5" />
      </template>
      <p v-else-if="!cards.length" class="px-1 py-2 text-sm text-ink-gray-6">
        {{ __('No trips here') }}
      </p>
      <template v-else>
        <slot v-for="item in cards.slice(0, shown)" :key="item.key" :item />
        <Button
          v-if="cards.length > shown"
          class="shrink-0"
          variant="ghost"
          :label="__('Show more')"
          @click="shown += PAGE"
        />
      </template>
    </div>
  </section>
</template>

<script setup>
import { Button, Skeleton } from 'frappe-ui'
import { computed, ref } from 'vue'
import StageLabel from './StageLabel.vue'

const PAGE = 30

const props = defineProps({
  stage: { type: Object, required: true },
  cards: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  folded: { type: Boolean, default: false },
  foldable: { type: Boolean, default: false },
  dragging: { type: Boolean, default: false },
  canDrop: { type: Boolean, default: false },
})
const emit = defineEmits(['fold', 'unfold', 'drop'])

const shown = ref(PAGE)
const colours = computed(() => ({
  '--stage': `var(--pranele-status-${props.stage.hue})`,
  '--stage-soft': `var(--pranele-status-${props.stage.hue}-soft)`,
}))

// Every column takes a drop, so one that is not allowed can say why.
const inside = ref(false)
const over = computed(() => inside.value && props.canDrop)
const dropEvents = {
  dragover: (event) => {
    if (!props.dragging) return
    event.preventDefault()
    inside.value = true
  },
  dragleave: (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) inside.value = false
  },
  drop: (event) => {
    event.preventDefault()
    inside.value = false
    emit('drop')
  },
}
</script>

<style scoped>
.column {
  width: 272px;
  background: var(--stage-soft);
  border-top: 3px solid var(--stage);
  scroll-snap-align: start;
}
.column.folded {
  width: 44px;
}
.column.open {
  box-shadow: inset 0 0 0 1px var(--pranele-border);
}
.column.target {
  background: var(--pranele-accent-soft);
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
.folded:focus-visible {
  outline: 2px solid var(--pranele-focus);
  outline-offset: -2px;
}
.sideways {
  writing-mode: vertical-rl;
}
</style>
