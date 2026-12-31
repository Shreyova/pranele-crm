<!-- The priced services of one day. -->
<template>
  <div class="overflow-x-auto">
    <table
      class="w-full min-w-[1160px] table-fixed text-left text-base text-ink-gray-8"
    >
      <!-- the same widths on every day, so the columns line up down the page -->
      <colgroup>
        <col style="width: 100px" />
        <col style="width: 120px" />
        <col />
        <col style="width: 150px" />
        <col style="width: 130px" />
        <col style="width: 110px" />
        <col style="width: 110px" />
        <col style="width: 70px" />
        <col style="width: 120px" />
        <col v-if="!readOnly" style="width: 52px" />
      </colgroup>
      <thead class="text-sm text-ink-gray-6">
        <tr>
          <th class="pl-4">{{ __('Option') }}</th>
          <th>{{ __('Service') }}</th>
          <th>{{ __('Description') }}</th>
          <th>{{ __('Supplier') }}</th>
          <th>{{ __('Price from') }}</th>
          <th class="text-right">{{ __('Qty') }}</th>
          <th class="text-right">{{ __('Cost each') }}</th>
          <th class="text-right">{{ __('Margin') }}</th>
          <th class="text-right" :class="{ 'pr-4': readOnly }">
            {{ __('Selling price') }}
          </th>
          <th v-if="!readOnly" class="pr-2">
            <span class="sr-only">{{ __('Actions') }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="line in lines" :key="line.name">
          <td class="pl-4">
            <span
              class="chip whitespace-nowrap rounded-full px-2 py-0.5 text-sm"
              :style="{ background: TINTS[line.option] }"
            >
              {{ __(line.option || 'All') }}
            </span>
          </td>
          <td class="whitespace-nowrap">{{ __(line.service_type || '') }}</td>
          <td>
            <span class="line-clamp-2" :title="line.description">
              {{ line.description }}
            </span>
          </td>
          <td class="truncate" :title="supplierName(line)">
            {{ supplierName(line) }}
          </td>
          <td>
            {{ __(line.price_source || 'By hand') }}
            <RouterLink
              v-if="line.rate_contract"
              class="source block truncate text-sm"
              :to="{
                name: 'Rate Contract',
                params: { name: line.rate_contract },
              }"
            >
              {{ line.rate_contract }}
            </RouterLink>
            <span
              v-else-if="line.supplier_offer"
              class="block truncate text-sm text-ink-gray-6"
            >
              {{ line.supplier_offer }}
            </span>
          </td>
          <td class="whitespace-nowrap text-right tabular-nums">
            {{
              line.per_traveller
                ? __('{0} × travellers', [line.qty_per_traveller || 1])
                : line.qty
            }}
          </td>
          <td class="text-right tabular-nums">{{ money(line.unit_cost) }}</td>
          <td class="text-right tabular-nums">
            {{ line.own_margin ? line.margin_percent : quoteMargin }}%
          </td>
          <td
            class="text-right font-medium tabular-nums text-ink-gray-9"
            :class="{ 'pr-4': readOnly }"
          >
            {{ money(line.sell_price) }}
          </td>
          <td v-if="!readOnly" class="pr-2">
            <Dropdown
              align="end"
              :options="[
                {
                  label: __('Edit'),
                  icon: 'lucide-pencil',
                  onClick: () => $emit('edit', line),
                },
                {
                  label: __('Duplicate'),
                  icon: 'lucide-copy',
                  onClick: () => $emit('duplicate', line),
                },
                {
                  label: __('Delete'),
                  icon: 'lucide-trash-2',
                  theme: 'red',
                  onClick: () => $emit('remove', line),
                },
              ]"
            >
              <Button
                variant="ghost"
                icon="lucide-ellipsis"
                :aria-label="
                  __('Actions for {0}', [
                    line.description || __(line.service_type || 'line'),
                  ])
                "
              />
            </Dropdown>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { Button, Dropdown } from 'frappe-ui'
import { RouterLink } from 'vue-router'

const props = defineProps({
  lines: { type: Array, required: true },
  suppliers: { type: Object, default: () => ({}) },
  quoteMargin: { type: Number, default: 0 },
  readOnly: { type: Boolean, default: false },
  money: { type: Function, required: true },
})
defineEmits(['edit', 'duplicate', 'remove'])

const TINTS = {
  All: 'var(--pranele-status-gray-soft)',
  Budget: 'var(--pranele-card-sky)',
  Standard: 'var(--pranele-card-lavender)',
  Premium: 'var(--pranele-card-peach)',
}
const supplierName = (line) => props.suppliers[line.supplier] || line.supplier
</script>

<style scoped>
th {
  font-weight: 400;
}
th,
td {
  padding-block: 8px;
}
th + th,
td + td {
  padding-left: 12px;
}
tbody tr {
  border-top: 1px solid var(--pranele-border);
}
.source {
  color: var(--pranele-accent-text);
}
</style>
