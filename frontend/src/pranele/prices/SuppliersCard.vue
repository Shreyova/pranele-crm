<!-- Who was asked: whether it went out, whether they replied, and their link. -->
<template>
  <TripCardBox :title="__('Suppliers ({0})', [request.suppliers.length])">
    <template v-if="canSend(request)" #actions>
      <Button
        variant="solid"
        iconLeft="lucide-send"
        :label="__('Send to suppliers')"
        :loading="sending"
        @click="$emit('send')"
      />
    </template>
    <ul class="list">
      <li
        v-for="row in request.suppliers"
        :key="row.name"
        class="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 py-1.5 text-base text-ink-gray-8"
      >
        <RouterLink
          class="name min-w-40 flex-1"
          :to="{ name: 'Supplier', params: { name: row.supplier } }"
        >
          {{ row.supplier_name || row.supplier }}
        </RouterLink>
        <span v-if="row.supplier in emailed">
          {{ emailed[row.supplier] ? __('Emailed') : __('Not emailed') }}
        </span>
        <span v-if="row.sent_on" class="text-ink-gray-6">
          {{ __('Sent {0}', [formatDate(row.sent_on, 'D MMM, h:mm a')]) }}
        </span>
        <span v-else class="text-ink-gray-6">{{ __('Not sent') }}</span>
        <span v-if="row.sent_on || offerOf(row)">
          {{
            offerOf(row)
              ? __('Replied: {0}', [money(offerOf(row).price)])
              : __('Not replied')
          }}
        </span>
        <div class="flex items-center gap-1">
          <Button
            v-if="row.reply_link"
            size="sm"
            iconLeft="lucide-copy"
            :label="__('Copy link')"
            @click="copyLink(row.reply_link)"
          />
          <Button
            v-if="request.status !== 'Closed' && chatOf(row)"
            size="sm"
            iconLeft="lucide-message-circle"
            :label="__('Send on WhatsApp')"
            @click="openWindow(chatOf(row))"
          />
          <Button
            v-if="request.status === 'Draft'"
            size="sm"
            variant="ghost"
            icon="lucide-x"
            :aria-label="__('Remove {0}', [row.supplier_name || row.supplier])"
            @click="$emit('remove', row.supplier)"
          />
        </div>
      </li>
    </ul>
    <Link
      v-if="request.status === 'Draft'"
      :key="request.suppliers.length"
      class="mt-3 sm:max-w-80"
      value=""
      doctype="Travel Supplier"
      :label="__('Add supplier')"
      :filters="{ active: 1 }"
      @change="(supplier) => supplier && $emit('add', supplier)"
    />
  </TripCardBox>
</template>

<script setup>
import Link from '@/components/Controls/Link.vue'
import { formatDate } from '@/utils'
import { Button } from 'frappe-ui'
import TripCardBox from '../trip/TripCardBox.vue'
import { copyLink } from './copy'
import { canSend, whatsappLink } from './prices'

const props = defineProps({
  request: { type: Object, required: true },
  offers: { type: Array, required: true },
  suppliers: { type: Object, required: true },
  emailed: { type: Object, required: true }, // known only right after sending
  sending: { type: Boolean, default: false },
  money: { type: Function, required: true },
})
defineEmits(['send', 'add', 'remove'])

const offerOf = (row) =>
  props.offers.find((offer) => offer.supplier === row.supplier)
const chatOf = (row) =>
  whatsappLink(props.request, row, props.suppliers[row.supplier])
const openWindow = (link) => window.open(link, '_blank', 'noopener')
</script>

<style scoped>
.list > li + li {
  border-top: 1px solid var(--pranele-border);
}
.name {
  color: var(--pranele-accent-text);
}
</style>
