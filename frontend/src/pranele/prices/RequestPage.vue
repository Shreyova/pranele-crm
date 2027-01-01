<!-- One price request on a page of its own. -->
<template>
  <RecordFrame
    :page="use.page"
    :back="{ label: __('Price requests'), route: 'Price Requests' }"
  >
    <template #actions>
      <span role="status" class="text-sm text-ink-gray-6">
        {{ use.saving.value ? __('Saving…') : '' }}
      </span>
    </template>
    <RequestBody :use="use" />
  </RecordFrame>
</template>

<script setup>
import RecordFrame from '../clients/RecordFrame.vue'
import RequestBody from './RequestBody.vue'
import { useRequest } from './usePrices'

const props = defineProps({ name: { type: String, required: true } })
const use = useRequest(props.name)
</script>
