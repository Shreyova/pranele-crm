<template>
  <span
    v-if="state"
    class="chip rounded-full px-2 py-0.5 text-sm"
    :class="state"
  >
    {{ state === 'expired' ? __('Expired') : __('Expires soon') }}
  </span>
</template>

<script setup>
defineProps({ state: { type: String, default: '' } })
</script>

<style scoped>
.expired {
  color: var(--pranele-status-red);
  background: var(--pranele-status-red-soft);
}
.soon {
  color: var(--pranele-status-amber);
  background: var(--pranele-status-amber-soft);
}
</style>
