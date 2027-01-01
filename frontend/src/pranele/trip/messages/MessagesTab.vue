<!-- What the client was told about the trip, and what they were unhappy with. -->
<template>
  <div class="flex items-start gap-4">
    <div class="flex min-w-0 flex-1 flex-col gap-4">
      <ItineraryCard
        :trip="trip"
        :client="client"
        :setFields="setFields"
        :runIfSaved="runIfSaved"
        @sent="$emit('sent')"
      />
      <UpdatesCard
        :trip="trip"
        :setFields="setFields"
        :runIfSaved="runIfSaved"
        @sent="messages.reload()"
      />

      <TripCardBox
        hue="orange"
        :title="
          concerns.data ? __('Concerns ({0} open)', [open]) : __('Concerns')
        "
      >
        <template #actions>
          <Button
            size="sm"
            iconLeft="lucide-plus"
            :label="__('Add a traveller concern')"
            @click="adding = true"
          />
        </template>
        <CardList :card="concerns" :empty="__('No concerns raised.')">
          <li v-for="row in concerns.data" :key="row.name">
            <button
              type="button"
              class="row"
              :class="{ picked: picked === row.name }"
              :aria-pressed="picked === row.name"
              @click="pick(row.name)"
            >
              <span
                class="size-4 shrink-0"
                :class="
                  row.status === 'Open'
                    ? 'open lucide-circle-alert'
                    : 'resolved lucide-circle-check'
                "
                aria-hidden="true"
              />
              <span class="min-w-32 flex-1 truncate text-ink-gray-9">
                {{ row.issue }}
              </span>
              <span class="text-sm text-ink-gray-6">
                {{ formatDate(row.reported_on, 'D MMM') }}
              </span>
              <span class="w-16 text-right text-sm">
                {{ __(row.status) }}
              </span>
            </button>
          </li>
        </CardList>
      </TripCardBox>

      <TripCardBox :title="__('Messages sent')" hue="pink">
        <CardList :card="messages" :empty="__('No messages sent yet.')">
          <li v-for="row in messages.data" :key="row.name">
            <button
              type="button"
              class="row"
              :class="{ picked: picked === row.name }"
              :aria-pressed="picked === row.name"
              :title="row.status === 'Failed' ? FAILED : undefined"
              @click="pick(row.name)"
            >
              <span
                class="size-4 shrink-0"
                :class="
                  row.channel === 'WhatsApp'
                    ? 'lucide-message-circle'
                    : 'lucide-mail'
                "
                aria-hidden="true"
              />
              <span class="sr-only">{{ __(row.channel) }}</span>
              <span class="shrink-0 text-ink-gray-9">
                {{ __(row.kind) }}
              </span>
              <span v-if="row.for_date" class="shrink-0 text-ink-gray-6">
                {{ dayjs(row.for_date).format('D MMM') }}
              </span>
              <span class="min-w-32 flex-1 truncate text-ink-gray-6">
                {{ row.recipient }}
              </span>
              <Badge
                :theme="SENT_THEMES[row.status]"
                variant="subtle"
                :label="__(row.status)"
              />
            </button>
          </li>
        </CardList>
      </TripCardBox>
    </div>

    <SidePanel v-if="concern" :title="__('Concern')" @close="picked = ''">
      <ConcernDetails
        :key="concern.name"
        :concern="concern"
        @resolved="concerns.reload()"
      />
    </SidePanel>
    <SidePanel v-else-if="message" :title="__('Message')" @close="picked = ''">
      <div class="flex flex-col gap-3 text-base text-ink-gray-8">
        <p class="text-base-medium text-ink-gray-9">{{ message.subject }}</p>
        <p class="text-sm text-ink-gray-6">
          {{
            __('{0} to {1}', [__(message.channel), message.recipient || '—'])
          }}
          · {{ formatDate(message.creation, 'D MMM, h:mm a') }} ·
          {{ __(message.status) }}
        </p>
        <p v-if="message.status === 'Failed'" class="failed text-sm">
          {{ FAILED }}
        </p>
        <p class="whitespace-pre-line break-words text-p-base">
          {{ message.message }}
        </p>
      </div>
    </SidePanel>
  </div>

  <ConcernSheet
    v-if="adding"
    :trip="trip"
    @close="adding = false"
    @added="onAdded"
  />
</template>

<script setup>
import { formatDate } from '@/utils'
import { Badge, Button, dayjs } from 'frappe-ui'
import { computed, ref } from 'vue'
import { useCard } from '../../today/useToday'
import SidePanel from '../SidePanel.vue'
import TripCardBox from '../TripCardBox.vue'
import CardList from './CardList.vue'
import ConcernDetails from './ConcernDetails.vue'
import ConcernSheet from './ConcernSheet.vue'
import ItineraryCard from './ItineraryCard.vue'
import UpdatesCard from './UpdatesCard.vue'
import { SENT_THEMES } from './messages'
import { loadMessages } from './useMessages'

const props = defineProps({
  trip: { type: Object, required: true },
  client: { type: Object, default: null },
  concerns: { type: Object, required: true },
  setFields: { type: Function, required: true },
  runIfSaved: { type: Function, required: true },
})
defineEmits(['sent'])

const FAILED = __('Sending failed. Check the email account.')

const messages = useCard(() => loadMessages(props.trip.name))
const open = computed(
  () => props.concerns.data.filter(({ status }) => status === 'Open').length,
)

const picked = ref('')
const pick = (name) => (picked.value = picked.value === name ? '' : name)
const found = (card) => card.data?.find(({ name }) => name === picked.value)
const concern = computed(() => found(props.concerns))
const message = computed(() => found(messages))

const adding = ref(false)
function onAdded() {
  adding.value = false
  props.concerns.reload()
}
</script>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  width: 100%;
  min-height: var(--pranele-size-row);
  padding: 8px;
  text-align: left;
  font-size: 14px;
  color: var(--pranele-text);
}
.row:hover {
  background: var(--pranele-surface-hover);
}
.row.picked {
  background: var(--pranele-accent-soft);
}
.row:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
.open {
  color: var(--pranele-status-amber);
}
.resolved {
  color: var(--pranele-status-green);
}
.failed {
  color: var(--pranele-status-red);
}
</style>
