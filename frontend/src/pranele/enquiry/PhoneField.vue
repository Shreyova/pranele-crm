<!-- A phone number with its country code. -->
<template>
  <div class="space-y-1.5">
    <label :for="id" class="block text-sm text-ink-gray-6">{{ label }}</label>
    <div class="flex gap-2">
      <div class="code relative shrink-0 rounded-4 border">
        <span
          class="flex h-full items-center gap-1 px-2 text-base text-ink-gray-8"
          aria-hidden="true"
        >
          {{ codeOf(codes, country) || '+' }}
          <span class="lucide-chevron-down size-4 text-ink-gray-6" />
        </span>
        <!-- the browser's own list, which can be searched by typing -->
        <select
          v-model="country"
          class="absolute inset-0 w-full cursor-pointer opacity-0"
          :aria-label="__('Country code')"
        >
          <option v-for="entry in codes" :key="entry.name" :value="entry.name">
            {{ entry.name }} ({{ entry.code }})
          </option>
        </select>
      </div>
      <TextInput
        :id="id"
        ref="input"
        v-model="number"
        class="flex-1"
        type="tel"
        :aria-describedby="warning ? `${id}-warning` : undefined"
      />
    </div>
    <p v-if="warning" :id="`${id}-warning`" class="warning text-p-sm">
      {{ warning }}
    </p>
  </div>
</template>

<script setup>
import { TextInput } from 'frappe-ui'
import { useId, useTemplateRef } from 'vue'
import { codeOf } from './enquiry'

defineProps({
  label: { type: String, required: true },
  codes: { type: Array, required: true },
  warning: { type: String, default: '' },
})
const number = defineModel('number', { type: String, required: true })
const country = defineModel('country', { type: String, required: true })

const id = useId()
const input = useTemplateRef('input')
defineExpose({ focus: () => input.value?.focus() })
</script>

<style scoped>
.code:focus-within {
  box-shadow: 0 0 0 2px var(--pranele-focus);
}
.warning {
  color: var(--pranele-status-amber);
}
</style>
