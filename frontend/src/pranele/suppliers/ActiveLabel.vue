<template>
  <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
    <span
      class="size-4"
      :class="active ? 'on lucide-circle-check' : 'off lucide-circle-minus'"
      aria-hidden="true"
    />
    {{ active ? __('Active') : __('Inactive') }}
  </span>
</template>

<script setup>
defineProps({ active: { type: Boolean, required: true } })
</script>

<style scoped>
.on {
  color: var(--pranele-status-green);
}
.off {
  color: var(--pranele-status-gray);
}
</style>
