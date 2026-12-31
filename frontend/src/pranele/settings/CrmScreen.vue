<!-- CRM's own settings screens, unchanged, as pages. -->
<template>
  <LayoutHeader>
    <template #left-header>
      <Button
        variant="ghost"
        iconLeft="lucide-chevron-left"
        :label="__('Settings')"
        @click="router.push({ name: settingsHome })"
      />
    </template>
    <template v-if="tabs.length > 1" #right-header>
      <TabButtons v-model="shown" :options="tabs" />
    </template>
  </LayoutHeader>
  <div class="min-h-0 flex-1 overflow-y-auto">
    <div class="mx-auto flex h-full w-full max-w-4xl flex-col">
      <component :is="SCREENS[shown]" />
    </div>
  </div>
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue'
import { isWhatsAppInstalled } from '@/composables/whatsapp'
import { Button, TabButtons } from 'frappe-ui'
import { computed, defineAsyncComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import { settingsHome } from '../pages'

const props = defineProps({
  screen: { type: String, required: true }, // email, phone or times
})
const router = useRouter()

const SCREENS = {
  email: defineAsyncComponent(
    () => import('@/components/Settings/EmailConfig.vue'),
  ),
  templates: defineAsyncComponent(
    () => import('@/components/Settings/EmailTemplate/EmailTemplatePage.vue'),
  ),
  whatsapp: defineAsyncComponent(
    () => import('@/components/Settings/WhatsAppSettings.vue'),
  ),
  phone: defineAsyncComponent(
    () => import('@/components/Settings/Telephony/TelephonyPage.vue'),
  ),
  times: defineAsyncComponent(
    () => import('@/components/Settings/Sla/SlaConfig.vue'),
  ),
}
const shown = ref(props.screen)
const tabs = computed(() =>
  props.screen !== 'email'
    ? []
    : [
        { label: __('Email accounts'), value: 'email' },
        { label: __('Email templates'), value: 'templates' },
        ...(isWhatsAppInstalled.value
          ? [{ label: __('WhatsApp'), value: 'whatsapp' }]
          : []),
      ],
)
</script>
