<!-- The trip's latest quote, priced day by day, with the day plan beside it. -->
<template>
  <div
    v-if="!quote"
    class="flex flex-col items-center justify-center gap-3 text-base text-ink-gray-7"
    :class="trip ? 'mb-4 rounded-6 border py-6' : 'py-20'"
  >
    {{ __('No quote yet') }}
    <Button
      variant="solid"
      iconLeft="lucide-plus"
      :label="__('New quote')"
      @click="createQuote"
    />
  </div>

  <div v-if="quote || trip" class="flex flex-col gap-4">
    <TripCardBox v-if="quote" :title="__('Quote')" hue="amber">
      <template #actions>
        <StatusChip :label="quote.status" />
        <span class="text-sm text-ink-gray-6">v{{ quote.version || 1 }}</span>
        <Dropdown align="end" :options="more">
          <Button
            variant="ghost"
            icon="lucide-ellipsis"
            :aria-label="__('More for this quote')"
          />
        </Dropdown>
      </template>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <SavedField
          class="sm:col-span-2"
          :label="__('Title')"
          :value="quote.title"
          :disabled="readOnly"
          :save="(title) => setFields(quote, { title })"
        />
        <SavedField
          type="date"
          :label="__('Valid till')"
          :value="quote.valid_till"
          :disabled="readOnly"
          :save="(valid_till) => setFields(quote, { valid_till })"
        />
        <SavedField
          type="number"
          :label="__('Margin %')"
          :value="quote.margin_percent"
          :disabled="readOnly"
          :save="(margin_percent) => setFields(quote, { margin_percent })"
        />
      </div>
      <p v-if="readOnly" class="mt-3 text-sm text-ink-gray-6">
        {{
          __(
            'An accepted quote can’t be changed. To change it, make a new version from the menu above.',
          )
        }}
      </p>
    </TripCardBox>

    <div v-if="quote" class="options grid gap-3">
      <OptionCard
        v-for="option in optionTotals(quote)"
        :key="option.name"
        :option="option"
        :acceptedOn="
          quote.accepted_on ? formatDate(quote.accepted_on, 'D MMM') : ''
        "
        :money="money"
      />
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <h2 class="mr-auto text-lg-medium text-ink-gray-9">
        {{ __('Day by day') }}
      </h2>
      <Button
        v-if="packages.length && quote?.status === 'Draft'"
        iconLeft="lucide-package"
        :label="__('Start from a package')"
        @click="picking = true"
      />
    </div>

    <TripCardBox
      v-for="card in cards"
      :key="card.key"
      :title="titleOf(card)"
      flush
    >
      <template v-if="!readOnly" #actions>
        <Button
          size="sm"
          variant="ghost"
          iconLeft="lucide-plus"
          :label="__('Add line')"
          @click="sheet = { date: card.date }"
        />
      </template>
      <template v-if="trip && !card.whole">
        <DayPlan
          v-for="plan in card.plans.length ? card.plans : [null]"
          :key="plan?.name || 'new'"
          :plan="plan"
          :tellsClient="isTravelling(trip, today) && card.date >= today"
          :save="(values) => savePlan(plan, card, values)"
        />
      </template>
      <LineTable
        v-if="card.lines.length"
        :lines="card.lines"
        :suppliers="suppliers"
        :quoteMargin="quote.margin_percent || 0"
        :readOnly="readOnly"
        :money="money"
        @edit="(line) => (sheet = { line })"
        @duplicate="duplicate"
        @remove="(line) => (removing = line)"
      />
      <p v-else-if="quote" class="px-4 py-3 text-base text-ink-gray-6">
        {{ __('Nothing priced here yet') }}
      </p>
    </TripCardBox>

    <button
      v-if="!readOnly || trip"
      type="button"
      class="add-day flex items-center justify-center gap-2 rounded-6 px-4 py-3 text-base-medium"
      @click="addDay"
    >
      <span class="lucide-plus size-4" aria-hidden="true" />
      {{ __('Add day') }}
    </button>

    <footer
      v-if="quote"
      class="footer sticky bottom-0 z-10 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-6 bg-surface-elevation-1 px-4 py-3"
    >
      <dl class="mr-auto flex flex-wrap gap-x-5 gap-y-1 text-base">
        <div
          v-for="option in optionTotals(quote)"
          :key="option.name"
          class="flex gap-1.5"
        >
          <dt class="text-ink-gray-6">{{ __(option.name) }}</dt>
          <dd class="font-medium tabular-nums text-ink-gray-9">
            {{ money(option.sell) }}
          </dd>
        </div>
      </dl>
      <Badge
        v-if="quote.sent_status === 'Failed'"
        theme="red"
        variant="subtle"
        :label="__('Not delivered')"
      />
      <span v-else-if="quote.sent_status" class="text-sm text-ink-gray-6">
        {{
          quote.sent_status === 'Queued'
            ? __('Sending')
            : __('Sent {0}', [formatDate(quote.sent_on, 'D MMM, h:mm a')])
        }}
      </span>
      <Button
        :label="__('Preview')"
        iconLeft="lucide-external-link"
        :disabled="!quote.client_link || Boolean(saving)"
        @click="preview"
      />
      <Button
        v-if="!readOnly"
        :label="__('Mark as accepted')"
        iconLeft="lucide-check"
        :disabled="Boolean(saving)"
        @click="accepting = true"
      />
      <SendMenu
        :label="
          readOnly
            ? __('Share quote')
            : quote.sent_status === 'Failed'
              ? __('Send again')
              : __('Send quote')
        "
        :variant="readOnly ? 'subtle' : 'solid'"
        :email="readOnly || quote.sent_status === 'Queued' ? null : send"
        :whatsapp="readOnly ? null : whatsapp"
        :blocked="unreachable(quote, mainClient(data))"
        :link="quote.client_link"
        :pdf="pdfUrl(quote)"
      />
    </footer>
  </div>

  <TripRequests
    v-if="data.deal"
    class="mt-4"
    :deal="data.deal.name"
    :money="money"
    :quoteOffer="readOnly ? null : quoteOffer"
    :quoted="quoted"
  />

  <LineSheet
    v-if="sheet"
    :line="sheet.line"
    :date="sheet.date"
    :quoteMargin="quote.margin_percent || 0"
    :currency="currency"
    :save="(values) => saveLine(sheet.line?.name, values)"
    @close="sheet = null"
  />
  <AcceptQuote
    v-if="accepting"
    :quote="quote"
    :money="money"
    :accept="accept"
    @close="accepting = false"
  />
  <PackagePicker
    v-if="picking"
    :packages="packages"
    :money="money"
    :use="usePackage"
    @close="picking = false"
  />
  <Dialog
    v-if="removing"
    :open="true"
    size="sm"
    :title="__('Delete this line?')"
    :message="
      __('{0} will be taken off the quote.', [
        removing.description || __(removing.service_type || 'It'),
      ])
    "
    :actions="[
      { label: __('Cancel'), onClick: () => (removing = null) },
      {
        label: __('Delete'),
        variant: 'solid',
        theme: 'red',
        onClick: removeLine,
      },
    ]"
    @update:open="(open) => !open && (removing = null)"
  />
</template>

<script setup>
import { useDoctypeModal } from '@/composables/doctypeModal'
import { formatDate } from '@/utils'
import { Badge, Button, Dialog, Dropdown, dayjs } from 'frappe-ui'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { withDealDetails } from '../dealDefaults'
import { serverMessage } from '../enquiry/enquiry'
import StatusChip from '../StatusChip.vue'
import TripRequests from '../prices/TripRequests.vue'
import { offerLine } from '../prices/prices'
import SendMenu from '../SendMenu.vue'
import { fullMoney, systemNow } from '../today/today'
import AcceptQuote from './AcceptQuote.vue'
import { pdfUrl } from './messages/messages'
import { notify } from './notify'
import DayPlan from './DayPlan.vue'
import LineSheet from './LineSheet.vue'
import LineTable from './LineTable.vue'
import OptionCard from './OptionCard.vue'
import PackagePicker from './PackagePicker.vue'
import SavedField from './SavedField.vue'
import TripCardBox from './TripCardBox.vue'
import {
  copyLine,
  dayCards,
  isReadOnly,
  isTravelling,
  mainClient,
  nextDay,
  optionTotals,
  unreachable,
  withLine,
  withPlan,
} from './trip'
import {
  acceptQuote,
  fillFromPackage,
  loadPackages,
  loadSuppliers,
  sendQuote,
  whatsappQuote,
} from './useTrip'

const props = defineProps({
  data: { type: Object, required: true },
  currency: { type: String, required: true },
  saving: { type: Number, default: 0 },
  setFields: { type: Function, required: true },
  saveDoc: { type: Function, required: true },
  reloadQuote: { type: Function, required: true },
  runIfSaved: { type: Function, required: true },
  makeVersion: { type: Function, required: true },
})

const emit = defineEmits(['accepted'])

const router = useRouter()
const today = systemNow().format('YYYY-MM-DD')
const money = (value) => fullMoney(value || 0, props.currency)

const quote = computed(() => props.data.quote)
const trip = computed(() => props.data.trip)
const readOnly = computed(() => !quote.value || isReadOnly(quote.value))

const failed = (error, otherwise) =>
  notify.error(serverMessage(error, otherwise))

// days that were added but have no line or plan yet
const added = ref([])
const dates = computed(() => trip.value || quote.value)
const allCards = computed(() =>
  dayCards({
    lines: quote.value?.lines,
    itinerary: trip.value?.itinerary,
    added: added.value,
    travel_from: dates.value.travel_from,
  }),
)
// without a quote there is nothing to price for the whole trip
const cards = computed(() =>
  allCards.value.filter((card) => quote.value || !card.whole),
)
function titleOf(card) {
  if (card.whole) return __('Whole trip')
  const date = card.date && dayjs(card.date).format('ddd, D MMM')
  if (!card.number) return date
  const day = __('Day {0}', [card.number])
  return date ? `${day} · ${date}` : day
}
function addDay() {
  const { date, error } = nextDay(cards.value, dates.value)
  if (error) return notify.error(error)
  added.value.push(date)
}

const sheet = ref(null) // { line } to change one, { date } for a new one
const accepting = ref(false)
async function accept(option) {
  await props.runIfSaved(() => acceptQuote(quote.value, option))
  emit('accepted')
}

const saveLine = (name, values) =>
  props.saveDoc('quote', (doc) => withLine(doc, name, values))
/** A supplier's offer as a line of the quote, with its price and supplier. */
const quoteOffer = (request, offer) => saveLine(null, offerLine(request, offer))
const quoted = computed(() =>
  (quote.value?.lines || []).map((line) => line.supplier_offer).filter(Boolean),
)
async function duplicate(line) {
  try {
    await saveLine(null, copyLine(line))
    notify.success(__('Line duplicated'))
  } catch (error) {
    failed(error, __('The line could not be duplicated.'))
  }
}
const removing = ref(null)
async function removeLine() {
  const { name } = removing.value
  removing.value = null
  try {
    await saveLine(name, null)
  } catch (error) {
    failed(error, __('The line could not be deleted.'))
  }
}

const savePlan = (plan, card, values) =>
  props.saveDoc('trip', (doc) =>
    withPlan(
      doc,
      plan?.name,
      plan ? values : { ...values, day_date: card.date },
    ),
  )

const suppliers = ref({})
watch(
  () => quote.value?.lines,
  async (lines) => {
    if (!lines) return
    try {
      suppliers.value = await loadSuppliers(lines)
    } catch (error) {
      console.error('Supplier names failed to load', error)
    }
  },
  { immediate: true },
)

const packages = ref([])
const picking = ref(false)
loadPackages()
  .then((found) => (packages.value = found))
  .catch((error) => console.error('Packages failed to load', error))
async function usePackage(name) {
  const { to_price } = await props.runIfSaved(() =>
    fillFromPackage(quote.value, name),
  )
  await props.reloadQuote()
  if (to_price?.length) {
    notify.warning(
      __('No contract rate for: {0}. Type these prices by hand.', [
        to_price.join(', '),
      ]),
    )
  } else notify.success(__('Package added to the quote'))
}

const { showModal } = useDoctypeModal()
async function createQuote() {
  showModal({
    doctype: 'Travel Quote',
    title: __('Quote'),
    defaults: await withDealDetails('Travel Quote', {
      deal: props.data.deal.name,
    }),
    callbacks: { afterInsert: () => props.reloadQuote() },
  })
}

const more = computed(() => [
  {
    label: __('Save as new version'),
    icon: 'lucide-copy',
    onClick: async () => {
      try {
        const { version } = await props.makeVersion()
        notify.success(__('Version {0} is ready', [version]))
      } catch (error) {
        failed(error, __('The new version could not be made.'))
      }
    },
  },
  {
    label: __('Open the full quote'),
    icon: 'lucide-external-link',
    onClick: () =>
      router.push({
        name: 'Quote',
        params: { name: quote.value.name },
        query: { full: 1 },
      }),
  },
])

const preview = () => window.open(quote.value.client_link, '_blank', 'noopener')

async function send() {
  const status = await props.runIfSaved(() => sendQuote(quote.value))
  await props.reloadQuote()
  if (status === 'Failed') {
    notify.error(__('Sending failed. Check the email account.'))
  } else notify.success(__('Quote sent'))
}
const whatsapp = () => props.runIfSaved(() => whatsappQuote(quote.value))
</script>

<style scoped>
.options {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
}
.add-day {
  color: var(--pranele-accent-text);
  background: var(--pranele-accent-soft);
}
.add-day:hover {
  background: var(--pranele-status-blue-soft);
}
.footer {
  box-shadow: var(--pranele-shadow-raised);
}
</style>
