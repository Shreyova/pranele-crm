<!-- On a tab that has something waiting. `label` says what, to a screen reader. -->
<template>
  <span class="flex items-center">
    <span
      class="dot size-2 rounded-full"
      :style="{ background: `var(--pranele-status-${hue})` }"
      aria-hidden="true"
    />
    <span class="sr-only">{{ label }}</span>
  </span>
</template>

<script setup>
defineProps({
  hue: { type: String, required: true },
  label: { type: String, required: true },
})
</script>
