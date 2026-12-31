<!-- A value with a button to copy it. A secret one shows only its last four. -->
<template>
  <div class="flex items-center gap-1 py-1">
    <div class="min-w-0 flex-1">
      <dt class="text-sm text-ink-gray-6">{{ label }}</dt>
      <dd class="whitespace-pre-line break-words text-base text-ink-gray-9">
        {{ (secret && !open ? masked(value) : value) || '—' }}
      </dd>
    </div>
    <Button
      v-if="secret && value"
      variant="ghost"
      :icon="open ? 'lucide-eye-off' : 'lucide-eye'"
      :aria-label="open ? __('Hide {0}', [label]) : __('Show {0}', [label])"
      @click="open = !open"
    />
    <Button
      v-if="copyable && value"
      variant="ghost"
      icon="lucide-copy"
      :aria-label="__('Copy {0}', [label])"
      @click="copy"
    />
  </div>
</template>

<script setup>
import { Button } from 'frappe-ui'
import { ref } from 'vue'
import { notify } from '../trip/notify'
import { masked } from './suppliers'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: String, default: '' },
  secret: { type: Boolean, default: false },
  copyable: { type: Boolean, default: false },
})

const open = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
    notify.success(__('Copied'))
  } catch {
    notify.error(__('Could not copy.'))
  }
}
</script>
