<template>
  <p class="text-sm text-ink-gray-6" role="alert">
    {{ __('Could not load.') }}
    <button
      type="button"
      class="retry relative rounded-2 font-medium underline focus-visible:focus-ring"
      @click="$emit('retry')"
    >
      {{ __('Retry') }}
    </button>
  </p>
</template>

<script setup>
defineEmits(['retry'])
</script>

<style scoped>
.retry {
  color: var(--pranele-accent-text);
}
</style>
