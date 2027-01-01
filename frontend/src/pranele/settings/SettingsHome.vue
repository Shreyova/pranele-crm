<!-- Every setting the person can open, as cards. -->
<template>
  <LayoutHeader>
    <template #left-header>
      <h1 class="text-lg-medium text-ink-gray-9">{{ __('Settings') }}</h1>
    </template>
    <template v-if="!isMobileView" #right-header>
      <Button :label="__('Other CRM settings')" @click="showSettings = true" />
    </template>
  </LayoutHeader>
  <div class="min-h-0 flex-1 overflow-y-auto">
    <ul class="grid gap-4 px-3 py-4 sm:grid-cols-2 sm:px-5 xl:grid-cols-4">
      <li v-for="page in pages" :key="page.route">
        <RouterLink
          :to="{ name: page.route }"
          class="card pranele-card flex h-full flex-col overflow-hidden rounded-6 bg-surface-elevation-1"
          :style="{
            '--hue': `var(--pranele-status-${page.hue})`,
            '--soft': `var(--pranele-status-${page.hue}-soft)`,
          }"
        >
          <span class="head p-4">
            <span class="tile grid size-9 place-items-center rounded-4">
              <Icon :icon="page.icon" class="size-[18px]" />
            </span>
          </span>
          <span class="flex flex-col gap-1 p-4">
            <span class="text-base-medium text-ink-gray-9">
              {{ __(page.label) }}
            </span>
            <span class="text-p-sm text-ink-gray-6">
              {{ __(page.summary) }}
            </span>
          </span>
        </RouterLink>
      </li>
    </ul>
  </div>
</template>

<script setup>
import Icon from '@/components/Icon.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
import { isMobileView, showSettings } from '@/composables/settings'
import { usersStore } from '@/stores/users'
import { Button } from 'frappe-ui'
import { computed } from 'vue'
import { settingsPages } from '../pages'

const { isAdmin, isManager } = usersStore()
// Team too for one who works alone: this is where they add a second person
const pages = computed(() =>
  settingsPages.filter(
    (page) => !page.for || isAdmin() || (page.for === 'manager' && isManager()),
  ),
)
</script>

<style scoped>
.card {
  box-shadow: var(--pranele-shadow-card);
}
.head {
  background: var(--soft);
}
.tile {
  color: var(--hue);
  background: var(--pranele-surface);
}
.card:hover {
  box-shadow: var(--pranele-shadow-panel);
}
.card:focus-visible {
  outline: 2px solid var(--pranele-focus);
  outline-offset: 2px;
}
</style>
