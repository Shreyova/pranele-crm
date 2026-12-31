<!-- The ways to reach a supplier, as far as they are known. -->
<template>
  <Button
    v-if="telLink(supplier.phone)"
    iconLeft="lucide-phone"
    :label="__('Call')"
    @click="go(telLink(supplier.phone))"
  />
  <Button
    v-if="chatLink(supplier.whatsapp)"
    iconLeft="lucide-message-circle"
    :label="__('Open in WhatsApp')"
    @click="openChat"
  />
  <Button
    v-if="supplier.email"
    iconLeft="lucide-mail"
    :label="__('Email')"
    @click="go(`mailto:${encodeURIComponent(supplier.email)}`)"
  />
</template>

<script setup>
import { Button } from 'frappe-ui'
import { telLink } from '../trip/bookings/bookings'
import { chatLink } from './suppliers'

const props = defineProps({ supplier: { type: Object, required: true } })

// the phone or mail program takes over; the page stays
const go = (link) => window.location.assign(link)
const openChat = () =>
  window.open(chatLink(props.supplier.whatsapp), '_blank', 'noopener')
</script>
