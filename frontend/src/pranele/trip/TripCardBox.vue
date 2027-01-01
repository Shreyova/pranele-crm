<!-- A titled card of the Trip page. -->
<template>
  <section
    :aria-labelledby="id"
    class="box pranele-card rounded-6 bg-surface-elevation-1"
  >
    <header
      class="title rounded-t-6 flex min-h-11 flex-wrap items-center gap-2 border-b px-4 py-2"
    >
      <h2 :id="id" class="text-base-medium text-ink-gray-9">{{ title }}</h2>
      <div class="ml-auto flex items-center gap-2"><slot name="actions" /></div>
    </header>
    <div :class="flush ? '' : 'p-4'"><slot /></div>
  </section>
</template>

<script setup>
import { useId } from 'vue'

defineProps({
  title: { type: String, required: true },
  flush: { type: Boolean, default: false },
})
const id = useId()
</script>

<style scoped>
.box {
  box-shadow: var(--pranele-shadow-card);
}
.title {
  background: var(--pranele-section-soft, var(--pranele-accent-soft));
}
</style>
