<template>
  <div class="overflow-x-auto">
    <table
      class="w-full min-w-[900px] border-collapse text-left text-base text-ink-gray-8"
    >
      <thead>
        <tr class="border-b">
          <th
            v-for="label in columns"
            :key="label"
            scope="col"
            class="px-2 py-2 text-sm font-medium text-ink-gray-6"
          >
            {{ label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows.slice(0, shown)"
          :key="row.name"
          class="row"
          :class="{ picked: picked === row.name }"
          @dblclick="$emit('open', row.name)"
        >
          <td class="px-2 py-2">
            <span class="flex items-center gap-2">
              <button
                type="button"
                class="pick max-w-60 truncate text-left text-ink-gray-9"
                :aria-pressed="picked === row.name"
                @click="$emit('pick', row.name)"
              >
                {{ row.supplier_name }}
              </button>
              <TypeChip :type="row.supplier_type" />
            </span>
          </td>
          <td class="max-w-40 truncate px-2 py-2">{{ row.city }}</td>
          <td class="max-w-40 truncate px-2 py-2">{{ row.district }}</td>
          <td class="max-w-40 truncate px-2 py-2">{{ row.contact_person }}</td>
          <td class="whitespace-nowrap px-2 py-2">{{ row.phone }}</td>
          <td class="px-2 py-2">
            <span
              v-if="row.whatsapp"
              class="chat lucide-message-circle block size-4"
              role="img"
              :aria-label="row.whatsapp"
              :title="row.whatsapp"
            />
          </td>
          <td class="whitespace-nowrap px-2 py-2">
            {{ row.documents.count || '' }}
            <span
              v-if="row.documents.expired"
              class="expired ml-1 rounded-full px-2 py-0.5 text-sm"
            >
              {{ __('Expired') }}
            </span>
          </td>
          <td class="px-2 py-2">
            <ActiveLabel :active="Boolean(row.active)" />
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="rows.length > shown" class="p-3">
      <Button :label="__('Show more')" @click="shown += PAGE" />
    </div>
  </div>
</template>

<script setup>
import { Button } from 'frappe-ui'
import { ref } from 'vue'
import ActiveLabel from './ActiveLabel.vue'
import TypeChip from './TypeChip.vue'

const PAGE = 100

defineProps({
  rows: { type: Array, required: true },
  picked: { type: String, default: '' },
})
defineEmits(['pick', 'open'])

const columns = [
  __('Supplier name'),
  __('Place'),
  __('District'),
  __('Contact person'),
  __('Phone'),
  __('WhatsApp'),
  __('Documents'),
  __('Active'),
]
const shown = ref(PAGE)
</script>

<style scoped>
.row {
  position: relative;
  height: var(--pranele-size-row);
}
.row + .row {
  border-top: 1px solid var(--pranele-border);
}
.row:hover {
  background: var(--pranele-surface-hover);
}
.row.picked {
  background: var(--pranele-section-soft, var(--pranele-accent-soft));
  box-shadow: inset 3px 0 0 var(--pranele-section, var(--pranele-accent));
}
.pick::after {
  content: '';
  position: absolute;
  inset: 0;
}
.pick:focus-visible {
  outline: none;
}
.pick:focus-visible::after {
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
.chat {
  color: var(--pranele-status-green);
}
.expired {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
</style>
