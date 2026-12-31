<!-- The day-by-day plan of a package. -->
<template>
  <div class="flex flex-col gap-4">
    <p v-if="!item.days?.length" class="py-2 text-base text-ink-gray-6">
      {{ __('No days yet.') }}
    </p>
    <PackageDay
      v-for="(day, index) in item.days"
      :key="day.name"
      :day="day"
      :first="index === 0"
      :last="index === item.days.length - 1"
      :save="(values) => save((doc) => setDay(doc, day.name, values))"
      @move="(step) => run((doc) => moveDay(doc, day.name, step))"
      @remove="askToRemove(day)"
    />
    <button
      type="button"
      class="add-day flex items-center justify-center gap-2 rounded-6 px-4 py-3 text-base-medium"
      @click="run(addDay)"
    >
      <span class="lucide-plus size-4" aria-hidden="true" />
      {{ __('Add day') }}
    </button>
  </div>
  <Dialog
    v-if="removing"
    :open="true"
    size="sm"
    :title="__('Delete day {0}?', [removing.day_number])"
    :message="__('Its plan is deleted, and the days after it move up.')"
    :actions="[
      { label: __('Keep'), onClick: () => (removing = null) },
      {
        label: __('Delete'),
        variant: 'solid',
        theme: 'red',
        onClick: remove,
      },
    ]"
    @update:open="(open) => !open && (removing = null)"
  />
</template>

<script setup>
import { Dialog } from 'frappe-ui'
import { ref } from 'vue'
import { serverMessage } from '../enquiry/enquiry'
import { notify } from '../trip/notify'
import PackageDay from './PackageDay.vue'
import { addDay, includedOn, moveDay, removeDay, setDay } from './packages'

const props = defineProps({
  item: { type: Object, required: true },
  save: { type: Function, required: true },
})

async function run(change) {
  try {
    await props.save(change)
  } catch (error) {
    notify.error(serverMessage(error, __('The change could not be saved.')))
  }
}

const removing = ref(null)
function askToRemove(day) {
  if (includedOn(props.item, day.name).length) {
    return notify.warning(
      __('First move or delete what is included on day {0}.', [day.day_number]),
    )
  }
  removing.value = day
}
function remove() {
  const { name } = removing.value
  removing.value = null
  return run((doc) => removeDay(doc, name))
}
</script>

<style scoped>
.add-day {
  color: var(--pranele-accent-text);
  background: var(--pranele-accent-soft);
}
.add-day:focus-visible {
  outline: 2px solid var(--pranele-focus);
}
</style>
