<!-- A price request beside the trip it is for, so the trip stays open. -->
<template>
  <Sheet wide :title="__('Price request')" @close="$emit('close')">
    <div
      v-if="use.page.error && !use.page.data"
      role="alert"
      class="flex flex-col items-center gap-3 py-10 text-base text-ink-gray-7"
    >
      {{ __('Could not open this price request.') }}
      <Button :label="__('Retry')" @click="use.page.reload()" />
    </div>
    <div v-else-if="!use.page.data" class="flex flex-col gap-3">
      <Skeleton class="h-7 w-64 rounded-3" />
      <Skeleton class="h-40 w-full rounded-6" />
    </div>
    <div v-else class="flex flex-col gap-4">
      <RequestBody
        :use="use"
        onTrip
        :quoteOffer="quoteOffer"
        :quoted="quoted"
        @changed="$emit('changed')"
      />
    </div>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button
          variant="ghost"
          iconLeft="lucide-external-link"
          :label="__('Open on its own page')"
          @click="router.push({ name: 'Price Request', params: { name } })"
        />
        <Button :label="__('Close')" @click="$emit('close')" />
      </div>
    </template>
  </Sheet>
</template>

<script setup>
import { Button, Skeleton } from 'frappe-ui'
import { useRouter } from 'vue-router'
import Sheet from '../Sheet.vue'
import RequestBody from './RequestBody.vue'
import { useRequest } from './usePrices'

const props = defineProps({
  name: { type: String, required: true },
  quoteOffer: { type: Function, default: null },
  quoted: { type: Array, default: () => [] },
})
defineEmits(['close', 'changed'])
const router = useRouter()
const use = useRequest(props.name)
</script>
