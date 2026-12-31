<!-- A client's numbers or emails, one of them the primary one. -->
<template>
  <fieldset class="flex flex-col gap-2">
    <legend class="mb-2 text-base-medium text-ink-gray-9">{{ title }}</legend>
    <div v-for="(row, index) in rows" :key="index">
      <div class="flex items-center gap-2">
        <TextInput
          v-model="row.value"
          class="min-w-0 flex-1"
          :type="type"
          :aria-label="label"
        />
        <label class="flex items-center gap-1.5 text-sm text-ink-gray-7">
          <input
            type="radio"
            :name="group"
            :checked="row.primary"
            @change="setPrimary(row)"
          />
          {{ __('Primary') }}
        </label>
        <Button
          type="button"
          variant="ghost"
          icon="lucide-x"
          :aria-label="__('Remove {0}', [row.value || label])"
          @click="rows.splice(index, 1)"
        />
      </div>
      <p v-if="warn(row.value)" class="warning mt-1 text-sm">
        {{ warn(row.value) }}
      </p>
    </div>
    <Button
      type="button"
      class="self-start"
      size="sm"
      iconLeft="lucide-plus"
      :label="addLabel"
      @click="rows.push({ value: '', primary: !rows.length })"
    />
  </fieldset>
</template>

<script setup>
import { Button, TextInput } from 'frappe-ui'
import { useId } from 'vue'

const rows = defineModel('rows', { type: Array, required: true })
defineProps({
  title: { type: String, required: true },
  label: { type: String, required: true },
  addLabel: { type: String, required: true },
  type: { type: String, default: 'text' },
  warn: { type: Function, required: true },
})

const group = useId()
function setPrimary(chosen) {
  for (const row of rows.value) row.primary = row === chosen
}
</script>

<style scoped>
.warning {
  color: var(--pranele-status-amber);
}
</style>
