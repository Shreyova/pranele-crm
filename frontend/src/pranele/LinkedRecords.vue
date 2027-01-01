<!-- The records linked to this one, under its title on every page. -->
<template>
  <nav v-if="links.length" :aria-label="__('Linked records')">
    <ul class="flex flex-wrap gap-2">
      <li v-for="link in links" :key="`${link.kind}/${link.label}`">
        <!-- a tab of this page is not a new step back -->
        <RouterLink
          class="link flex h-7 max-w-64 items-center gap-1.5 rounded-full px-2.5 text-sm"
          :style="{
            color: `var(--pranele-status-${KINDS[link.kind].hue})`,
            background: `var(--pranele-status-${KINDS[link.kind].hue}-soft)`,
          }"
          :to="link.to"
          :replace="!link.to.name"
        >
          <span
            :class="KINDS[link.kind].icon"
            class="size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span class="sr-only">{{ KINDS[link.kind].label }}:</span>
          <span class="truncate" :title="link.label">{{ link.label }}</span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { RouterLink } from 'vue-router'

defineProps({ links: { type: Array, required: true } })

// the colours of the menu, and of the cards on the trip page
const KINDS = {
  client: { icon: 'lucide-user', hue: 'pink', label: __('Client') },
  family: { icon: 'lucide-users', hue: 'pink', label: __('Family / Company') },
  trip: { icon: 'lucide-map', hue: 'blue', label: __('Trip') },
  quote: { icon: 'lucide-file-text', hue: 'amber', label: __('Quote') },
  prices: { icon: 'lucide-tag', hue: 'teal', label: __('Price requests') },
  bookings: {
    icon: 'lucide-calendar-check',
    hue: 'green',
    label: __('Bookings'),
  },
  supplier: { icon: 'lucide-building-2', hue: 'teal', label: __('Supplier') },
}
</script>

<style scoped>
.link:hover {
  text-decoration: underline;
}
.link:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--pranele-focus);
}
</style>
