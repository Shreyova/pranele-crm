<!-- Who the client travels with. The server gives ID details to owners only. -->
<template>
  <TripCardBox id="travellers" :title="__('Travellers ({0})', [rows.length])">
    <template #actions>
      <Button
        size="sm"
        iconLeft="lucide-plus"
        :label="__('Add traveller')"
        :disabled="Boolean(open)"
        @click="open = 'new'"
      />
    </template>
    <p v-if="!rows.length && !open" class="py-2 text-base text-ink-gray-6">
      {{ __('No travellers added yet.') }}
    </p>
    <ul>
      <li v-for="row in rows" :key="row.name" class="line py-2">
        <TravellerForm
          v-if="open === row.name"
          :traveller="row"
          :contact="contact.name"
          :seesIds="seesIds"
          :save="(values) => store(row.name, values)"
          @close="open = ''"
        />
        <div
          v-else
          class="flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-ink-gray-8"
        >
          <a
            v-if="seesIds && fileLink(row.id_photo)"
            :href="fileLink(row.id_photo)"
            target="_blank"
            rel="noopener"
            :aria-label="__('Open the ID photo of {0}', [row.traveller_name])"
          >
            <img
              v-if="isImage(row.id_photo)"
              :src="fileLink(row.id_photo)"
              alt=""
              class="size-10 rounded-4 object-cover"
            />
            <span
              v-else
              class="lucide-paperclip block size-4"
              aria-hidden="true"
            />
          </a>
          <span class="min-w-32 flex-1 text-ink-gray-9">
            {{ row.traveller_name }}
            <span class="text-sm text-ink-gray-6">
              {{ row.relation ? __(row.relation) : '' }}
            </span>
          </span>
          <span v-if="row.date_of_birth">
            {{ dayjs(row.date_of_birth).format('D MMM YYYY') }}
            <span
              v-if="ageOn(row.date_of_birth, today) != null"
              class="text-ink-gray-6"
            >
              ({{ __('age {0}', [ageOn(row.date_of_birth, today)]) }})
            </span>
          </span>
          <template v-if="seesIds">
            <span v-if="row.id_type || row.id_number" class="tabular-nums">
              {{ row.id_type ? __(row.id_type) : '' }}
              {{ seen.has(row.name) ? row.id_number : masked(row.id_number) }}
              <Button
                v-if="row.id_number"
                size="sm"
                variant="ghost"
                :icon="seen.has(row.name) ? 'lucide-eye-off' : 'lucide-eye'"
                :aria-label="
                  seen.has(row.name)
                    ? __('Hide the ID number')
                    : __('Show the ID number')
                "
                @click="
                  seen.has(row.name)
                    ? seen.delete(row.name)
                    : seen.add(row.name)
                "
              />
            </span>
            <span v-if="row.id_expiry">
              {{
                __('Expires {0}', [dayjs(row.id_expiry).format('D MMM YYYY')])
              }}
              <ExpiryChip :state="expiryOf(row.id_expiry, today, days)" />
            </span>
          </template>
          <span class="flex">
            <Button
              size="sm"
              variant="ghost"
              icon="lucide-pencil"
              :aria-label="__('Edit {0}', [row.traveller_name])"
              :disabled="Boolean(open)"
              @click="open = row.name"
            />
            <Button
              size="sm"
              variant="ghost"
              icon="lucide-trash-2"
              :aria-label="__('Delete {0}', [row.traveller_name])"
              :disabled="Boolean(open)"
              @click="leaving = row"
            />
          </span>
        </div>
      </li>
      <li v-if="open === 'new'" class="line py-2">
        <TravellerForm
          :contact="contact.name"
          :seesIds="seesIds"
          :save="(values) => store('', values)"
          @close="open = ''"
        />
      </li>
    </ul>
    <p v-if="!seesIds" class="mt-2 text-sm text-ink-gray-6">
      {{ __('Only the agency owner can see ID details.') }}
    </p>
  </TripCardBox>
  <Dialog
    v-if="leaving"
    :open="true"
    size="sm"
    :title="__('Delete {0}?', [leaving.traveller_name])"
    :message="__('Their details, with any ID, are removed from this client.')"
    :actions="[
      { label: __('Keep'), onClick: () => (leaving = null) },
      {
        label: __('Delete'),
        variant: 'solid',
        theme: 'red',
        onClick: remove,
      },
    ]"
    @update:open="(shown) => !shown && (leaving = null)"
  />
</template>

<script setup>
import { usersStore } from '@/stores/users'
import { Button, Dialog, dayjs } from 'frappe-ui'
import { computed, reactive, ref } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { fileLink, masked } from '../suppliers/suppliers'
import { systemNow } from '../today/today'
import { notify } from '../trip/notify'
import TripCardBox from '../trip/TripCardBox.vue'
import ExpiryChip from './ExpiryChip.vue'
import TravellerForm from './TravellerForm.vue'
import { EXPIRY_DAYS, ageOn, expiryOf, isImage, withTraveller } from './clients'
import { loadExpiryDays } from './useClients'

const props = defineProps({
  contact: { type: Object, required: true },
  setFields: { type: Function, required: true },
})

const seesIds = usersStore().isManager()
const today = systemNow().format('YYYY-MM-DD')
const days = ref(EXPIRY_DAYS)
if (seesIds) loadExpiryDays().then((found) => (days.value = found))

const rows = computed(() => props.contact.travellers || [])
const open = ref('') // the row being changed, or 'new'
const seen = reactive(new Set())

const store = (name, values) =>
  props.setFields({ travellers: withTraveller(rows.value, name, values) })

const leaving = ref(null)
async function remove() {
  const { name } = leaving.value
  leaving.value = null
  try {
    await store(name, null)
    notify.success(__('Traveller deleted'))
  } catch (error) {
    notify.error(serverMessage(error, __('The traveller was not deleted.')))
  }
}
</script>

<style scoped>
.line + .line {
  border-top: 1px solid var(--pranele-border);
}
</style>
