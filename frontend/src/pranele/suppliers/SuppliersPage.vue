<!-- The agency's hotels, taxis, guides and other partners. -->
<template>
  <LayoutHeader>
    <template #left-header>
      <h1 class="text-lg-medium text-ink-gray-9">
        {{ type ? __(type) : __('All suppliers') }}
      </h1>
    </template>
    <template #right-header>
      <Button
        variant="solid"
        iconLeft="lucide-plus"
        :label="__('Add supplier')"
        @click="adding = true"
      />
    </template>
  </LayoutHeader>

  <div class="flex min-h-0 flex-1 flex-col">
    <div class="flex flex-wrap items-center gap-2 px-3 py-3 sm:px-5">
      <TextInput
        v-model="search"
        class="w-full sm:w-72"
        type="search"
        :placeholder="__('Search name, place or phone')"
        :aria-label="__('Search suppliers')"
      >
        <template #prefix>
          <span class="lucide-search size-4" aria-hidden="true" />
        </template>
      </TextInput>
      <!-- the menu has the types; where it is folded away, this does -->
      <Select
        class="w-auto max-w-44 lg:hidden"
        :modelValue="type"
        :options="[
          { label: __('All types'), value: '' },
          ...Object.keys(TYPES).map((value) => ({ label: __(value), value })),
        ]"
        :aria-label="__('Type')"
        @update:modelValue="goToType"
      />
      <Select
        v-model="chosen.active"
        class="w-auto max-w-44"
        :options="[
          { label: __('Active'), value: 'active' },
          { label: __('Inactive'), value: 'inactive' },
          { label: __('Active and inactive'), value: '' },
        ]"
        :aria-label="__('Active')"
      />
      <Select
        v-for="[field, label] in PLACES"
        :key="field"
        class="w-auto max-w-44"
        :modelValue="chosen[field]"
        :options="[
          { label, value: '' },
          ...valuesOf(card.data || [], field).map((value) => ({
            label: value,
            value,
          })),
        ]"
        :aria-label="label"
        @update:modelValue="(value) => (chosen[field] = value || '')"
      />
      <Button
        v-if="narrowed"
        variant="ghost"
        :label="__('Clear')"
        @click="clear"
      />
    </div>

    <div
      v-if="card.error"
      role="alert"
      class="failure mx-3 mb-3 flex items-center gap-2 rounded-4 px-3 py-2 text-base sm:mx-5"
    >
      {{ __('Could not load the suppliers.') }}
      <Button :label="__('Retry')" size="sm" @click="card.reload()" />
    </div>

    <div
      v-if="!card.data && !card.error"
      class="flex flex-col gap-2 px-3 sm:px-5"
    >
      <Skeleton v-for="i in 6" :key="i" class="h-11 w-full rounded-4" />
    </div>
    <div
      v-else-if="card.data && !rows.length"
      class="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-base text-ink-gray-7"
    >
      <template v-if="card.data.length">
        {{ __('No suppliers match') }}
        <Button :label="__('Clear filters')" @click="clear(), goToType('')" />
      </template>
      <template v-else>
        {{ __('No suppliers yet') }}
        <Button
          variant="solid"
          :label="__('Add supplier')"
          @click="adding = true"
        />
      </template>
    </div>
    <div
      v-else-if="card.data"
      class="relative flex min-h-0 flex-1 items-start gap-4 overflow-y-auto px-3 pb-5 sm:px-5"
    >
      <SupplierTable
        class="min-w-0 flex-1"
        :rows="rows"
        :picked="picked"
        @pick="pick"
        @open="open"
      />
      <SidePanel v-if="supplier" :title="__('Details')" @close="picked = ''">
        <div class="flex flex-col gap-4 text-base">
          <div class="flex flex-wrap items-center gap-2">
            <p class="text-base-medium text-ink-gray-9">
              {{ supplier.supplier_name }}
            </p>
            <TypeChip :type="supplier.supplier_type" />
          </div>
          <dl class="flex flex-col gap-3">
            <div v-for="[field, label] in details" :key="field">
              <dt class="text-sm text-ink-gray-6">{{ __(label) }}</dt>
              <dd class="break-words text-ink-gray-9">{{ supplier[field] }}</dd>
            </div>
          </dl>
          <div class="flex flex-wrap gap-2">
            <Button
              variant="solid"
              :label="__('Open page')"
              @click="open(supplier.name)"
            />
            <ContactButtons :supplier="supplier" />
          </div>
        </div>
      </SidePanel>
    </div>
  </div>

  <SupplierSheet
    v-if="adding"
    :type="type"
    @close="adding = false"
    @saved="onAdded"
  />
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue'
import { Button, Select, Skeleton, TextInput } from 'frappe-ui'
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SidePanel from '../trip/SidePanel.vue'
import ContactButtons from './ContactButtons.vue'
import SupplierSheet from './SupplierSheet.vue'
import SupplierTable from './SupplierTable.vue'
import TypeChip from './TypeChip.vue'
import { CONTACT_FIELDS, TYPES, filterSuppliers, valuesOf } from './suppliers'
import { useSuppliers } from './useSuppliers'

const PLACES = [
  ['district', __('District')],
  ['state', __('State')],
]

const route = useRoute()
const router = useRouter()
const type = computed(() => (TYPES[route.query.type] ? route.query.type : ''))
const goToType = (value) =>
  router.push({ name: 'Suppliers', query: value ? { type: value } : {} })

const card = useSuppliers()

const search = ref('')
const blank = { active: 'active', district: '', state: '' }
const chosen = reactive({ ...blank })
const narrowed = computed(
  () =>
    Boolean(search.value.trim()) ||
    Object.keys(blank).some((key) => chosen[key] !== blank[key]),
)
function clear() {
  search.value = ''
  Object.assign(chosen, blank)
}
const rows = computed(() =>
  filterSuppliers(card.data || [], {
    ...chosen,
    type: type.value,
    search: search.value,
  }),
)

const picked = ref('')
// a double click opens the page, so its second click must not close the panel
const pick = (name) => (picked.value = name)
const supplier = computed(() =>
  rows.value.find(({ name }) => name === picked.value),
)
const details = computed(() =>
  CONTACT_FIELDS.filter(([field]) => supplier.value[field]),
)
const open = (name) => router.push({ name: 'Supplier', params: { name } })

const adding = ref(false)
async function onAdded(name) {
  adding.value = false
  await card.reload()
  picked.value = name
}
</script>

<style scoped>
.failure {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
