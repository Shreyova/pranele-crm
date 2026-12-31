<!-- Calls with the telephony that is set up, or else hands the number over. -->
<template>
  <Button
    v-if="telLink(number)"
    iconLeft="lucide-phone"
    :label="__('Call')"
    @click="callNow"
  />
</template>

<script setup>
import { callEnabled } from '@/composables/telephony'
import { globalStore } from '@/stores/global'
import { Button } from 'frappe-ui'
import { telLink } from '../trip/bookings/bookings'

const props = defineProps({ number: { type: String, default: '' } })
const { makeCall } = globalStore()

function callNow() {
  if (callEnabled.value) makeCall(props.number)
  else window.location.assign(telLink(props.number))
}
</script>
