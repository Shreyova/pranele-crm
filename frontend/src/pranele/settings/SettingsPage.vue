<!-- One page of settings: the way back, Save, and what the person may do. -->
<template>
  <RecordFrame
    :page="page"
    :back="{ label: __('Settings'), route: settingsHome }"
  >
    <template #actions><slot name="actions" /></template>
    <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <h1 class="text-2xl-semibold text-ink-gray-9">{{ title }}</h1>
      <p v-if="failure" role="alert" class="failure text-p-base">
        {{ failure }}
      </p>
      <p v-if="readOnly" class="text-p-base text-ink-gray-6">
        {{ __('You can view these settings but not change them.') }}
      </p>
      <slot />
    </div>
  </RecordFrame>
  <Dialog
    v-if="leaving"
    :open="true"
    size="sm"
    :title="__('Discard changes?')"
    :message="__('What you typed will be lost.')"
    :actions="[
      { label: __('Keep editing'), onClick: () => answer(false) },
      {
        label: __('Discard'),
        variant: 'solid',
        theme: 'red',
        onClick: () => answer(true),
      },
    ]"
    @update:open="(open) => !open && answer(false)"
  />
</template>

<script setup>
import { useEventListener } from '@vueuse/core'
import { Dialog } from 'frappe-ui'
import { ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import RecordFrame from '../clients/RecordFrame.vue'
import { settingsHome } from '../pages'

const props = defineProps({
  title: { type: String, required: true },
  page: { type: Object, required: true },
  failure: { type: String, default: '' },
  readOnly: { type: Boolean, default: false },
  changed: { type: Boolean, default: false },
})

const leaving = ref(null) // called with whether to go
onBeforeRouteLeave(
  () => !props.changed || new Promise((go) => (leaving.value = go)),
)
function answer(go) {
  leaving.value?.(go)
  leaving.value = null
}
useEventListener(window, 'beforeunload', (event) => {
  if (props.changed) event.preventDefault()
})
</script>

<style scoped>
.failure {
  padding: 8px 12px;
  white-space: pre-line;
  border-radius: 8px;
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
