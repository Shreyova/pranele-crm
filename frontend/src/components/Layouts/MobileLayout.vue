<template>
  <div class="flex h-screen w-screen">
    <MobileSidebar />
    <div class="flex h-full flex-1 flex-col overflow-auto bg-surface-base">
      <MobileAppHeader />
      <slot />
    </div>
    <AgentPanel v-if="hasAgent && agentOpen" />
    <GlobalModals />
  </div>
</template>
<script setup>
import MobileSidebar from '@/components/Mobile/MobileSidebar.vue'
import MobileAppHeader from '@/components/Mobile/MobileAppHeader.vue'
import GlobalModals from '@/components/Modals/GlobalModals.vue'
import AgentPanel from '@/pranele/agent/AgentPanel.vue'
import { agentOpen } from '@/pranele/agent/agentPanel'
import { hasFlowLauncher } from '@/utils/flowLauncher'
import { availabilityStore } from '@/stores/availability'

// listen for status changes from the start, not only once a picker opens
availabilityStore()

const hasAgent = hasFlowLauncher()
// it covers the page here, so it is not left open from the last visit
agentOpen.value = false
</script>
