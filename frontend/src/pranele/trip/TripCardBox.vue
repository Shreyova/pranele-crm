<!-- A titled card. Its header has the colour of the open menu section, or `hue`
     where one page shows several things: clients pink, suppliers teal, quotes amber. -->
<template>
  <section
    :aria-labelledby="id"
    class="box pranele-card rounded-6 bg-surface-elevation-1"
    :style="
      hue && {
        '--card': `var(--pranele-status-${hue})`,
        '--card-soft': `var(--pranele-status-${hue}-soft)`,
      }
    "
  >
    <header
      class="title rounded-t-6 flex min-h-11 flex-wrap items-center gap-2 border-b px-4 py-2"
    >
      <h2 :id="id" class="name text-base-medium">{{ title }}</h2>
      <div class="ml-auto flex items-center gap-2"><slot name="actions" /></div>
    </header>
    <div :class="flush ? '' : 'p-4'"><slot /></div>
  </section>
</template>

<script setup>
import { useId } from 'vue'

defineProps({
  title: { type: String, required: true },
  hue: { type: String, default: '' },
  flush: { type: Boolean, default: false },
})
const id = useId()
</script>

<style scoped>
.box {
  box-shadow: var(--pranele-shadow-card);
}
.title {
  background: var(--card-soft, var(--pranele-section-soft));
}
.name {
  color: var(--card, var(--pranele-section));
}
</style>
