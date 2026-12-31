<!-- A short list that all agencies share, so only an admin changes it (in Desk). -->
<template>
  <TripCardBox :title="title">
    <template v-if="isAdmin()" #actions>
      <a class="change text-sm" :href="`/app/${desk}`" target="_blank">
        {{ __('Change in Desk') }}
      </a>
    </template>
    <p v-if="!rows.length" class="py-2 text-base text-ink-gray-6">
      {{ __('None yet.') }}
    </p>
    <ul v-else class="flex flex-col">
      <li
        v-for="row in rows"
        :key="row.name"
        class="flex items-center gap-3 px-1 text-base text-ink-gray-8"
      >
        {{ __(row.name) }}
        <span v-if="row.type" class="ml-auto text-sm text-ink-gray-6">
          {{ __(row.type) }}
        </span>
      </li>
    </ul>
  </TripCardBox>
</template>

<script setup>
import { usersStore } from '@/stores/users'
import TripCardBox from '../trip/TripCardBox.vue'

defineProps({
  title: { type: String, required: true },
  desk: { type: String, required: true }, // its list's address in Desk
  rows: { type: Array, required: true },
})
const { isAdmin } = usersStore()
</script>

<style scoped>
li {
  min-height: 36px;
}
li + li {
  border-top: 1px solid var(--pranele-border);
}
.change {
  text-decoration: underline;
  color: var(--pranele-accent-text);
}
</style>
