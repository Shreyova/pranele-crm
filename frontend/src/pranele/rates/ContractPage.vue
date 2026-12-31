<!-- One rate contract: its rates, blackout dates and notes. -->
<template>
  <RecordFrame
    :page="page"
    :back="{ label: __('Rate contracts'), route: 'Rate Contracts' }"
  >
    <template #actions>
      <span role="status" class="hidden text-sm text-ink-gray-6 sm:inline">
        {{ saving ? __('Saving…') : '' }}
      </span>
      <Button
        iconLeft="lucide-pencil"
        :label="__('Edit')"
        @click="editing = true"
      />
    </template>
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-base">
      <h1 class="text-2xl-semibold">
        <RouterLink
          class="link"
          :to="{ name: 'Supplier', params: { name: page.data.supplier } }"
        >
          {{ page.data.supplier_name || page.data.supplier }}
        </RouterLink>
      </h1>
      <TypeChip
        v-if="page.data.supplier_type"
        :type="page.data.supplier_type"
      />
      <span class="text-ink-gray-7">
        {{
          __('Valid {0} – {1}', [
            formatDate(page.data.valid_from, 'D MMM YYYY'),
            formatDate(page.data.valid_to, 'D MMM YYYY'),
          ])
        }}
      </span>
      <PeriodChip :contract="page.data" />
    </div>

    <p v-if="failure.rates" role="alert" class="failure">{{ failure.rates }}</p>
    <RatesCard :rates="page.data.rates || []" :save="saveRate" />

    <p v-if="failure.blackouts" role="alert" class="failure">
      {{ failure.blackouts }}
    </p>
    <BlackoutsCard
      :rows="page.data.blackout_dates || []"
      :save="saveBlackout"
    />

    <p v-if="failure.notes" role="alert" class="failure">{{ failure.notes }}</p>
    <TripCardBox :title="__('Notes')">
      <SavedField
        bare
        quiet
        type="textarea"
        :label="__('Notes')"
        :value="page.data.notes"
        :save="(notes) => run('notes', (doc) => ({ ...doc, notes }))"
      />
    </TripCardBox>
  </RecordFrame>
  <ContractSheet
    v-if="editing"
    :contract="page.data"
    :save="save"
    @close="editing = false"
  />
</template>

<script setup>
import { formatDate } from '@/utils'
import { Button } from 'frappe-ui'
import { reactive, ref } from 'vue'
import RecordFrame from '../clients/RecordFrame.vue'
import { serverMessage } from '../enquiry/enquiry'
import TypeChip from '../suppliers/TypeChip.vue'
import { notify } from '../trip/notify'
import SavedField from '../trip/SavedField.vue'
import TripCardBox from '../trip/TripCardBox.vue'
import { useSavedDoc } from '../useSavedDoc'
import BlackoutsCard from './BlackoutsCard.vue'
import ContractSheet from './ContractSheet.vue'
import PeriodChip from './PeriodChip.vue'
import RatesCard from './RatesCard.vue'
import { withRow } from './rates'

const props = defineProps({ name: { type: String, required: true } })
const { page, saving, save } = useSavedDoc('Rate Contract', props.name)
const editing = ref(false)

/** Saves for one card: what the server refuses shows above that card. */
const failure = reactive({ rates: '', blackouts: '', notes: '' })
async function run(card, change) {
  failure[card] = ''
  try {
    await save(change)
    notify.success(__('Saved'))
  } catch (error) {
    failure[card] = serverMessage(error, __('The change could not be saved.'))
    throw error
  }
}
const saveRate = (name, values) =>
  run('rates', (doc) => withRow(doc, 'rates', 'Rate Line', name, values))
const saveBlackout = (name, values) =>
  run('blackouts', (doc) =>
    withRow(doc, 'blackout_dates', 'Blackout Date', name, values),
  )
</script>

<style scoped>
.failure {
  padding: 8px 12px;
  white-space: pre-line;
  border-radius: 8px;
  font-size: 14px;
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
.link {
  color: var(--pranele-text);
}
.link:hover {
  color: var(--pranele-accent-text);
}
</style>
