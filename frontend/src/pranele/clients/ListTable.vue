<!-- Rows under column names, a hundred at a time. The slot is one row's cells. -->
<template>
  <div class="min-w-0 flex-1 overflow-x-auto">
    <table
      class="w-full border-collapse text-left text-base text-ink-gray-8"
      :style="{ minWidth: `${columns.length * columnWidth}px` }"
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
          v-for="row in rows.slice(0, most)"
          :key="row.name"
          class="row"
          :class="{ picked: picked === row.name }"
          @dblclick="$emit('open', row)"
        >
          <slot :row="row" />
        </tr>
      </tbody>
    </table>
    <div v-if="rows.length > most" class="p-3">
      <Button :label="__('Show more')" @click="most += PAGE" />
    </div>
  </div>
</template>

<script setup>
import { Button } from 'frappe-ui'
import { ref } from 'vue'

const PAGE = 100
const most = ref(PAGE)

defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  picked: { type: String, default: '' },
  columnWidth: { type: Number, default: 130 }, // at least, on average
})
defineEmits(['open'])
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
.row > :slotted(td) {
  max-width: 240px;
  padding: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* the row's one link or button covers the row */
.row :slotted(.whole) {
  color: var(--pranele-text);
}
.row :slotted(.whole)::after {
  content: '';
  position: absolute;
  inset: 0;
}
.row :slotted(.whole:focus-visible) {
  outline: none;
}
.row :slotted(.whole:focus-visible)::after {
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
</style>
