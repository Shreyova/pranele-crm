<!--
  A list page: its title, search, and what shows when the
  list is loading, failed, empty or has no match. The slot is the list itself.
-->
<template>
  <LayoutHeader>
    <template #left-header>
      <h1 class="text-lg-medium text-ink-gray-9">{{ title }}</h1>
    </template>
    <template v-if="$slots.actions" #right-header>
      <slot name="actions" />
    </template>
  </LayoutHeader>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="flex flex-wrap items-center gap-2 px-3 py-3 sm:px-5">
      <TextInput
        class="w-full sm:w-72"
        type="search"
        :modelValue="search"
        :placeholder="searchLabel"
        :aria-label="searchLabel"
        @update:modelValue="(value) => $emit('update:search', value || '')"
      >
        <template #prefix>
          <span class="lucide-search size-4" aria-hidden="true" />
        </template>
      </TextInput>
      <slot name="filters" />
    </div>
    <div
      v-if="card.error"
      role="alert"
      class="failure mx-3 mb-3 flex items-center gap-2 rounded-4 px-3 py-2 text-base sm:mx-5"
    >
      {{ __('Could not load this list.') }}
      <Button :label="__('Retry')" size="sm" @click="card.reload()" />
    </div>
    <div
      v-if="!card.data && !card.error"
      class="flex flex-col gap-2 px-3 sm:px-5"
    >
      <Skeleton v-for="i in 6" :key="i" class="h-11 w-full rounded-4" />
    </div>
    <div
      v-else-if="card.data && !shown"
      class="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-base text-ink-gray-7"
    >
      <template v-if="total">
        {{ noMatch || __('No matches') }}
        <Button :label="__('Clear filters')" @click="$emit('clear')" />
      </template>
      <slot v-else name="empty">{{ empty }}</slot>
    </div>
    <div
      v-else-if="card.data"
      class="relative flex min-h-0 flex-1 items-start gap-4 overflow-y-auto px-3 pb-5 sm:px-5"
    >
      <slot />
    </div>
  </div>
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue'
import { Button, Skeleton, TextInput } from 'frappe-ui'

defineProps({
  title: { type: String, required: true },
  search: { type: String, required: true },
  searchLabel: { type: String, required: true },
  card: { type: Object, required: true },
  total: { type: Number, required: true },
  shown: { type: Number, required: true },
  empty: { type: String, default: '' }, // or the slot of that name
  noMatch: { type: String, default: '' },
})
defineEmits(['update:search', 'clear'])
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
