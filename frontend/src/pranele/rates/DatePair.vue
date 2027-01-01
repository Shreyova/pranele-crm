<!--
  Two dates that are saved together, once they fit: moving a season to a later
  month passes through a start after its end.
-->
<template>
  <div>
    <div class="dates flex items-center gap-1">
      <FormControl
        type="date"
        :format="DATE"
        class="min-w-0 flex-1"
        :label="labels[0]"
        :modelValue="from"
        @update:modelValue="(value) => pick(value, to)"
      />
      <span aria-hidden="true">–</span>
      <FormControl
        type="date"
        :format="DATE"
        class="min-w-0 flex-1"
        :label="labels[1]"
        :modelValue="to"
        @update:modelValue="(value) => pick(from, value)"
      />
    </div>
    <p v-if="touched && error" class="wrong mt-1 text-sm">{{ error }}</p>
  </div>
</template>

<script setup>
import { FormControl } from 'frappe-ui'
import { computed, ref, watch } from 'vue'
import { DATE } from '../dates'
import { pairError } from './rates'

const props = defineProps({
  value: { type: Array, required: true }, // [from, to]
  labels: { type: Array, required: true },
  optional: { type: Boolean, default: false },
  save: { type: Function, required: true }, // gets both dates
})

const from = ref('')
const to = ref('')
const touched = ref(false)
function reset() {
  from.value = props.value[0] || ''
  to.value = props.value[1] || ''
  touched.value = false
}
watch(() => props.value.join(), reset, { immediate: true })
const error = computed(() => pairError(from.value, to.value, props.optional))

async function pick(first, last) {
  if ((first || '') === from.value && (last || '') === to.value) return
  from.value = first || ''
  to.value = last || ''
  touched.value = true
  if (error.value) return
  try {
    await props.save(from.value, to.value)
  } catch {
    reset() // the page tells why
  }
}
</script>

<style scoped>
/* the column names the dates; a date field takes no aria-label of its own */
.dates {
  position: relative;
}
.dates :deep(label) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.dates :deep(label + *) {
  margin-top: 0 !important; /* the gap below a label that shows */
}
.wrong {
  color: var(--pranele-status-red);
}
</style>
