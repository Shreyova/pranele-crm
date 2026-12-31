<!-- On the Bookings tab while a supplier's answer is late. -->
<template>
  <span class="flex items-center">
    <span class="dot size-2 rounded-full" aria-hidden="true" />
    <span class="sr-only">{{ __('Late reply') }}</span>
  </span>
</template>

<style scoped>
.dot {
  background: var(--pranele-status-red);
}
</style>
