<!-- One supplier: how to reach and pay them, their papers and their bookings. -->
<template>
  <LayoutHeader>
    <template #left-header>
      <Button
        variant="ghost"
        iconLeft="lucide-chevron-left"
        :label="__('Suppliers')"
        @click="router.push({ name: 'Suppliers' })"
      />
    </template>
  </LayoutHeader>

  <div
    v-if="page.error && !page.data"
    role="alert"
    class="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-base text-ink-gray-7"
  >
    {{ __('Could not open this supplier.') }}
    <Button :label="__('Retry')" @click="page.reload()" />
  </div>
  <div v-else-if="!supplier" class="flex flex-col gap-4 p-5">
    <Skeleton class="h-8 w-60 rounded-4" />
    <Skeleton v-for="i in 3" :key="i" class="h-40 w-full rounded-6" />
  </div>
  <div v-else class="page relative min-h-0 flex-1 overflow-y-auto">
    <div class="flex flex-col gap-4 px-3 py-4 sm:px-5">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 class="text-2xl-semibold text-ink-gray-9">
          {{ supplier.supplier_name }}
        </h1>
        <TypeChip :type="supplier.supplier_type" />
        <span v-if="supplier.city" class="text-base text-ink-gray-7">
          {{ supplier.city }}
        </span>
        <Switch
          :modelValue="Boolean(supplier.active)"
          :label="__('Active')"
          :disabled="saving"
          @update:modelValue="(on) => change({ active: on ? 1 : 0 })"
        />
        <div class="flex flex-wrap gap-2 sm:ml-auto">
          <ContactButtons :supplier="supplier" />
          <Button
            iconLeft="lucide-pencil"
            :label="__('Edit')"
            @click="editing = true"
          />
        </div>
      </div>

      <div class="grid items-start gap-4 lg:grid-cols-2">
        <TripCardBox :title="__('Contact details')">
          <dl class="grid gap-x-4 sm:grid-cols-2">
            <CopyRow
              v-for="[field, label] in CONTACT_FIELDS"
              :key="field"
              :label="__(label)"
              :value="supplier[field] || ''"
            />
          </dl>
        </TripCardBox>
        <TripCardBox :title="__('Payment details')">
          <dl class="grid gap-x-4 sm:grid-cols-2">
            <CopyRow
              :label="__('GST number')"
              :value="supplier.gst_number || ''"
              copyable
            />
            <template v-if="page.data.payment">
              <CopyRow
                v-for="[field, label] in PAYMENT_FIELDS"
                :key="field"
                :label="__(label)"
                :value="supplier[field] || ''"
                :secret="field === 'bank_account_number'"
                copyable
              />
            </template>
          </dl>
          <p v-if="!page.data.payment" class="mt-2 text-sm text-ink-gray-6">
            {{ __('Only the agency owner can see the bank details.') }}
          </p>
        </TripCardBox>
      </div>

      <TripCardBox :title="__('Documents')">
        <template #actions>
          <Button
            size="sm"
            iconLeft="lucide-plus"
            :label="__('Add document')"
            @click="paper = {}"
          />
        </template>
        <p v-if="!documents.length" class="py-2 text-base text-ink-gray-6">
          {{ __('No documents yet.') }}
        </p>
        <ul v-else>
          <li
            v-for="row in documents"
            :key="row.name"
            class="line flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-base"
          >
            <span class="min-w-40 flex-1 text-ink-gray-9">
              {{ __(row.document_type) }}
            </span>
            <a
              v-if="fileLink(row.file)"
              class="link"
              :href="fileLink(row.file)"
              target="_blank"
              rel="noopener"
            >
              {{ __('Open file') }}
            </a>
            <span v-if="row.valid_till" class="text-ink-gray-7">
              {{ __('Valid till {0}', [date(row.valid_till)]) }}
            </span>
            <span
              v-if="isExpired(row, today)"
              class="expired rounded-full px-2 py-0.5 text-sm"
            >
              {{ __('Expired') }}
            </span>
            <Button
              size="sm"
              variant="ghost"
              icon="lucide-pencil"
              :aria-label="__('Edit {0}', [__(row.document_type)])"
              @click="paper = row"
            />
          </li>
        </ul>
      </TripCardBox>

      <TripCardBox :title="__('Bookings')">
        <CardList :card="bookings" :empty="__('No bookings yet.')">
          <li v-for="row in bookings.data" :key="row.name">
            <RouterLink
              class="entry"
              :to="{ ...tripRoute('Trip', row.trip), hash: '#bookings' }"
            >
              <span class="min-w-40 flex-1 truncate text-ink-gray-9">
                {{ row.client_name || row.trip }}
              </span>
              <span>
                {{ __(row.service_type) }}
                <template v-if="row.quantity"> × {{ row.quantity }}</template>
              </span>
              <span class="text-ink-gray-6">{{ bookingDates(row) }}</span>
              <BookingStatus :booking="row" />
            </RouterLink>
          </li>
        </CardList>
      </TripCardBox>

      <TripCardBox :title="__('Offers')">
        <CardList :card="offers" :empty="__('No offers yet.')">
          <li v-for="row in offers.data" :key="row.name">
            <RouterLink
              class="entry"
              :to="{
                name: 'Price Request',
                params: { name: row.price_request },
              }"
            >
              <span class="min-w-40 flex-1 text-ink-gray-9">
                {{ row.price_request }}
              </span>
              <span class="tabular-nums">
                {{ fullMoney(row.price, currency) }}
              </span>
              <span v-if="row.valid_till" class="text-ink-gray-6">
                {{ __('Valid till {0}', [date(row.valid_till)]) }}
              </span>
              <span v-if="row.received_via">{{ __(row.received_via) }}</span>
              <span>{{ __(row.status) }}</span>
            </RouterLink>
          </li>
        </CardList>
      </TripCardBox>

      <TripCardBox v-if="contracts" :title="__('Rate contracts')">
        <CardList :card="contracts" :empty="__('No rate contracts yet.')">
          <li v-for="row in contracts.data" :key="row.name">
            <RouterLink
              class="entry"
              :to="{ name: 'Rate Contract', params: { name: row.name } }"
            >
              <span class="min-w-40 flex-1 text-ink-gray-9">
                {{ date(row.valid_from) }} – {{ date(row.valid_to) }}
              </span>
              <span>
                {{
                  row.lines === 1 ? __('1 rate') : __('{0} rates', [row.lines])
                }}
              </span>
            </RouterLink>
          </li>
        </CardList>
      </TripCardBox>

      <TripCardBox :title="__('Notes')">
        <p
          class="whitespace-pre-line break-words text-p-base"
          :class="supplier.notes ? 'text-ink-gray-8' : 'text-ink-gray-6'"
        >
          {{ supplier.notes || __('No notes yet.') }}
        </p>
      </TripCardBox>
    </div>
  </div>

  <SupplierSheet
    v-if="editing"
    :supplier="supplier"
    :payment="page.data.payment"
    @close="editing = false"
    @saved="onEdited"
  />
  <DocumentSheet
    v-if="paper"
    :supplier="name"
    :document="paper.name ? paper : null"
    :saving="saving"
    @close="paper = null"
    @save="savePaper"
  />
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue'
import { usersStore } from '@/stores/users'
import { Button, Skeleton, Switch, dayjs } from 'frappe-ui'
import { computed, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { serverMessage } from '../enquiry/enquiry'
import { fullMoney, systemNow } from '../today/today'
import { useCard } from '../today/useToday'
import BookingStatus from '../trip/bookings/BookingStatus.vue'
import { bookingDates } from '../trip/bookings/bookings'
import CardList from '../trip/messages/CardList.vue'
import { notify } from '../trip/notify'
import { tripRoute } from '../trip/trip'
import TripCardBox from '../trip/TripCardBox.vue'
import ContactButtons from './ContactButtons.vue'
import CopyRow from './CopyRow.vue'
import DocumentSheet from './DocumentSheet.vue'
import SupplierSheet from './SupplierSheet.vue'
import TypeChip from './TypeChip.vue'
import {
  CONTACT_FIELDS,
  PAYMENT_FIELDS,
  fileLink,
  isExpired,
} from './suppliers'
import {
  hasPackages,
  loadContracts,
  loadSupplier,
  loadSupplierBookings,
  loadSupplierOffers,
  saveSupplier,
  useSuppliers,
} from './useSuppliers'

const props = defineProps({ name: { type: String, required: true } })

const router = useRouter()
const { crmUsers } = usersStore()
const currency = window.sysdefaults?.currency || 'INR'
const today = systemNow().format('YYYY-MM-DD')
const date = (value) => dayjs(value).format('D MMM YYYY')

const page = useCard(() => loadSupplier(props.name))
const supplier = computed(() => page.data?.supplier)
const documents = computed(() => supplier.value?.documents || [])
const bookings = useCard(() => loadSupplierBookings(props.name))
const offers = useCard(() => loadSupplierOffers(props.name))

// Contracts are for operators: a team that sells its own packages.
const contracts = shallowRef(null)
if (crmUsers.length > 1) {
  hasPackages()
    .then((operator) => {
      if (operator) contracts.value = useCard(() => loadContracts(props.name))
    })
    .catch(() => {})
}

const saving = ref(false)
async function change(values) {
  saving.value = true
  try {
    await saveSupplier(props.name, values)
    await page.reload()
    useSuppliers() // the menu counts the active ones
    return true
  } catch (error) {
    notify.error(serverMessage(error, __('The change could not be saved.')))
    return false
  } finally {
    saving.value = false
  }
}

const editing = ref(false)
function onEdited() {
  editing.value = false
  page.reload()
  useSuppliers()
}

// the document being added ({}) or changed
const paper = ref(null)
async function savePaper(values) {
  const { name } = paper.value
  const rows = name
    ? documents.value.flatMap((row) => {
        if (row.name !== name) return [row]
        return values ? [{ ...row, ...values }] : []
      })
    : [...documents.value, values]
  if (await change({ documents: rows })) {
    notify.success(values ? __('Document saved') : __('Document removed'))
    paper.value = null
  }
}
</script>

<style scoped>
.line + .line {
  border-top: 1px solid var(--pranele-border);
}
.entry {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 16px;
  min-height: var(--pranele-size-row);
  padding: 8px;
  font-size: 14px;
  color: var(--pranele-text);
}
.entry:hover {
  background: var(--pranele-surface-hover);
}
.entry:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
.link {
  color: var(--pranele-accent-text);
  text-decoration: underline;
}
.expired {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
