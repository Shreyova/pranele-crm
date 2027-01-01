<!--
  A panel at the right edge of the page, over the page. Full screen on a phone.
  The parent decides if it may close: `close` is only a request.
-->
<template>
  <DialogRoot :open="true">
    <DialogPortal>
      <DialogOverlay
        class="overlay fixed inset-0 z-50 bg-black-overlay-200 dark:bg-black-overlay-700"
      />
      <DialogContent
        class="sheet fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-surface-elevation-1 focus:outline-none"
        :class="wide ? 'sm:w-[min(760px,92vw)]' : 'sm:w-[440px]'"
        :aria-describedby="undefined"
        @open-auto-focus="$emit('openAutoFocus', $event)"
        @escape-key-down.prevent="$emit('close')"
        @interact-outside.prevent
      >
        <header
          class="flex shrink-0 items-center justify-between border-b px-5 py-3"
        >
          <DialogTitle class="text-lg-semibold text-ink-gray-9">
            {{ title }}
          </DialogTitle>
          <Button
            variant="ghost"
            icon="lucide-x"
            :aria-label="__('Close')"
            @click="$emit('close')"
          />
        </header>
        <div ref="body" class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <slot />
        </div>
        <footer v-if="$slots.footer" class="shrink-0 border-t px-5 py-3">
          <slot name="footer" />
        </footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup>
import { Button } from 'frappe-ui'
import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { useTemplateRef } from 'vue'

defineProps({
  title: { type: String, required: true },
  wide: { type: Boolean, default: false }, // for more than a form
})
defineEmits(['close', 'openAutoFocus'])

const body = useTemplateRef('body')
defineExpose({ scrollToTop: () => body.value?.scrollTo({ top: 0 }) })
</script>

<style scoped>
.sheet {
  box-shadow: var(--pranele-shadow-pop);
}
@media (prefers-reduced-motion: no-preference) {
  .sheet {
    animation: slide-in 180ms ease-out;
  }
  .overlay {
    animation: fade-in 180ms ease-out;
  }
}
@keyframes slide-in {
  from {
    transform: translateX(24px);
    opacity: 0;
  }
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
}
</style>
