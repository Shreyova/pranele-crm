<!-- A small whole number. Tab reaches the number, where the arrow keys change it. -->
<template>
  <div class="space-y-1.5">
    <label :for="id" class="block text-sm text-ink-gray-6">{{ label }}</label>
    <div class="flex gap-1">
      <Button
        icon="lucide-minus"
        tabindex="-1"
        :disabled="value <= min"
        :aria-label="__('Fewer: {0}', [label])"
        @click="value--"
      />
      <div class="number w-12">
        <TextInput
          :id="id"
          :modelValue="value"
          type="number"
          inputmode="numeric"
          :min="min"
          :max="Number.isFinite(max) ? max : undefined"
          @change="set($event.target)"
        />
      </div>
      <Button
        icon="lucide-plus"
        tabindex="-1"
        :disabled="value >= max"
        :aria-label="__('More: {0}', [label])"
        @click="value++"
      />
    </div>
  </div>
</template>

<script setup>
import { Button, TextInput } from 'frappe-ui'
import { useId } from 'vue'

const props = defineProps({
  label: { type: String, required: true },
  min: { type: Number, default: 0 },
  max: { type: Number, default: Infinity },
})
const value = defineModel({ type: Number, required: true })
const id = useId()

function set(input) {
  const number = Math.round(Number(input.value)) || 0
  value.value = Math.min(Math.max(number, props.min), props.max)
  input.value = value.value // also when the number itself did not change
}
</script>

<style scoped>
.number :deep(input) {
  text-align: center;
  appearance: textfield;
}
.number :deep(input::-webkit-inner-spin-button) {
  display: none;
}
</style>
