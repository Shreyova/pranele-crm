<!-- The one way to send something: by email, on WhatsApp, as a link or a PDF.
     It lists the ways it is given, and says why one can't be used. -->
<template>
  <Dropdown v-if="ways.length" align="end" :options="ways">
    <Button
      :variant="variant"
      :size="size"
      iconLeft="lucide-send"
      iconRight="lucide-chevron-down"
      :label="label || __('Send')"
      :loading="Boolean(busy) || loading"
    />
  </Dropdown>
</template>

<script setup>
import { Button, Dropdown } from 'frappe-ui'
import { computed, ref } from 'vue'
import { serverMessage } from './enquiry/enquiry'
import { notify } from './trip/notify'

const props = defineProps({
  label: { type: String, default: '' },
  variant: { type: String, default: 'solid' },
  size: { type: String, default: 'sm' },
  loading: { type: Boolean, default: false },
  email: { type: Function, default: null }, // sends it, and says how it went
  whatsapp: { type: Function, default: null }, // gives the chat's link, or a promise of it
  link: { type: String, default: '' },
  pdf: { type: String, default: '' },
  blocked: { type: Object, default: null }, // why not by email or WhatsApp, and the client's `contact`
})

const ways = computed(() =>
  [
    props.email && {
      label: __('Email'),
      icon: 'lucide-mail',
      description: props.blocked?.email,
      disabled: Boolean(props.blocked?.email),
      onClick: () => run(props.email),
    },
    props.whatsapp && {
      label: __('WhatsApp'),
      icon: 'lucide-message-circle',
      description: props.blocked?.whatsapp,
      disabled: Boolean(props.blocked?.whatsapp),
      onClick: openChat,
    },
    props.blocked &&
      (props.email || props.whatsapp) && {
        label: __('Add contact details'),
        icon: 'lucide-user-pen',
        route: {
          name: 'Contact',
          params: { contactId: props.blocked.contact },
        },
      },
    props.link && {
      label: __('Copy link'),
      icon: 'lucide-link',
      onClick: copy,
    },
    props.pdf && {
      label: __('Download PDF'),
      icon: 'lucide-download',
      onClick: () => window.open(props.pdf, '_blank', 'noopener'),
    },
  ].filter(Boolean),
)

const busy = ref(false)
async function run(work) {
  busy.value = true
  try {
    await work()
  } catch (error) {
    notify.error(serverMessage(error, __('It could not be sent.')))
  } finally {
    busy.value = false
  }
}
function openChat() {
  // opened by the click itself: a browser blocks a window that opens later
  const chat = window.open('', '_blank')
  return run(async () => {
    try {
      const link = await props.whatsapp()
      if (!chat) return window.location.assign(link)
      chat.opener = null
      chat.location.href = link
    } catch (error) {
      chat?.close()
      throw error
    }
  })
}
async function copy() {
  try {
    await navigator.clipboard.writeText(props.link)
    notify.success(__('Link copied'))
  } catch {
    notify.error(__('Could not copy the link.'))
  }
}
</script>
