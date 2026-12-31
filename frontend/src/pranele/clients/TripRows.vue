<!-- A client's or family's trips, from enquiry to journey, as rows. -->
<template>
  <TripCardBox
    :title="card.data ? __('Trips ({0})', [card.data.length]) : __('Trips')"
  >
    <CardList :card="card" :empty="__('No trips yet.')">
      <li v-for="item in card.data" :key="item.key">
        <RouterLink class="entry" :to="tripRoute(item.doctype, item.name)">
          <span class="min-w-32 flex-1 truncate text-ink-gray-9">
            {{ item.destination || item.title }}
          </span>
          <span class="text-ink-gray-6">
            {{ dateRange(item.travel_from, item.travel_to) }}
          </span>
          <StageLabel :name="item.stage" />
          <span v-if="item.price || item.budget" class="tabular-nums">
            {{ shortMoney(item.price || item.budget, currency) }}
          </span>
          <Avatar
            v-if="!solo && item.owner"
            size="sm"
            :label="getUser(item.owner).full_name"
            :image="getUser(item.owner).user_image"
            :title="getUser(item.owner).full_name"
          />
        </RouterLink>
      </li>
    </CardList>
  </TripCardBox>
</template>

<script setup>
import { usersStore } from '@/stores/users'
import { Avatar } from 'frappe-ui'
import StageLabel from '../board/StageLabel.vue'
import { shortMoney } from '../today/today'
import CardList from '../trip/messages/CardList.vue'
import { dateRange, tripRoute } from '../trip/trip'
import TripCardBox from '../trip/TripCardBox.vue'

defineProps({ card: { type: Object, required: true } })

const { crmUsers, getUser } = usersStore()
const solo = crmUsers.length <= 1
const currency = window.sysdefaults?.currency || 'INR'
</script>

<style scoped>
.entry {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 16px;
  min-height: var(--pranele-size-row);
  padding: 8px;
  font-size: 14px;
  color: var(--pranele-text);
}
.entry:hover {
  background: var(--pranele-surface-hover);
}
.entry:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--pranele-focus);
}
</style>
