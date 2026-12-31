<!-- The agency's packages to start a quote from. -->
<template>
  <Sheet :title="__('Start from a package')" @close="$emit('close')">
    <p class="mb-3 text-p-base text-ink-gray-6">
      {{ __('The package is added to the quote. What is there stays.') }}
    </p>
    <ul class="flex flex-col gap-2">
      <li v-for="item in packages" :key="item.name">
        <button
          type="button"
          class="choice flex w-full items-center gap-3 rounded-4 border px-3 py-2 text-left"
          :disabled="Boolean(busy)"
          @click="choose(item)"
        >
          <span class="min-w-0 flex-1">
            <span class="block truncate text-base-medium text-ink-gray-9">
              {{ item.package_name }}
            </span>
            <span class="block text-sm text-ink-gray-6">
              {{
                [
                  item.destination,
                  item.nights === 1
                    ? __('1 night')
                    : __('{0} nights', [item.nights || 0]),
                ]
                  .filter(Boolean)
                  .join(' · ')
              }}
            </span>
          </span>
          <LoadingIndicator v-if="busy === item.name" class="size-4" />
          <span v-else class="text-right text-sm text-ink-gray-8">
            {{
              item.pricing === 'Fixed price'
                ? __('{0} per person', [money(item.price_per_person || 0)])
                : __('From supplier rates')
            }}
          </span>
        </button>
      </li>
    </ul>
  </Sheet>
</template>

<script setup>
import { LoadingIndicator } from 'frappe-ui'
import { ref } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from './notify'
import Sheet from '../Sheet.vue'

const props = defineProps({
  packages: { type: Array, required: true },
  money: { type: Function, required: true },
  use: { type: Function, required: true },
})
const emit = defineEmits(['close'])

const busy = ref('')
async function choose(item) {
  busy.value = item.name
  try {
    await props.use(item.name)
    emit('close')
  } catch (error) {
    notify.error(serverMessage(error, __('The package could not be added.')))
  } finally {
    busy.value = ''
  }
}
</script>

<style scoped>
.choice:hover {
  background: var(--pranele-surface-hover);
}
</style>
