<!-- Sharing the day plan with the client, and what they said about it. -->
<template>
  <TripCardBox
    :title="
      trip.itinerary_version
        ? __('Itinerary v{0}', [trip.itinerary_version])
        : __('Itinerary')
    "
  >
    <template #actions>
      <span
        v-if="trip.itinerary_status"
        class="rounded-full px-2.5 py-0.5 text-sm"
        :style="chip(trip.itinerary_status)"
      >
        {{ __(trip.itinerary_status) }}
      </span>
    </template>
    <div class="flex flex-col gap-4">
      <p
        v-if="sentStatus"
        class="flex items-center gap-2 text-sm text-ink-gray-6"
      >
        {{
          __('Last sent on {0}', [formatDate(trip.sent_on, 'D MMM, h:mm a')])
        }}
        <Badge
          :theme="SENT_THEMES[sentStatus]"
          variant="subtle"
          :label="__(sentStatus)"
        />
      </p>
      <SavedField
        type="textarea"
        :label="__('Note for the client')"
        :value="trip.itinerary_intro"
        :save="(itinerary_intro) => setFields(trip, { itinerary_intro })"
      />
      <div>
        <SendMenu
          :label="__('Send itinerary')"
          :email="email"
          :whatsapp="whatsapp"
          :blocked="unreachable(trip, client)"
          :link="trip.client_link"
          :pdf="pdfUrl(trip)"
        />
      </div>

      <div>
        <button
          type="button"
          class="flex items-center gap-1 rounded-4 text-base text-ink-gray-8"
          :aria-expanded="open"
          @click="toggle"
        >
          <span
            class="size-4"
            :class="open ? 'lucide-chevron-down' : 'lucide-chevron-right'"
            aria-hidden="true"
          />
          {{ __('Itinerary versions') }}
        </button>
        <CardList
          v-if="open"
          class="mt-2"
          :card="versions"
          :empty="__('No itinerary versions yet.')"
        >
          <li v-for="row in versions.data" :key="row.name" class="py-2">
            <p class="text-base text-ink-gray-9">
              {{ __('Itinerary v{0}: {1}', [row.version, __(row.status)]) }}
              <span v-if="row.approved_on" class="text-sm text-ink-gray-6">
                {{ formatDate(row.approved_on, 'D MMM, h:mm a') }}
              </span>
            </p>
            <p
              v-if="row.changes"
              class="whitespace-pre-line text-p-sm text-ink-gray-6"
            >
              {{ row.changes }}
            </p>
          </li>
        </CardList>
      </div>
    </div>
  </TripCardBox>
</template>

<script setup>
import { formatDate } from '@/utils'
import { Badge } from 'frappe-ui'
import { ref, shallowRef, watch } from 'vue'
import SendMenu from '../../SendMenu.vue'
import { useCard } from '../../today/useToday'
import { notify } from '../notify'
import SavedField from '../SavedField.vue'
import TripCardBox from '../TripCardBox.vue'
import { unreachable } from '../trip'
import CardList from './CardList.vue'
import { ITINERARY_HUES, SENT_THEMES, pdfUrl } from './messages'
import {
  emailItinerary,
  loadVersions,
  refreshSent,
  whatsappItinerary,
} from './useMessages'

const props = defineProps({
  trip: { type: Object, required: true },
  client: { type: Object, default: null },
  setFields: { type: Function, required: true },
  runIfSaved: { type: Function, required: true },
})
const emit = defineEmits(['sent'])

const chip = (status) => ({
  color: `var(--pranele-status-${ITINERARY_HUES[status]})`,
  background: `var(--pranele-status-${ITINERARY_HUES[status]}-soft)`,
})

const sentStatus = ref('')
watch(
  () => [props.trip.sent_status, props.trip.sent_on],
  async () => {
    sentStatus.value = props.trip.sent_status
    if (sentStatus.value !== 'Queued') return
    const status = await refreshSent(props.trip).catch(() => null)
    if (status) sentStatus.value = status
  },
  { immediate: true },
)

async function email() {
  const status = await props.runIfSaved(() => emailItinerary(props.trip))
  if (status === 'Queued') notify.success(__('Email queued for the client'))
  else notify.error(__('Sending failed. Check the email account.'))
  emit('sent')
}
const whatsapp = () => props.runIfSaved(() => whatsappItinerary(props.trip))

const open = ref(false)
const versions = shallowRef(null)
function toggle() {
  open.value = !open.value
  if (open.value) versions.value = useCard(() => loadVersions(props.trip.name))
}
</script>
