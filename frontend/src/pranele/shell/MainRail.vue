<!-- L1: the product's modules, each in its own colour when selected. -->
<template>
  <nav
    class="rail flex max-h-full shrink-0 flex-col items-center gap-1 self-center overflow-y-auto rounded-6 bg-surface-base pb-2 pt-2.5"
    :class="{ compact: railCompact }"
    :aria-label="__('Modules')"
  >
    <template v-for="(section, i) in ordered" :key="section.name">
      <span
        v-if="section.pinned && !ordered[i - 1]?.pinned"
        class="my-1 h-px w-8 shrink-0 bg-[var(--pranele-border)]"
      />
      <Tooltip :text="__(section.name)" side="right" :disabled="!railCompact">
        <component
          :is="section.views ? RouterLink : PlainButton"
          v-bind="section.views ? { to: section.views[0].to } : {}"
          class="rail-item"
          :class="{ active: section.name === active }"
          :style="{
            '--mod': `var(--pranele-status-${section.hue})`,
            '--mod-soft': `var(--pranele-status-${section.hue}-soft)`,
          }"
          :aria-label="__(section.name)"
          :aria-current="section.name === active ? 'true' : undefined"
          @click="section.onClick?.()"
        >
          <span class="rail-icon">
            <Icon :icon="section.icon" class="size-[19px]" />
          </span>
          <span v-if="!railCompact" class="max-w-full truncate">
            {{ __(section.name) }}
          </span>
        </component>
      </Tooltip>
    </template>
    <Button
      class="mt-0.5 shrink-0"
      variant="ghost"
      size="sm"
      :icon="railCompact ? 'lucide-chevrons-right' : 'lucide-chevrons-left'"
      :tooltip="railCompact ? __('Show labels') : __('Collapse to icons')"
      @click="railCompact = !railCompact"
    />
  </nav>
</template>

<script setup>
import Icon from '@/components/Icon.vue'
import { showSettings } from '@/composables/settings'
import { railCompact } from './useShell'
import { Tooltip } from 'frappe-ui'
import { computed, h } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  sections: { type: Array, required: true },
  active: { type: String, default: '' },
})

// `is="button"` would pick up Frappe UI's globally registered Button
const PlainButton = (_, { slots }) =>
  h('button', { type: 'button' }, slots.default())
// declared (as none), so that every attribute, aria-label too, reaches the button
PlainButton.props = []

// Settings is a dialog, not a page, so it is a button and never selected
const settings = {
  name: 'Settings',
  icon: 'settings',
  hue: 'gray',
  pinned: true,
  onClick: () => (showSettings.value = true),
}

const ordered = computed(() => [
  ...props.sections.filter((section) => !section.pinned),
  ...props.sections.filter((section) => section.pinned),
  settings,
])
</script>

<style scoped>
.rail {
  width: var(--pranele-size-rail);
  box-shadow: var(--pranele-shadow-panel);
}
.rail.compact {
  width: 52px;
}
.rail-item {
  display: flex;
  width: 60px;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  border-radius: 10px;
  padding: 6px 0 5px;
  font-size: 11px;
  font-weight: 500;
  line-height: 13px;
  color: var(--pranele-text-tertiary);
}
.compact .rail-item {
  width: 40px;
  padding: 2px 0;
}
.rail-icon {
  display: grid;
  width: 36px;
  height: 32px;
  place-items: center;
  border-radius: 9px;
  color: var(--pranele-text-secondary);
}
.rail-item:hover .rail-icon {
  background: var(--pranele-surface-hover);
}
.rail-item.active {
  color: var(--mod);
}
.rail-item.active .rail-icon {
  background: var(--mod-soft);
  color: var(--mod);
  box-shadow:
    0 6px 14px -5px color-mix(in srgb, var(--mod) 60%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--mod) 18%, transparent);
}
</style>
