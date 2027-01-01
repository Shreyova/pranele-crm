<!-- The trips the agency sells often, ready to start a quote from. -->
<template>
  <ListFrame
    v-model:search="search"
    :title="__('All packages')"
    :searchLabel="__('Search name or destination')"
    :noMatch="__('No packages match')"
    :card="card"
    :total="card.data?.length || 0"
    :shown="rows.length"
    @clear="clear"
  >
    <template #actions>
      <Button
        variant="solid"
        iconLeft="lucide-plus"
        :label="__('New package')"
        @click="adding = true"
      />
    </template>
    <template #filters>
      <Select
        v-model="active"
        class="w-auto max-w-44"
        :options="[
          { label: __('Active and inactive'), value: '' },
          { label: __('Active'), value: 'active' },
          { label: __('Inactive'), value: 'inactive' },
        ]"
        :aria-label="__('Active')"
      />
      <TabButtons
        v-model="view"
        class="sm:ml-auto"
        :options="[
          { label: __('Cards'), value: 'cards' },
          { label: __('List'), value: 'list' },
        ]"
      />
    </template>
    <template #empty>
      <p class="text-base-medium text-ink-gray-9">
        {{ __('No packages yet') }}
      </p>
      <p>{{ __('Save a trip you sell often as a package.') }}</p>
      <Button
        variant="solid"
        :label="__('New package')"
        @click="adding = true"
      />
    </template>

    <ListTable
      v-if="view === 'list'"
      :columns="[
        __('Package name'),
        __('Destination'),
        __('Nights'),
        __('Price'),
        __('Price per person'),
        __('Days'),
        __('Active'),
      ]"
      :rows="rows"
    >
      <template #default="{ row }">
        <td>
          <RouterLink class="whole" :to="linkTo(row)">
            {{ row.package_name }}
          </RouterLink>
        </td>
        <td>{{ row.destination }}</td>
        <td class="tabular-nums">{{ row.nights }}</td>
        <td>{{ __(row.pricing) }}</td>
        <td class="tabular-nums">
          {{
            isFixed(row) ? fullMoney(row.price_per_person || 0, currency) : ''
          }}
        </td>
        <td class="tabular-nums">{{ row.days }}</td>
        <td><ActiveLabel :active="Boolean(row.active)" /></td>
      </template>
    </ListTable>
    <ul v-else class="grid flex-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <li v-for="row in rows" :key="row.name">
        <RouterLink
          :to="linkTo(row)"
          class="card pranele-card flex h-full flex-col overflow-hidden rounded-6 bg-surface-elevation-1 text-base text-ink-gray-8"
        >
          <div class="wash px-4 py-3">
            <h2 class="truncate text-base-medium text-ink-gray-9">
              {{ row.package_name }}
            </h2>
            <p class="truncate">{{ row.destination || '—' }}</p>
          </div>
          <div class="flex flex-1 flex-col gap-2 px-4 py-3">
            <p>{{ lengthOf(row.nights) }}</p>
            <PriceLine class="text-ink-gray-9" :item="row" />
            <div class="mt-auto flex items-center justify-between pt-1">
              <ActiveLabel :active="Boolean(row.active)" />
              <span v-if="row.quotes" class="text-sm text-ink-gray-6">
                {{
                  row.quotes === 1
                    ? __('Used in 1 quote')
                    : __('Used in {0} quotes', [row.quotes])
                }}
              </span>
            </div>
          </div>
        </RouterLink>
      </li>
    </ul>
  </ListFrame>
  <PackageSheet v-if="adding" @close="adding = false" @saved="onAdded" />
</template>

<script setup>
import { useStorage } from '@vueuse/core'
import { Button, Select, TabButtons } from 'frappe-ui'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ListFrame from '../clients/ListFrame.vue'
import ListTable from '../clients/ListTable.vue'
import ActiveLabel from '../suppliers/ActiveLabel.vue'
import { fullMoney } from '../today/today'
import { useCard } from '../today/useToday'
import PackageSheet from './PackageSheet.vue'
import PriceLine from './PriceLine.vue'
import { filterPackages, isFixed, lengthOf } from './packages'
import { loadPackageList } from './usePackages'

const router = useRouter()
const currency = window.sysdefaults?.currency || 'INR'
const linkTo = (row) => ({ name: 'Package', params: { name: row.name } })

const card = useCard(loadPackageList)
const search = ref('')
const active = ref('')
const view = useStorage('pranelePackagesView', 'cards')
const rows = computed(() =>
  filterPackages(card.data || [], {
    search: search.value,
    active: active.value,
  }),
)
function clear() {
  search.value = ''
  active.value = ''
}

const adding = ref(false)
const onAdded = (name) => router.push({ name: 'Package', params: { name } })
</script>

<style scoped>
.card {
  box-shadow: var(--pranele-shadow-card);
}
.card:hover {
  box-shadow: var(--pranele-shadow-raised);
}
.card:focus-visible {
  outline: 2px solid var(--pranele-focus);
  outline-offset: 2px;
}
.wash {
  background: var(--pranele-status-teal-soft);
}
</style>
