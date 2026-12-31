<!-- The suppliers to ask, picked one at a time. -->
<template>
  <div class="flex flex-col gap-2">
    <Link
      :key="model.length"
      value=""
      required
      doctype="Travel Supplier"
      :label="__('Suppliers')"
      :placeholder="__('Add supplier')"
      :filters="{ active: 1 }"
      @change="add"
    />
    <ul v-if="model.length" class="flex flex-col gap-1">
      <li
        v-for="name in model"
        :key="name"
        class="flex items-center gap-2 text-base text-ink-gray-9"
      >
        <span class="min-w-0 flex-1 truncate">{{ names[name] || name }}</span>
        <Button
          size="sm"
          variant="ghost"
          icon="lucide-x"
          :aria-label="__('Remove {0}', [names[name] || name])"
          @click="model = model.filter((other) => other !== name)"
        />
      </li>
    </ul>
  </div>
</template>

<script setup>
import Link from '@/components/Controls/Link.vue'
import { Button } from 'frappe-ui'
import { ref } from 'vue'
import { loadSuppliers } from '../trip/useTrip'

const model = defineModel({ type: Array, required: true })
const names = ref({})
async function add(supplier) {
  if (!supplier || model.value.includes(supplier)) return
  // the model itself has the new list only after the parent took it
  const next = [...model.value, supplier]
  model.value = next
  // without the names, the list shows the ids
  names.value = await loadSuppliers(
    next.map((name) => ({ supplier: name })),
  ).catch(() => names.value)
}
</script>
