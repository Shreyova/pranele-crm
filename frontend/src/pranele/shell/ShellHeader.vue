<!-- Where you are, search, a new enquiry from any page, and you. Other page
     actions belong to the work area. -->
<template>
  <header class="shell-header flex shrink-0 items-center gap-2.5 px-3">
    <div class="w-52 shrink-0">
      <UserDropdown />
    </div>

    <button
      type="button"
      class="search mx-auto flex h-[34px] min-w-0 max-w-[560px] flex-1 items-center gap-2 rounded-5 bg-surface-base pl-3 pr-2 text-left"
      @click="openCommandPalette()"
    >
      <span class="lucide-search size-[15px] shrink-0" aria-hidden="true" />
      <span class="flex-1 truncate text-base">
        {{ __('Search or type a command') }}
      </span>
      <KeyboardShortcut combo="Mod+K" />
    </button>

    <div class="flex shrink-0 items-center justify-end gap-1.5 lg:min-w-52">
      <div class="hidden lg:block">
        <Button
          variant="solid"
          :label="__('New enquiry')"
          iconLeft="lucide-plus"
          @click="openNewEnquiry()"
        />
      </div>
      <div class="lg:hidden">
        <Button
          variant="solid"
          icon="lucide-plus"
          :tooltip="__('New enquiry')"
          :aria-label="__('New enquiry')"
          @click="openNewEnquiry()"
        />
      </div>
      <button
        v-if="showFlow"
        type="button"
        class="ask flex h-8 items-center gap-1.5 rounded-full bg-surface-base pl-2 pr-2.5 text-sm-medium text-ink-gray-9"
        :aria-pressed="agentOpen"
        @click="toggleAgent()"
      >
        <span class="orb" aria-hidden="true" />
        {{ __('Ask Pranele') }}
        <KeyboardShortcut class="hidden xl:flex" combo="Mod+I" />
      </button>
      <SidebarNoticeStack isCollapsed />
      <Button
        v-if="canSendFeedback"
        variant="ghost"
        icon="lucide-message-square"
        :tooltip="__('Feedback')"
        @click="showTrialFeedbackModal = true"
      />
      <span id="notifications-btn" class="relative">
        <Button
          variant="ghost"
          icon="lucide-bell"
          :tooltip="__('Notifications')"
          :aria-label="
            unreadNotificationsCount
              ? __('Notifications, {0} unread', [unreadNotificationsCount])
              : __('Notifications')
          "
          @click="toggleNotifications()"
        />
        <span v-if="unreadNotificationsCount" class="unread" />
      </span>
      <div class="w-9">
        <UserMenu isCollapsed />
      </div>
    </div>

    <!-- The panel opens at its parent's right edge, so this zero-width parent
         stands where the panel's left edge goes. -->
    <div class="notifications">
      <Notifications />
    </div>
  </header>
</template>

<script setup>
import SidebarNoticeStack from '@/components/Layouts/SidebarNoticeStack.vue'
import UserMenu from '@/components/Layouts/UserMenu.vue'
import Notifications from '@/components/Notifications.vue'
import UserDropdown from '@/components/UserDropdown.vue'
import { showTrialFeedbackModal } from '@/composables/modals'
import { useCanSendTrialFeedback } from '@/composables/trialCard'
import { openCommandPalette } from '@/composables/useCommandPalette'
import {
  notificationsStore,
  unreadNotificationsCount,
} from '@/stores/notifications'
import { hasFlowLauncher } from '@/utils/flowLauncher'
import { Button, KeyboardShortcut } from 'frappe-ui'
import { agentOpen, toggleAgent } from '../agent/agentPanel'
import { openNewEnquiry } from '../enquiry/useNewEnquiry'

const { toggle: toggleNotifications } = notificationsStore()
const canSendFeedback = useCanSendTrialFeedback()
const showFlow = hasFlowLauncher()
</script>

<style scoped>
.shell-header {
  height: var(--pranele-size-header);
}
.search {
  color: var(--pranele-text-tertiary);
  box-shadow: var(--pranele-shadow-card);
}
.ask {
  box-shadow:
    0 0 0 1px var(--pranele-ai-border),
    0 1px 2px rgba(106, 69, 232, 0.08);
}
.ask:hover {
  background: var(--pranele-ai-soft);
}
.orb {
  width: 16px;
  height: 16px;
  flex: none;
  border-radius: 50%;
  background: conic-gradient(
    from 210deg,
    var(--pranele-ai-1),
    var(--pranele-ai-2),
    var(--pranele-ai-3),
    var(--pranele-ai-4),
    var(--pranele-ai-1)
  );
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}
.unread {
  position: absolute;
  top: 5px;
  right: 6px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--pranele-status-orange);
  box-shadow: 0 0 0 2px var(--pranele-canvas);
  pointer-events: none;
}
.notifications {
  position: fixed;
  z-index: 30;
  top: var(--pranele-size-header);
  right: 359px;
  width: 0;
}
.notifications > :deep(div) {
  height: calc(100vh - var(--pranele-size-header) - 8px);
  overflow: hidden;
  border-radius: 12px;
  box-shadow: var(--pranele-shadow-pop) !important;
}
.notifications > :deep(div > div) {
  height: 100%;
}
</style>
