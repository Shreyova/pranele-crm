<!-- L2: the lists inside the open module, then its saved views. -->
<template>
  <div
    v-if="isNarrow"
    class="absolute inset-0 z-20 bg-[var(--pranele-overlay)]"
    aria-hidden="true"
    @click="toggleSubRail()"
  />
  <nav
    class="sub-rail flex h-full shrink-0 flex-col gap-px overflow-y-auto border-r border-outline-gray-1 bg-surface-base px-2.5 pb-3 pt-2"
    :class="{ 'absolute inset-y-0 left-0 z-20': isNarrow }"
    :aria-label="__(title)"
  >
    <div class="flex items-center justify-between pb-2 pl-2">
      <span class="truncate text-md-semibold text-ink-gray-9">
        {{ __(title) }}
      </span>
      <Button
        variant="ghost"
        icon="lucide-panel-left"
        :tooltip="__('Hide menu') + ' ['"
        @click="toggleSubRail()"
      />
    </div>
    <template v-for="group in groups" :key="group.label || ''">
      <div v-if="group.label" class="group-label">{{ __(group.label) }}</div>
      <RouterLink
        v-for="item in group.items"
        :key="item.key"
        :to="item.to"
        class="nav-item"
        :class="{ active: item.key === activeKey, indent: item.indent }"
        :aria-current="item.key === activeKey ? 'page' : undefined"
      >
        <Icon
          v-if="item.icon"
          :icon="item.icon"
          class="nav-icon size-[15px] shrink-0"
        />
        <span class="truncate" :title="__(item.label)">
          {{ __(item.label) }}
        </span>
        <span
          v-if="item.count"
          class="count ml-auto tabular-nums"
          :class="{ alert: item.alert }"
        >
          {{ item.count }}
          <span v-if="item.alert" class="sr-only">{{ __('Late reply') }}</span>
        </span>
      </RouterLink>
    </template>
  </nav>
</template>

<script setup>
import Icon from '@/components/Icon.vue'
import { isNarrow, toggleSubRail } from './useShell'

defineProps({
  title: { type: String, required: true },
  groups: { type: Array, required: true },
  activeKey: { type: String, default: '' },
})
</script>

<style scoped>
.sub-rail {
  width: var(--pranele-size-subrail);
}
.group-label {
  padding: 14px 8px 4px;
  font-size: 11px;
  font-weight: 500;
  line-height: 16px;
  color: var(--pranele-text-tertiary);
}
.nav-item {
  display: flex;
  height: 32px;
  flex-shrink: 0;
  align-items: center;
  gap: 9px;
  border-radius: 8px;
  padding: 0 8px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--pranele-text-secondary);
}
.nav-item.indent {
  padding-left: 32px;
}
.count {
  font-size: 12px;
  color: var(--pranele-text-tertiary);
}
.count.alert {
  position: relative;
  border-radius: 999px;
  padding: 0 6px;
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
.nav-icon {
  color: var(--pranele-text-tertiary);
}
.nav-item:hover {
  background: var(--pranele-surface-hover);
  color: var(--pranele-text);
}
.nav-item.active {
  background: var(--pranele-accent-soft);
  color: var(--pranele-accent-text);
}
.nav-item.active .nav-icon {
  color: var(--pranele-accent);
}
</style>
