<!--
  The desktop shell from the Pranele design system: a header and a floating main
  rail on the canvas, and one floating panel with the sub-rail and the work.
-->
<template>
  <div class="shell flex h-screen w-screen flex-col">
    <ShellHeader />
    <div class="flex min-h-0 flex-1 gap-2 pb-2 pl-2 pr-2">
      <MainRail :sections="sections" :active="section?.name" />
      <div
        class="shell-panel relative flex min-w-0 flex-1 overflow-hidden rounded-6 bg-surface-base"
      >
        <SubRail
          v-if="groups.length && subRailOpen"
          :title="section.name"
          :icon="section.icon"
          :groups="groups"
          :activeKey="activeKey"
        />
        <div class="flex h-full min-w-0 flex-1 flex-col overflow-auto">
          <div class="work-header flex border-b">
            <Button
              v-if="groups.length && !subRailOpen"
              class="my-auto ml-2 shrink-0"
              variant="ghost"
              icon="lucide-panel-left"
              :tooltip="__('Show menu')"
              @click="toggleSubRail()"
            />
            <AppHeader class="min-w-0 flex-1 !border-b-0" />
          </div>
          <slot />
        </div>
      </div>
      <AgentPanel v-if="hasAgent && agentOpen" />
    </div>
    <Settings />
    <GlobalModals />
  </div>
</template>

<script setup>
import AppHeader from '@/components/Layouts/AppHeader.vue'
import GlobalModals from '@/components/Modals/GlobalModals.vue'
import Settings from '@/components/Settings/Settings.vue'
import { availabilityStore } from '@/stores/availability'
import { usersStore } from '@/stores/users'
import { viewsStore } from '@/stores/views'
import { hasFlowLauncher } from '@/utils/flowLauncher'
import { getNavigationItems } from '@/utils/navigation'
import router from '@/router'
import AgentPanel from '../agent/AgentPanel.vue'
import { agentOpen } from '../agent/agentPanel'
import { listRoute } from '../pages'
import { menuKey, menuSections, sectionFor, subRailGroups } from '../navigation'
import { typeKeyOf, withTypes } from '../suppliers/suppliers'
import { ensureSuppliers, supplierRows } from '../suppliers/useSuppliers'
import { withOpenBookings } from '../trip/bookings/bookings'
import { ensureOpenBookings, openBookings } from '../trip/bookings/useBookings'
import MainRail from './MainRail.vue'
import ShellHeader from './ShellHeader.vue'
import SubRail from './SubRail.vue'
import { closeOverWork, isNarrow, subRailOpen, toggleSubRail } from './useShell'
import { useEventListener } from '@vueuse/core'
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'

// listen for status changes from the start, not only once a picker opens
availabilityStore()

const hasAgent = hasFlowLauncher()
const route = useRoute()
const users = usersStore()
const { isAdmin, isManager } = users
const { getPinnedViews, getPublicViews } = viewsStore()

const links = getNavigationItems()
const sections = computed(() =>
  menuSections(links, (name) => router.hasRoute(name), {
    admin: isAdmin(),
    manager: isManager(),
    solo: users.crmUsers?.length <= 1,
  }),
)
const section = computed(() => sectionFor(sections.value, route.name))
const groups = computed(() =>
  withOpenBookings(
    withTypes(
      subRailGroups(section.value, {
        pinned: getPinnedViews(),
        publicViews: getPublicViews(),
      }),
      supplierRows.value,
    ),
    openBookings.value,
  ),
)
watch(
  () => section.value?.name === 'Suppliers',
  (open) => {
    if (!open) return
    ensureSuppliers()
    ensureOpenBookings()
  },
  { immediate: true },
)

// A saved view's key is its name; a list's is its route. A default view that is
// not in the menu still marks its list.
const activeKey = computed(() => {
  const view = route.query.view
  const listed = groups.value.some((group) =>
    group.items.some((item) => item.key === view),
  )
  return listed
    ? view
    : typeKeyOf(route) || menuKey(section.value, listRoute(route.name))
})

watch(() => route.fullPath, closeOverWork)

// Esc closes the sub-rail where it lies over the work
useEventListener(window, 'keydown', (event) => {
  if (event.key !== 'Escape' || event.defaultPrevented) return
  if (!isNarrow.value || !subRailOpen.value) return
  if (document.querySelector('[role="dialog"]')) return
  closeOverWork()
})

// "[" folds the sub-rail, unless someone is typing or a dialog is open
useEventListener(window, 'keydown', (event) => {
  if (event.key !== '[' || event.metaKey || event.ctrlKey || event.altKey)
    return
  if (event.defaultPrevented || !groups.value.length) return
  if (event.target.closest?.('input, textarea, select, [contenteditable]')) {
    return
  }
  if (document.querySelector('[role="dialog"]')) return
  toggleSubRail()
})
</script>

<style scoped>
.shell {
  background: var(--pranele-canvas);
}
/* the page's header in its section's colour (theme.css has the phone's) */
.work-header {
  background: var(--pranele-section-soft);
  border-color: color-mix(in srgb, var(--pranele-section) 22%, transparent);
}
.shell-panel {
  box-shadow: var(--pranele-shadow-panel);
}
</style>
