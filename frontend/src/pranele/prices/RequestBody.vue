<!-- What a price request asks, of whom, and the offers that came back. The
     page of the request and the panel on a trip both show it. -->
<template>
  <div class="flex flex-col gap-2 text-base text-ink-gray-7">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h1 class="text-2xl-semibold text-ink-gray-9">
        {{ titleOf(request) }}
      </h1>
      <RequestStatus :status="request.status" />
      <span v-if="request.reply_by">
        {{
          __('Reply by {0}', [formatDate(request.reply_by, 'D MMM, h:mm a')])
        }}
      </span>
    </div>
    <p class="flex flex-wrap gap-x-4 gap-y-1">
      <span v-if="request.deal && !onTrip">
        {{ __('Trip request:') }}
        <RouterLink class="link" :to="tripRoute('CRM Deal', request.deal)">
          {{ page.data.client }}
        </RouterLink>
      </span>
      <span>{{ partyOf(request) }}</span>
      <span v-if="chosen" class="font-medium text-ink-gray-9">
        {{
          __('Chosen: {0}, {1}', [
            chosen.supplier_name || chosen.supplier,
            money(request.chosen_price),
          ])
        }}
      </span>
    </p>
  </div>
  <p
    v-if="failure"
    role="alert"
    class="failure whitespace-pre-line rounded-4 px-3 py-2 text-p-base"
  >
    {{ failure }}
  </p>
  <SuppliersCard
    :request="request"
    :offers="page.data.offers"
    :suppliers="page.data.suppliers"
    :emailed="emailed"
    :sending="sending"
    :money="money"
    @send="send"
    @add="(supplier) => change((doc) => withSupplier(doc, supplier))"
    @remove="(supplier) => change((doc) => withSupplier(doc, supplier, true))"
  />
  <OffersCard
    :offers="page.data.offers"
    :waiting="waiting"
    :closed="request.status === 'Closed'"
    :money="money"
    :canQuote="Boolean(quoteOffer)"
    :quoted="quoted"
    :quoting="quoting"
    @quote="useInQuote"
    @add="adding = true"
    @pick="(offer) => (picking = offer)"
  />
  <TripCardBox :title="__('Request')">
    <div class="grid gap-3 sm:grid-cols-2">
      <SavedField
        v-for="[field, label, type, more] in fields"
        :key="field"
        :label="label"
        :type="type"
        :value="request[field]"
        :disabled="request.status !== 'Draft'"
        v-bind="more"
        :save="(value) => saveField(field, type, value)"
      />
    </div>
  </TripCardBox>
  <OfferSheet
    v-if="adding"
    :suppliers="waiting"
    :currency="currency"
    :save="addOffer"
    @close="adding = false"
  />
  <Dialog
    v-if="picking"
    :open="true"
    size="sm"
    :title="__('Pick this offer?')"
    :message="__('The other suppliers’ offers will be marked not chosen.')"
    :actions="
      [
        { label: __('Cancel'), onClick: () => (picking = null) },
        {
          label: __('Pick'),
          variant: quoteOffer ? 'subtle' : 'solid',
          onClick: () => pickOffer(),
        },
        quoteOffer && {
          label: __('Pick and use in quote'),
          variant: 'solid',
          onClick: () => pickOffer({ quote: true }),
        },
      ].filter(Boolean)
    "
    @update:open="(open) => !open && (picking = null)"
  />
  <Dialog
    v-if="sent"
    :open="true"
    :title="__('Price request sent')"
    @update:open="(open) => !open && (sent = null)"
  >
    <p class="text-p-base text-ink-gray-7">
      {{
        __(
          'Share each supplier’s link by email, WhatsApp or any other way. They open it to send their price.',
        )
      }}
    </p>
    <ul class="mt-3 flex flex-col gap-3">
      <li
        v-for="row in sent"
        :key="row.supplier"
        class="flex flex-col gap-1.5 text-base text-ink-gray-8"
      >
        <p>
          <span class="font-medium text-ink-gray-9">
            {{ row.supplier_name || row.supplier }}
          </span>
          · {{ row.emailed ? __('Emailed') : __('Not emailed') }}
        </p>
        <p class="break-all text-sm text-ink-gray-6">{{ row.reply_link }}</p>
        <div class="flex flex-wrap gap-2">
          <Button
            size="sm"
            iconLeft="lucide-copy"
            :label="__('Copy link')"
            @click="copyLink(row.reply_link)"
          />
          <Button
            v-if="
              row.whatsapp_link && page.data.suppliers[row.supplier]?.whatsapp
            "
            size="sm"
            iconLeft="lucide-message-circle"
            :label="__('Send on WhatsApp')"
            @click="openWindow(row.whatsapp_link)"
          />
        </div>
      </li>
    </ul>
  </Dialog>
</template>

<script setup>
import { formatDate } from '@/utils'
import { Button, Dialog } from 'frappe-ui'
import { computed, ref } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { fullMoney, systemNow } from '../today/today'
import { notify } from '../trip/notify'
import SavedField from '../trip/SavedField.vue'
import { useServiceTypes } from '../trip/serviceTypes'
import { tripRoute } from '../trip/trip'
import TripCardBox from '../trip/TripCardBox.vue'
import OfferSheet from './OfferSheet.vue'
import OffersCard from './OffersCard.vue'
import RequestStatus from './RequestStatus.vue'
import SuppliersCard from './SuppliersCard.vue'
import { copyLink } from './copy'
import {
  partyOf,
  replyTimePassed,
  titleOf,
  withSupplier,
  withoutOffer,
} from './prices'

const props = defineProps({
  use: { type: Object, required: true }, // what useRequest() gives, loaded
  onTrip: { type: Boolean, default: false },
  // adds (request, offer) to the trip's quote; null when there is none to change
  quoteOffer: { type: Function, default: null },
  quoted: { type: Array, default: () => [] },
})
const emit = defineEmits(['changed'])

const currency = window.sysdefaults?.currency || 'INR'
const money = (value) => fullMoney(value || 0, currency)
const openWindow = (link) => window.open(link, '_blank', 'noopener')

const { page, save, send: ask, pick, addOffer } = props.use
const request = computed(() => page.data.request)
const waiting = computed(() =>
  page.data ? withoutOffer(request.value.suppliers, page.data.offers) : [],
)
const chosen = computed(() =>
  page.data.offers.find((offer) => offer.name === request.value.chosen_offer),
)

// what the server wants instead of an empty date, link or number
const EMPTY = { date: null, datetime: null, link: null, number: 0 }
const serviceTypes = useServiceTypes('Price Request', 'Room')
const fields = computed(() => [
  ['deal', __('Trip request'), 'link', { doctype: 'CRM Deal' }],
  [
    'service_type',
    __('What is needed'),
    'select',
    { options: serviceTypes.value },
  ],
  ['destination', __('Place'), 'text'],
  ['reply_by', __('Reply by'), 'datetime'],
  ['date_from', __('From'), 'date'],
  ['date_to', __('To'), 'date'],
  ['adults', __('Adults'), 'number'],
  ['children', __('Children'), 'number'],
  [
    'details',
    __('Details for the supplier'),
    'textarea',
    { class: 'sm:col-span-2' },
  ],
])

async function saveField(field, type, value) {
  if (field === 'reply_by' && replyTimePassed(value, systemNow())) {
    throw new Error(__('Choose a time that is still to come'))
  }
  await save((doc) => ({ ...doc, [field]: value || EMPTY[type] }))
}

const failure = ref('')
async function run(work, otherwise) {
  failure.value = ''
  try {
    return await work()
  } catch (error) {
    failure.value = serverMessage(error, otherwise)
  }
}
const change = (how) =>
  run(() => save(how), __('The change could not be saved.'))

const sending = ref(false)
const sent = ref(null)
const emailed = ref({})
async function send() {
  if (replyTimePassed(request.value.reply_by, systemNow())) {
    failure.value =
      request.value.status === 'Draft'
        ? __('The time to reply by has passed. Choose a later one.')
        : __(
            'The time to reply by has passed, so another supplier can’t answer. Make a new price request.',
          )
    return
  }
  sending.value = true
  const answer = await run(ask, __('The request could not be sent.'))
  sending.value = false
  if (!answer) return
  sent.value = answer
  emit('changed')
  emailed.value = {
    ...emailed.value,
    ...Object.fromEntries(answer.map((row) => [row.supplier, row.emailed])),
  }
}

const adding = ref(false)
const picking = ref(null)
async function pickOffer({ quote = false } = {}) {
  const offer = picking.value
  picking.value = null
  if (
    !(await run(() => pick(offer.name), __('The offer could not be picked.')))
  )
    return
  emit('changed')
  if (quote) await useInQuote(offer)
  else notify.success(__('Offer picked'))
}

const quoting = ref(false)
async function useInQuote(offer) {
  quoting.value = true
  await run(async () => {
    await props.quoteOffer(request.value, offer)
    notify.success(__('Added to the quote'))
  }, __('The offer could not be added to the quote.'))
  quoting.value = false
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
.link {
  color: var(--pranele-accent-text);
}
</style>
