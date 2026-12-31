<!-- The page of one client or family: the way back, and what shows until it loads. -->
<template>
  <LayoutHeader>
    <template #left-header>
      <Button
        variant="ghost"
        iconLeft="lucide-chevron-left"
        :label="back.label"
        @click="router.push({ name: back.route })"
      />
    </template>
    <template v-if="page.data" #right-header><slot name="actions" /></template>
  </LayoutHeader>
  <div
    v-if="page.error && !page.data"
    role="alert"
    class="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-base text-ink-gray-7"
  >
    {{ __('Could not open this page.') }}
    <Button :label="__('Retry')" @click="page.reload()" />
  </div>
  <div v-else-if="!page.data" class="flex flex-col gap-4 p-5">
    <Skeleton class="h-8 w-60 rounded-4" />
    <Skeleton v-for="i in 3" :key="i" class="h-40 w-full rounded-6" />
  </div>
  <div v-else class="page relative min-h-0 flex-1 overflow-y-auto">
    <div class="flex flex-col gap-4 px-3 py-4 sm:px-5"><slot /></div>
  </div>
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue'
import { Button, Skeleton } from 'frappe-ui'
import { useRouter } from 'vue-router'

defineProps({
  page: { type: Object, required: true },
  back: { type: Object, required: true }, // { label, route }
})
const router = useRouter()
</script>
