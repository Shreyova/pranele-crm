<!-- One trip on the board. The whole card opens it; the menu moves it, for the
     keyboard and for phones, where a card can't be dragged. -->
<template>
  <article
    class="card group relative rounded-5 bg-surface-base p-3"
    :class="{ 'opacity-60': moving }"
    :draggable="!moving && moves.length > 0"
  >
    <div class="flex items-start gap-1">
      <RouterLink
        :to="to"
        draggable="false"
        class="open min-w-0 flex-1 truncate text-base-medium text-ink-gray-9"
      >
        {{ item.title }}
      </RouterLink>
      <Dropdown v-if="moves.length" :options="moves" align="end">
        <Button
          class="menu -mr-1 -mt-1"
          variant="ghost"
          size="sm"
          icon="lucide-ellipsis"
          :disabled="moving"
          :aria-label="__('Move {0}', [item.title])"
        />
      </Dropdown>
    </div>
    <p v-if="place" class="truncate text-sm text-ink-gray-7">{{ place }}</p>
    <p class="truncate text-sm text-ink-gray-6">{{ people }}</p>

    <div
      class="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-ink-gray-8"
    >
      <template v-if="item.stage === 'new'">
        <span class="text-ink-gray-6">{{ timeAgo(item.created) }}</span>
        <Badge v-if="item.waiting" theme="amber" :label="__('Not replied')" />
      </template>
      <span v-else-if="item.stage === 'planning' && item.budget">
        {{ money(item.budget) }}
      </span>
      <template v-else-if="item.stage === 'quote'">
        <span v-if="item.quote">{{ money(item.quote) }}</span>
        <Badge
          v-if="item.validTill"
          :theme="item.validTill < today ? 'red' : 'gray'"
          :label="__('Valid till {0}', [dayjs(item.validTill).format('D MMM')])"
        />
      </template>
      <template v-else-if="item.stage === 'confirmed' && item.bookings">
        <span class="text-ink-gray-7">
          {{
            __('Bookings {0}/{1}', [
              item.bookings.confirmed,
              item.bookings.total,
            ])
          }}
        </span>
        <Badge
          v-if="item.bookings.late"
          theme="red"
          :label="__('Supplier late')"
        />
      </template>
      <template v-else-if="item.stage === 'travelling'">
        <span v-if="day" class="text-ink-gray-7">
          {{ __('Day {0} of {1}', [day.day, day.days]) }}
        </span>
        <Badge
          v-if="item.concerns"
          theme="amber"
          :label="
            item.concerns === 1
              ? __('1 concern')
              : __('{0} concerns', [item.concerns])
          "
        />
      </template>
      <span v-else-if="item.stage === 'done' && item.price">
        {{ money(item.price) }}
      </span>
      <Badge
        v-if="showOwner && item.package"
        theme="violet"
        :label="__('Package')"
      />
      <UserAvatar
        v-if="showOwner && item.owner"
        class="ml-auto"
        :user="item.owner"
        size="sm"
        hideStatus
      />
    </div>
  </article>
</template>

<script setup>
import UserAvatar from '@/components/UserAvatar.vue'
import { timeAgo } from '@/utils'
import { Badge, Button, Dropdown, dayjs } from 'frappe-ui'
import { computed } from 'vue'
import { shortMoney, tripDay } from '../today/today'
import { movesFrom } from './board'

const props = defineProps({
  item: { type: Object, required: true },
  to: { type: Object, required: true },
  today: { type: String, required: true },
  showOwner: { type: Boolean, default: false },
  moving: { type: Boolean, default: false },
})
const emit = defineEmits(['move'])

const currency = window.sysdefaults?.currency || 'INR'
const money = (value) => shortMoney(value, currency)
const day = computed(() => tripDay(props.item, props.today))

const place = computed(() => {
  const { destination, nights } = props.item
  const length =
    nights === null
      ? ''
      : nights === 1
        ? __('1 night')
        : __('{0} nights', [nights])
  return [destination, length].filter(Boolean).join(' · ')
})
const people = computed(() => {
  const { adults, children, source } = props.item
  return [
    adults && (adults === 1 ? __('1 adult') : __('{0} adults', [adults])),
    children &&
      (children === 1 ? __('1 child') : __('{0} children', [children])),
    source && __(source),
  ]
    .filter(Boolean)
    .join(' · ')
})

const moves = computed(() =>
  movesFrom(props.item).map((stage) => ({
    label: __('Move to {0}', [__(stage.label)]),
    icon: stage.icon,
    onClick: () => emit('move', stage.key),
  })),
)
</script>

<style scoped>
.card {
  box-shadow: var(--pranele-shadow-card);
}
.card:hover {
  box-shadow: var(--pranele-shadow-raised);
}
.card[draggable='true'] {
  cursor: grab;
}
/* the whole card opens the trip; the menu sits above that */
.open::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
}
.open:focus-visible {
  outline: none;
}
.open:focus-visible::after {
  box-shadow: 0 0 0 2px var(--pranele-focus);
  border-radius: 10px;
}
.menu {
  position: relative;
  z-index: 1;
}
</style>
